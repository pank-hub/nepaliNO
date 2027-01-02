import type {
  AvinorAirportOption,
  AvinorFlightBoardInput,
  AvinorFlightItem,
  AvinorFlightStatusCode,
  FlightBoardPreset,
  FlightDirection,
  FlightLanguage,
  NormalizedAvinorFlightBoard,
} from './types.ts'

export const AVINOR_ATTRIBUTION = {
  text: 'Flight data from Avinor',
  url: 'https://www.avinor.no',
} as const

export const AVINOR_USER_AGENT = 'nepali.no/1.0 (https://nepali.no; kontakt@nepali.no)'

export const AVINOR_POLL_CACHE_MS = 180_000 // Avinor guideline: poll no more than every 3 minutes
const REFERENCE_CACHE_MS = 24 * 60 * 60 * 1000 // 24 hours for airport/airline lookup tables

export const NEPAL_TRANSIT_AIRPORTS = [
  'DOH',
  'DXB',
  'DWC',
  'AUH',
  'IST',
  'SAW',
  'BKK',
  'DEL',
  'BOM',
] as const

export const NORWEGIAN_AIRPORTS: readonly AvinorAirportOption[] = [
  {code: 'OSL', labelNe: 'ओस्लो गार्देरमुएन (OSL)', labelNb: 'Oslo lufthavn (OSL)', shortLabel: 'OSL'},
  {code: 'BGO', labelNe: 'बेर्गेन फ्लेसलान (BGO)', labelNb: 'Bergen lufthavn (BGO)', shortLabel: 'BGO'},
  {code: 'TRD', labelNe: 'त्रोन्हाइम भारनेस (TRD)', labelNb: 'Trondheim lufthavn (TRD)', shortLabel: 'TRD'},
  {code: 'SVG', labelNe: 'स्ताभाङ्गेर सोला (SVG)', labelNb: 'Stavanger lufthavn (SVG)', shortLabel: 'SVG'},
  {code: 'TOS', labelNe: 'त्रोम्सो लाङ्नेस (TOS)', labelNb: 'Tromsø lufthavn (TOS)', shortLabel: 'TOS'},
  {code: 'BOO', labelNe: 'बुद्यो (BOO)', labelNb: 'Bodø lufthavn (BOO)', shortLabel: 'BOO'},
  {code: 'KRS', labelNe: 'क्रिस्टियानसान (KRS)', labelNb: 'Kristiansand lufthavn (KRS)', shortLabel: 'KRS'},
  {code: 'AES', labelNe: 'ओलेसुन (AES)', labelNb: 'Ålesund lufthavn (AES)', shortLabel: 'AES'},
  {code: 'EVE', labelNe: 'हार्स्ता/नार्भिक (EVE)', labelNb: 'Harstad/Narvik (EVE)', shortLabel: 'EVE'},
  {code: 'ALF', labelNe: 'आल्ता (ALF)', labelNb: 'Alta lufthavn (ALF)', shortLabel: 'ALF'},
  {code: 'HAU', labelNe: 'हाउगेसुन (HAU)', labelNb: 'Haugesund lufthavn (HAU)', shortLabel: 'HAU'},
  {code: 'MOL', labelNe: 'मोल्दे (MOL)', labelNb: 'Molde lufthavn (MOL)', shortLabel: 'MOL'},
]

