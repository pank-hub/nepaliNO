import test from 'node:test'
import assert from 'node:assert/strict'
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
