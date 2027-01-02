import test from 'node:test'
import assert from 'node:assert/strict'
import {
  clearKtmFlightCacheForTests,
  fetchKtmFlights,
  getKathmanduDateWindow,
  normalizeAeroDataBoxFids,
  readAeroDataBoxConfig,
} from '../../src/lib/flights/aerodatabox.ts'
import {
  formatOsloTime,
  getFlightBoardCopy,
  isIsoDateString,
  NORWEGIAN_AIRPORTS,
  normalizeAvinorFlightBoardBlock,
  parseAvinorLookupXml,
  parseAvinorXml,
  sanitizeIataCode,
} from '../../src/lib/flights/avinor.ts'
import {isSectionEnabled, resolveAlternatePath} from '../../src/config/languageSections.ts'

const SAMPLE_XML = `<?xml version="1.0" encoding="ISO-8859-1" standalone="yes"?>
<airport name="OSL">
  <flights lastUpdate="2027-01-02T09:15:27Z">
    <flight uniqueID="101">
      <airline>QR</airline>
      <flight_id>QR175</flight_id>
      <dom_int>I</dom_int>
      <schedule_time>2027-01-02T12:30:00Z</schedule_time>
      <arr_dep>A</arr_dep>
      <airport>DOH</airport>
      <status code="E" time="2027-01-02T16:53:00Z"/>
      <delayed>Y</delayed>
    </flight>
    <flight uniqueID="102">
      <airline>EK</airline>
      <flight_id>EK160</flight_id>
      <dom_int>I</dom_int>
      <schedule_time>2027-01-02T13:00:00Z</schedule_time>
      <arr_dep>D</arr_dep>
      <airport>DXB</airport>
      <gate>F28</gate>
      <status code="C"/>
    </flight>
    <flight uniqueID="103">
      <airline>TK</airline>
      <flight_id>TK1751</flight_id>
      <dom_int>I</dom_int>
      <schedule_time>2027-01-02T09:10:00Z</schedule_time>
      <arr_dep>A</arr_dep>
      <airport>IST</airport>
      <status code="A" time="2027-01-02T09:11:00Z"/>
    </flight>
  </flights>
</airport>`

test('parseAvinorXml extracts flights, Oslo local times, delays, and statuses', () => {
  const parsed = parseAvinorXml(SAMPLE_XML, 'ne')
  assert.equal(parsed.airport, 'OSL')
  assert.equal(parsed.lastUpdate, '2027-01-02T09:15:27Z')
  assert.equal(parsed.flights.length, 3)

  // Sorted ascending by scheduleTime: TK1751 (09:10Z), QR175 (12:30Z), EK160 (13:00Z)
  assert.equal(parsed.flights[0].flightId, 'TK1751')
  assert.equal(parsed.flights[0].statusCode, 'A')
  assert.equal(parsed.flights[0].scheduleTimeLocal, '10:10')
  assert.equal(parsed.flights[0].statusTimeLocal, '10:11')
  assert.equal(parsed.flights[0].airportName, 'इस्तानबुल')

  assert.equal(parsed.flights[1].flightId, 'QR175')
  assert.equal(parsed.flights[1].delayed, true)
  assert.equal(parsed.flights[1].statusCode, 'E')
  assert.equal(parsed.flights[1].scheduleDate, '2027-01-02')
  assert.equal(parsed.flights[1].scheduleTimeLocal, '13:30')
  assert.equal(parsed.flights[1].statusTimeLocal, '17:53')
  assert.equal(parsed.flights[1].airlineName, 'Qatar Airways')
  assert.equal(parsed.flights[1].airportName, 'दोहा')

  assert.equal(parsed.flights[2].flightId, 'EK160')
  assert.equal(parsed.flights[2].statusCode, 'C')
  assert.equal(parsed.flights[2].gate, 'F28')
  assert.equal(parsed.flights[2].arrDep, 'D')
})