const CURATED_AIRPORTS: Record<string, {ne: string; nb: string}> = {
  DOH: {ne: 'दोहा (कतार)', nb: 'Doha'},
  DXB: {ne: 'दुबई (यूएई)', nb: 'Dubai'},
  DWC: {ne: 'दुबई अल मक्तुम', nb: 'Dubai Al Maktoum'},
  AUH: {ne: 'अबुधाबी (यूएई)', nb: 'Abu Dhabi'},
  IST: {ne: 'इस्तानबुल (टर्की)', nb: 'Istanbul'},
  SAW: {ne: 'इस्तानबुल साबिहा', nb: 'Istanbul Sabiha Gökçen'},
  BKK: {ne: 'बैंकक (थाइल्यान्ड)', nb: 'Bangkok'},
  DEL: {ne: 'नयाँ दिल्ली (भारत)', nb: 'New Delhi'},
  BOM: {ne: 'मुम्बई (भारत)', nb: 'Mumbai'},
  KTM: {ne: 'काठमाडौँ (नेपाल)', nb: 'Katmandu'},
  LHR: {ne: 'लन्डन हिथ्रो', nb: 'London Heathrow'},
  LGW: {ne: 'लन्डन ग्याटविक', nb: 'London Gatwick'},
  AMS: {ne: 'एम्स्टर्डम', nb: 'Amsterdam'},
  FRA: {ne: 'फ्र्याङ्कफर्ट', nb: 'Frankfurt'},
  MUC: {ne: 'म्युनिख', nb: 'München'},
  CDG: {ne: 'पेरिस', nb: 'Paris'},
  CPH: {ne: 'कोपनहेगन', nb: 'København'},
  ARN: {ne: 'स्टकहोम', nb: 'Stockholm'},
  HEL: {ne: 'हेल्सिन्की', nb: 'Helsinki'},
  ZRH: {ne: 'ज्युरिच', nb: 'Zürich'},
  OSL: {ne: 'ओस्लो', nb: 'Oslo'},
  BGO: {ne: 'बेर्गेन', nb: 'Bergen'},
  TRD: {ne: 'त्रोन्हाइम', nb: 'Trondheim'},
  SVG: {ne: 'स्ताभाङ्गेर', nb: 'Stavanger'},
  TOS: {ne: 'त्रोम्सो', nb: 'Tromsø'},
  BOO: {ne: 'बुद्यो', nb: 'Bodø'},
}

const CURATED_AIRLINES: Record<string, string> = {
  QR: 'Qatar Airways',
  EK: 'Emirates',
  TK: 'Turkish Airlines',
  PC: 'Pegasus Airlines',
  FZ: 'flydubai',
  EY: 'Etihad Airways',
  TG: 'Thai Airways',
  SK: 'SAS',
  DY: 'Norwegian',
  D8: 'Norwegian',
  WF: 'Widerøe',
  LH: 'Lufthansa',
  KL: 'KLM',
  AF: 'Air France',
  BA: 'British Airways',
  AY: 'Finnair',
  LX: 'SWISS',
  OS: 'Austrian',
  SN: 'Brussels Airlines',
  FI: 'Icelandair',
  LO: 'LOT Polish',
  BT: 'airBaltic',
  FR: 'Ryanair',
  W6: 'Wizz Air',
  EW: 'Eurowings',
  IB: 'Iberia',
}

export const KATHMANDU_SECOND_LEG_LINKS = [
  {
    id: 'qatar',
    labelNe: 'कतार एयरवेज (दोहा–काठमाडौँ)',
    labelNb: 'Qatar Airways (Doha–Katmandu)',
    url: 'https://www.qatarairways.com/en/flight-status.html',
  },
  {
    id: 'emirates',
    labelNe: 'इमिरेट्स (दुबई स्थिति)',
    labelNb: 'Emirates (Dubai-status)',
    url: 'https://www.emirates.com/english/manage-booking/flight-status/',
  },
  {
    id: 'flydubai',
    labelNe: 'फ्लाइदुबई (दुबई–काठमाडौँ)',
    labelNb: 'flydubai (Dubai–Katmandu)',
    url: 'https://www.flydubai.com/en/plan/flight-status',
  },
  {
    id: 'turkish',
    labelNe: 'टर्किस एयरलाइन्स (इस्तानबुल–काठमाडौँ)',
    labelNb: 'Turkish Airlines (Istanbul–Katmandu)',
    url: 'https://www.turkishairlines.com/en-int/flights/flight-status/',
  },
  {
    id: 'tia',
    labelNe: 'त्रिभुवन विमानस्थल (KTM लाइभ)',
    labelNb: 'Tribhuvan lufthavn (KTM live)',
    url: 'https://www.tiairport.com.np/',
  },
] as const

export function isIsoDateString(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false
  const [y, m, d] = trimmed.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  )
}

export function isValidIataCode(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Z0-9]{3}$/.test(value.trim().toUpperCase())
}

export function sanitizeIataCode(value: unknown, fallback = 'OSL'): string {
  if (typeof value !== 'string') return fallback
  const cleaned = value.trim().toUpperCase()
  return /^[A-Z0-9]{3}$/.test(cleaned) ? cleaned : fallback
}

export function getAirportLabel(code: string, language: FlightLanguage): string {
  const upper = code.trim().toUpperCase()
  const found = NORWEGIAN_AIRPORTS.find((a) => a.code === upper)
  if (found) return language === 'ne' ? found.labelNe : found.labelNb
  const curated = CURATED_AIRPORTS[upper]
  if (curated) return `${language === 'ne' ? curated.ne : curated.nb} (${upper})`
  return upper
}

export function formatOsloDate(date: Date): string {
  return date.toLocaleDateString('en-CA', {timeZone: 'Europe/Oslo'})
}

export function formatOsloTime(isoUtc: string): {date: string; time: string} {
  const parsed = new Date(isoUtc)
  if (Number.isNaN(parsed.getTime())) {
    return {date: isoUtc.slice(0, 10), time: ''}
  }
  const date = parsed.toLocaleDateString('en-CA', {timeZone: 'Europe/Oslo'})
  const time = parsed.toLocaleTimeString('nb-NO', {
    timeZone: 'Europe/Oslo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return {date, time}
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
}

function decodeAvinorBytes(buffer: ArrayBuffer, contentType?: string | null): string {
  const ct = (contentType || '').toLowerCase()
  const encoding = ct.includes('utf-8') ? 'utf-8' : 'iso-8859-1'
  try {
    return new TextDecoder(encoding).decode(buffer)
  } catch {
    return new TextDecoder('utf-8').decode(buffer)
  }
}

function extractTag(block: string, tag: string): string | undefined {
  const match = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(block)
  if (!match) return undefined
  const val = decodeXmlEntities(match[1].trim())
  return val || undefined
}

export function parseAvinorLookupXml(xml: string, tagName: 'airportName' | 'airlineName'): Map<string, string> {
  const map = new Map<string, string>()
  const re = new RegExp(`<${tagName}\\s+[^>]*code="([^"]+)"[^>]*name="([^"]+)"`, 'g')
  let m: RegExpExecArray | null
  while ((m = re.exec(xml)) !== null) {
    const code = decodeXmlEntities(m[1]).trim().toUpperCase()
    const name = decodeXmlEntities(m[2]).trim()
    if (code && name) map.set(code, name)
  }
  return map
}

export function parseAvinorXml(
  xml: string,
  language: FlightLanguage = 'ne',
  airportNames?: Map<string, string>,
  airlineNames?: Map<string, string>,
): {airport?: string; lastUpdate?: string; flights: AvinorFlightItem[]} {
  const airportMatch = /<airport\s+[^>]*name="([^"]+)"/.exec(xml)
  const lastUpdateMatch = /<flights\s+[^>]*lastUpdate="([^"]+)"/.exec(xml)
  const flights: AvinorFlightItem[] = []

  const flightRe = /<flight\s+uniqueID="([^"]+)">([\s\S]*?)<\/flight>/g
  let match: RegExpExecArray | null
  while ((match = flightRe.exec(xml)) !== null) {
    const uniqueId = match[1]
    const body = match[2]
    const flightId = extractTag(body, 'flight_id')
    const scheduleTime = extractTag(body, 'schedule_time')
    const arrDepRaw = extractTag(body, 'arr_dep')
    const airportRaw = extractTag(body, 'airport')
    if (!flightId || !scheduleTime || (arrDepRaw !== 'A' && arrDepRaw !== 'D') || !airportRaw) {
      continue
    }

    const airline = (extractTag(body, 'airline') || flightId.slice(0, 2)).toUpperCase()
    const remoteCode = airportRaw.toUpperCase()
    const statusMatch = /<status\s+([^/]*?)\/?>/.exec(body)
    let statusCode: AvinorFlightStatusCode = ''
    let statusTime: string | undefined
    if (statusMatch) {
      const attrs = statusMatch[1]
      const cMatch = /code="([^"]+)"/.exec(attrs)
      const tMatch = /time="([^"]+)"/.exec(attrs)
      const rawCode = cMatch?.[1]?.trim().toUpperCase() || ''
      if (rawCode === 'A' || rawCode === 'D' || rawCode === 'E' || rawCode === 'C' || rawCode === 'N') {
        statusCode = rawCode
      }
      if (tMatch?.[1]) statusTime = tMatch[1].trim()
    }

    const schedLocal = formatOsloTime(scheduleTime)
    const statusLocal = statusTime ? formatOsloTime(statusTime).time : undefined
    const delayedFlag = extractTag(body, 'delayed') === 'Y'
    const curatedAirport = CURATED_AIRPORTS[remoteCode]
    const remoteAirportName = curatedAirport
      ? language === 'ne'
        ? curatedAirport.ne
        : curatedAirport.nb
      : airportNames?.get(remoteCode) || remoteCode
    const airlineName = CURATED_AIRLINES[airline] || airlineNames?.get(airline) || airline

    flights.push({
      uniqueId,
      airline,
      airlineName,
      flightId,
      arrDep: arrDepRaw,
      airport: remoteCode,
      airportName: remoteAirportName,
      viaAirport: extractTag(body, 'via_airport'),
      domInt: extractTag(body, 'dom_int'),
      scheduleTime,
      scheduleDate: schedLocal.date,
      scheduleTimeLocal: schedLocal.time,
      statusCode,
      statusTime,
      statusTimeLocal: statusLocal,
      delayed: delayedFlag,
      gate: extractTag(body, 'gate'),
      belt: extractTag(body, 'belt'),
      checkIn: extractTag(body, 'check_in'),
    })
  }

  flights.sort((a, b) => a.scheduleTime.localeCompare(b.scheduleTime))

  return {
    airport: airportMatch?.[1]?.trim().toUpperCase(),
    lastUpdate: lastUpdateMatch?.[1]?.trim(),
    flights,
  }
}