test('parseAvinorLookupXml parses airport and airline codes', () => {
  const xml = `<airportNames><airportName code="KTM" name="Kathmandu"/><airportName code="BGO" name="Bergen"/></airportNames>`
  const map = parseAvinorLookupXml(xml, 'airportName')
  assert.equal(map.get('KTM'), 'Kathmandu')
  assert.equal(map.get('BGO'), 'Bergen')
})

test('normalizeAvinorFlightBoardBlock sanitizes defaults and custom IATA codes', () => {
  const block = normalizeAvinorFlightBoardBlock({
    defaultAirport: 'bgo',
    preset: 'custom',
    customDestinations: ['doh', 'invalid-code', 'dxb', 'DOH'],
    defaultDirection: 'D',
    defaultDate: '2027-01-02',
    showDatePicker: true,
  })
  assert.equal(block.defaultAirport, 'BGO')
  assert.equal(block.preset, 'custom')
  assert.deepEqual(block.customDestinations, ['DOH', 'DXB'])
  assert.equal(block.defaultDirection, 'D')
  assert.equal(block.defaultDate, '2027-01-02')
  assert.equal(block.showDatePicker, true)
  assert.equal(block.showKathmanduLinks, true)
})

test('isIsoDateString, sanitizeIataCode, and formatOsloTime validate edge cases', () => {
  assert.equal(isIsoDateString('2027-01-02'), true)
  assert.equal(isIsoDateString('2027-02-30'), false)
  assert.equal(isIsoDateString('not-a-date'), false)
  assert.equal(sanitizeIataCode('osl'), 'OSL')
  assert.equal(sanitizeIataCode('bad!!', 'OSL'), 'OSL')
  const t = formatOsloTime('2027-01-02T23:30:00Z')
  assert.equal(t.date, '2027-01-03')
  assert.equal(t.time, '00:30')
})

test('Norwegian city labels and Nepali UI copy use clean city names and natural phrasing', () => {
  const osl = NORWEGIAN_AIRPORTS.find((a) => a.code === 'OSL')
  const tos = NORWEGIAN_AIRPORTS.find((a) => a.code === 'TOS')
  assert.equal(osl?.labelNe, 'ओस्लो')
  assert.equal(tos?.labelNe, 'त्रोम्स्यो')
  assert.equal(getFlightBoardCopy('ne').refresh, 'रिफ्रेश गर्नुस्')
})

test('readAeroDataBoxConfig supports RapidAPI, API.Market, and graceful unconfigured fallback', () => {
  assert.equal(readAeroDataBoxConfig({}), null)

  const rapid = readAeroDataBoxConfig({AERODATABOX_API_KEY: 'test-key-123'})
  assert.equal(rapid?.provider, 'rapidapi')
  assert.equal(rapid?.baseUrl, 'https://aerodatabox.p.rapidapi.com')
  assert.equal(rapid?.cacheSeconds, 900)

  const market = readAeroDataBoxConfig({
    AERODATABOX_API_KEY: 'mkt-key-456',
    AERODATABOX_PROVIDER: 'apimarket',
    AERODATABOX_CACHE_SECONDS: '600',
  })
  assert.equal(market?.provider, 'apimarket')
  assert.equal(market?.baseUrl, 'https://prod.api.market/api/v1/aedbx/aerodatabox')
  assert.equal(market?.cacheSeconds, 600)
})