interface CachedFeed {
  expiresAt: number
  lastUpdate?: string
  rawXml: string
}

interface CachedRefMap {
  expiresAt: number
  map: Map<string, string>
}

const feedCache = new Map<string, CachedFeed>()
let airportRefCache: CachedRefMap | null = null
let airlineRefCache: CachedRefMap | null = null

async function getReferenceMaps(
  fetchImpl: typeof fetch,
): Promise<{airports: Map<string, string>; airlines: Map<string, string>}> {
  const now = Date.now()
  const fetchMap = async (
    url: string,
    tag: 'airportName' | 'airlineName',
    existing: CachedRefMap | null,
  ): Promise<CachedRefMap> => {
    if (existing && existing.expiresAt > now) return existing
    try {
      const res = await fetchImpl(url, {headers: {'User-Agent': AVINOR_USER_AGENT}})
      if (!res.ok) return existing || {expiresAt: now + 60_000, map: new Map()}
      const xml = decodeAvinorBytes(await res.arrayBuffer(), res.headers.get('content-type'))
      return {expiresAt: now + REFERENCE_CACHE_MS, map: parseAvinorLookupXml(xml, tag)}
    } catch {
      return existing || {expiresAt: now + 60_000, map: new Map()}
    }
  }

  const [ap, al] = await Promise.all([
    fetchMap('https://asrv.avinor.no/airportNames/v1.0', 'airportName', airportRefCache),
    fetchMap('https://asrv.avinor.no/airlineNames/v1.0', 'airlineName', airlineRefCache),
  ])
  airportRefCache = ap
  airlineRefCache = al
  return {airports: ap.map, airlines: al.map}
}

export async function fetchAvinorFlights(
  airportInput: string,
  options: {
    language?: FlightLanguage
    timeFrom?: number
    timeTo?: number
    fetchImpl?: typeof fetch
  } = {},
): Promise<{airport: string; lastUpdate?: string; flights: AvinorFlightItem[]}> {
  const airport = sanitizeIataCode(airportInput, 'OSL')
  const language: FlightLanguage = options.language === 'nb' ? 'nb' : 'ne'
  const timeFrom = Math.max(1, Math.min(48, Math.floor(options.timeFrom ?? 24)))
  const timeTo = Math.max(6, Math.min(168, Math.floor(options.timeTo ?? 168)))
  const fetchImpl = options.fetchImpl ?? fetch
  const cacheKey = `${airport}:${timeFrom}:${timeTo}`
  const now = Date.now()

  const cached = feedCache.get(cacheKey)
  let rawXml: string
  if (cached && cached.expiresAt > now) {
    rawXml = cached.rawXml
  } else {
    const url = `https://asrv.avinor.no/XmlFeed/v1.0?airport=${encodeURIComponent(airport)}&TimeFrom=${timeFrom}&TimeTo=${timeTo}`
    const res = await fetchImpl(url, {
      headers: {
        'User-Agent': AVINOR_USER_AGENT,
        Accept: 'application/xml, text/xml',
      },
    })
    if (!res.ok) {
      throw new Error(`Avinor XML feed error: HTTP ${res.status}`)
    }
    rawXml = decodeAvinorBytes(await res.arrayBuffer(), res.headers.get('content-type'))
    feedCache.set(cacheKey, {
      expiresAt: now + AVINOR_POLL_CACHE_MS,
      rawXml,
    })
  }

  const refs = await getReferenceMaps(fetchImpl)
  const parsed = parseAvinorXml(rawXml, language, refs.airports, refs.airlines)
  return {
    airport: parsed.airport || airport,
    lastUpdate: parsed.lastUpdate,
    flights: parsed.flights,
  }
}

export function normalizeAvinorFlightBoardBlock(
  raw: AvinorFlightBoardInput | null | undefined,
): NormalizedAvinorFlightBoard {
  const preset: FlightBoardPreset =
    raw?.preset === 'all' || raw?.preset === 'custom' ? raw.preset : 'nepal-transit'
  const defaultDirection: FlightDirection =
    raw?.defaultDirection === 'A' || raw?.defaultDirection === 'D' ? raw.defaultDirection : 'all'
  const customDestinations = Array.isArray(raw?.customDestinations)
    ? Array.from(
        new Set(
          raw.customDestinations
            .map((c) => (typeof c === 'string' ? c.trim().toUpperCase() : ''))
            .filter((c) => /^[A-Z0-9]{3}$/.test(c)),
        ),
      ).slice(0, 12)
    : []

  return {
    title: typeof raw?.title === 'string' && raw.title.trim() ? raw.title.trim() : undefined,
    subtitle:
      typeof raw?.subtitle === 'string' && raw.subtitle.trim() ? raw.subtitle.trim() : undefined,
    defaultAirport: sanitizeIataCode(raw?.defaultAirport, 'OSL'),
    preset,
    customDestinations,
    defaultDirection,
    defaultDate: isIsoDateString(raw?.defaultDate) ? raw.defaultDate.trim() : undefined,
    showDatePicker: raw?.showDatePicker !== false,
    showAirportSwitcher: raw?.showAirportSwitcher !== false,
    showKathmanduLinks: raw?.showKathmanduLinks !== false,
    note: typeof raw?.note === 'string' && raw.note.trim() ? raw.note.trim() : undefined,
  }
}