test('normalizeAeroDataBoxFids maps KTM departures, arrivals, delays, cancellations, and Nepali cities', () => {
  const sample = {
    departures: [
      {
        number: 'QR 653',
        status: 'Canceled',
        isCargo: false,
        airline: {iata: 'QR', name: 'Qatar Airways'},
        departure: {
          scheduledTime: {utc: '2027-01-02T05:15:00Z', local: '2027-01-02 11:00+05:45'},
          gate: '4',
        },
        arrival: {
          airport: {iata: 'DOH', municipalityName: 'Doha', countryCode: 'QA'},
        },
      },
      {
        number: 'TK 727',
        status: 'Delayed',
        isCargo: false,
        airline: {iata: 'TK', name: 'Turkish Airlines'},
        departure: {
          scheduledTime: {utc: '2027-01-02T02:00:00Z', local: '2027-01-02 07:45+05:45'},
          revisedTime: {utc: '2027-01-02T03:05:00Z', local: '2027-01-02 08:50+05:45'},
          gate: '2',
        },
        arrival: {
          airport: {iata: 'IST', municipalityName: 'Istanbul', countryCode: 'TR'},
        },
      },
    ],
    arrivals: [
      {
        number: 'FZ 575',
        status: 'Arrived',
        isCargo: false,
        airline: {iata: 'FZ', name: 'flydubai'},
        departure: {
          airport: {iata: 'DXB', municipalityName: 'Dubai', countryCode: 'AE'},
        },
        arrival: {
          scheduledTime: {utc: '2027-01-02T08:00:00Z', local: '2027-01-02 13:45+05:45'},
          actualTime: {utc: '2027-01-02T08:05:00Z', local: '2027-01-02 13:50+05:45'},
          baggageBelt: '3',
        },
      },
    ],
  }

  const flights = normalizeAeroDataBoxFids(sample, 'ne', '2027-01-02')
  assert.equal(flights.length, 3)

  assert.equal(flights[0].flightId, 'TK727')
  assert.equal(flights[0].arrDep, 'D')
  assert.equal(flights[0].airport, 'IST')
  assert.equal(flights[0].airportName, 'इस्तानबुल')
  assert.equal(flights[0].delayed, true)
  assert.equal(flights[0].scheduleTimeLocal, '07:45')
  assert.equal(flights[0].statusTimeLocal, '08:50')

  assert.equal(flights[1].flightId, 'QR653')
  assert.equal(flights[1].statusCode, 'C')
  assert.equal(flights[1].airportName, 'दोहा')

  assert.equal(flights[2].flightId, 'FZ575')
  assert.equal(flights[2].arrDep, 'A')
  assert.equal(flights[2].statusCode, 'A')
  assert.equal(flights[2].airportName, 'दुबई')
  assert.equal(flights[2].belt, '3')
})

test('fetchKtmFlights returns configured=false without key and caches repeated calls with key', async () => {
  clearKtmFlightCacheForTests()
  const unconf = await fetchKtmFlights('2027-01-02', {env: {}})
  assert.equal(unconf.configured, false)
  assert.deepEqual(unconf.flights, [])

  let callCount = 0
  const fakeFetch = async (url) => {
    callCount++
    assert.match(String(url), /\/flights\/airports\/iata\/KTM\//)
    return new Response(
      JSON.stringify({
        departures: [
          {
            number: 'QR653',
            status: 'Expected',
            airline: {iata: 'QR', name: 'Qatar Airways'},
            departure: {scheduledTime: {local: '2027-01-02 11:00+05:45'}},
            arrival: {airport: {iata: 'DOH', countryCode: 'QA'}},
          },
        ],
        arrivals: [],
      }),
      {status: 200, headers: {'content-type': 'application/json'}},
    )
  }

  const first = await fetchKtmFlights('2027-01-02', {
    env: {AERODATABOX_API_KEY: 'demo-key', AERODATABOX_PROVIDER: 'apimarket'},
    fetchImpl: fakeFetch,
  })
  assert.equal(first.configured, true)
  assert.equal(first.flights.length, 1)
  assert.equal(callCount, 2) // AM + PM 12h windows

  const second = await fetchKtmFlights('2027-01-02', {
    env: {AERODATABOX_API_KEY: 'demo-key', AERODATABOX_PROVIDER: 'apimarket'},
    fetchImpl: fakeFetch,
  })
  assert.equal(second.flights.length, 1)
  assert.equal(callCount, 2) // served from cache
})

test('flights section is enabled for Nepali and Kathmandu date window covers 8 days', () => {
  assert.equal(isSectionEnabled('ne', 'flights'), true)
  assert.equal(isSectionEnabled('nb', 'flights'), false)
  assert.equal(resolveAlternatePath('nb', '/nb/flights/'), '/nb/')
  const win = getKathmanduDateWindow(new Date('2027-01-02T12:00:00Z'))
  assert.equal(win.today, '2027-01-02')
  assert.equal(win.availableDates.length, 8)
})