export function getFlightBoardCopy(language: FlightLanguage) {
  if (language === 'nb') {
    return {
      defaultTitle: 'Sanntids flystatus fra Avinor',
      defaultSubtitle:
        'Sjekk avganger og ankomster ved norske flyplasser etter dato, flynummer eller transittby.',
      liveBadge: 'Avinor sanntid',
      dateLabel: 'Velg dato',
      today: 'I dag',
      tomorrow: 'I morgen',
      yesterday: 'I går',
      airportLabel: 'Flyplass',
      searchPlaceholder: 'Søk flynr. (QR175, EK159), flyselskap eller by…',
      filterNepalTransit: 'Nepal-transitt (DOH/DXB/IST)',
      filterDoha: 'Doha (DOH)',
      filterDubai: 'Dubai (DXB)',
      filterIstanbul: 'Istanbul (IST/SAW)',
      filterAll: 'Alle flyvninger',
      dirAll: 'Alle',
      dirArrivals: 'Ankomster',
      dirDepartures: 'Avganger',
      colTime: 'Tid (Oslo)',
      colFlight: 'Fly',
      colRoute: 'Til / Fra',
      colStatus: 'Status',
      colGate: 'Gate / Bånd',
      arrBadge: 'Ankomst',
      depBadge: 'Avgang',
      statusScheduled: 'I rute',
      statusDelayed: 'Forsinket · Ny tid',
      statusNewTime: 'Ny tid',
      statusCancelled: 'Innstilt',
      statusArrived: 'Landet',
      statusDeparted: 'Avreist',
      statusNewInfo: 'Ny info',
      loading: 'Henter oppdaterte flytider fra Avinor…',
      empty: 'Ingen flyvninger funnet for valgt dato og filter.',
      outOfRange:
        'Avinor viser sanntidsdata for de nærmeste dagene. Velg en dato innenfor tilgjengelig periode, eller sjekk flyselskapet direkte.',
      error: 'Kunne ikke hente flydata fra Avinor akkurat nå. Prøv igjen om litt.',
      refresh: 'Oppdater',
      updatedAt: 'Oppdatert',
      totalCount: 'flyvninger',
      delayedCount: 'forsinket',
      cancelledCount: 'innstilt',
      ktmTitle: 'Skal du videre til/fra Katmandu (KTM)? Sjekk neste etappe direkte:',
      gateLabel: 'Gate',
      beltLabel: 'Bånd',
    }
  }

  return {
    defaultTitle: 'लाइभ उडान स्थिति जाँच (Avinor)',
    defaultSubtitle:
      'ओस्लो र नर्वेका विमानस्थलबाट हुने आगमन–प्रस्थान मिति, उडान नम्बर वा ट्रान्जिट सहरअनुसार खोज्नुहोस्।',
    liveBadge: 'लाइभ डेटा',
    dateLabel: 'मिति छान्नुहोस्',
    today: 'आज',
    tomorrow: 'भोलि',
    yesterday: 'हिजो',
    airportLabel: 'विमानस्थल',
    searchPlaceholder: 'उडान नम्बर (QR175, EK159), एयरलाइन्स वा सहर खोज्नुहोस्…',
    filterNepalTransit: 'नेपाल ट्रान्जिट (DOH/DXB/IST)',
    filterDoha: 'दोहा (DOH)',
    filterDubai: 'दुबई (DXB)',
    filterIstanbul: 'इस्तानबुल (IST/SAW)',
    filterAll: 'सबै उडान',
    dirAll: 'सबै',
    dirArrivals: 'आगमन',
    dirDepartures: 'प्रस्थान',
    colTime: 'समय (ओस्लो)',
    colFlight: 'उडान',
    colRoute: 'गन्तव्य / प्रस्थान',
    colStatus: 'अवस्था',
    colGate: 'गेट / बेल्ट',
    arrBadge: 'आगमन',
    depBadge: 'प्रस्थान',
    statusScheduled: 'तालिकामा',
    statusDelayed: 'ढिलाइ · नयाँ समय',
    statusNewTime: 'नयाँ समय',
    statusCancelled: 'रद्द',
    statusArrived: 'अवतरण भयो',
    statusDeparted: 'प्रस्थान गर्‍यो',
    statusNewInfo: 'नयाँ सूचना',
    loading: 'आभिनोर (Avinor) बाट लाइभ उडान विवरण लोड हुँदैछ…',
    empty: 'छानिएको मिति र फिल्टरमा कुनै उडान भेटिएन।',
    outOfRange:
      'आभिनोरले हाल आगामी करिब एक हप्ताको मात्र लाइभ तालिका दिन्छ। कृपया उपलब्ध मिति छान्नुहोस् वा सम्बन्धित एयरलाइन्समा हेर्नुहोस्।',
    error: 'अहिले आभिनोरबाट लाइभ उडान डेटा प्राप्त गर्न सकिएन। कृपया केही बेरमा पुनः प्रयास गर्नुहोस्।',
    refresh: 'ताजा गर्नुहोस्',
    updatedAt: 'अद्यावधिक',
    totalCount: 'उडान',
    delayedCount: 'ढिलाइ',
    cancelledCount: 'रद्द',
    ktmTitle: 'काठमाडौँ (KTM) जोड्ने दोस्रो उडान जाँच्नुहोस्:',
    gateLabel: 'गेट',
    beltLabel: 'बेल्ट',
  }
}
