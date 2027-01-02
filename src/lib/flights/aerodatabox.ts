import type {
  AeroDataBoxProvider,
  AvinorFlightItem,
  AvinorFlightStatusCode,
  FlightLanguage,
} from './types.ts'

export const AERODATABOX_ATTRIBUTION = {
  text: 'Flight data from AeroDataBox',
  url: 'https://aerodatabox.com',
} as const

export const KTM_NORWAY_TRANSIT_HUBS = [
  'DOH',
  'DXB',
  'DWC',
  'SHJ',
  'AUH',
  'IST',
  'SAW',
  'BKK',
  'DEL',
  'BOM',
] as const

export const KTM_QUICK_TRACK_FLIGHTS = [
  {
    flightId: 'QR653',
    airline: 'Qatar Airways',
    routeNe: 'काठमाडौँ → दोहा',
    routeNb: 'Katmandu → Doha',
    hub: 'DOH',
    url: 'https://www.qatarairways.com/en/flight-status.html',
  },
  {
    flightId: 'QR647',
    airline: 'Qatar Airways',
    routeNe: 'काठमाडौँ → दोहा',
    routeNb: 'Katmandu → Doha',
    hub: 'DOH',
    url: 'https://www.qatarairways.com/en/flight-status.html',
  },
  {
    flightId: 'FZ576',
    airline: 'flydubai / Emirates',
    routeNe: 'काठमाडौँ → दुबई',
    routeNb: 'Katmandu → Dubai',
    hub: 'DXB',
    url: 'https://www.flydubai.com/en/plan/flight-status',
  },
  {
    flightId: 'TK727',
    airline: 'Turkish Airlines',
    routeNe: 'काठमाडौँ → इस्तानबुल',
    routeNb: 'Katmandu → Istanbul',
    hub: 'IST',
    url: 'https://www.turkishairlines.com/en-int/flights/flight-status/',
  },
  {
    flightId: 'TG320',
    airline: 'Thai Airways',
    routeNe: 'काठमाडौँ → बैंकक',
    routeNb: 'Katmandu → Bangkok',
    hub: 'BKK',
    url: 'https://www.thaiairways.com/en/manage/flight_status.page',
  },
  {
    flightId: 'EY291',
    airline: 'Etihad Airways',
    routeNe: 'काठमाडौँ → अबुधाबी',
    routeNb: 'Katmandu → Abu Dhabi',
    hub: 'AUH',
    url: 'https://www.etihad.com/en/manage/flight-status',
  },
] as const

const KTM_CITY_NAMES: Record<string, {ne: string; nb: string}> = {
  DOH: {ne: 'दोहा', nb: 'Doha'},
  DXB: {ne: 'दुबई', nb: 'Dubai'},
  DWC: {ne: 'दुबई', nb: 'Dubai'},
  SHJ: {ne: 'शारजाह', nb: 'Sharjah'},
  AUH: {ne: 'अबुधाबी', nb: 'Abu Dhabi'},
  IST: {ne: 'इस्तानबुल', nb: 'Istanbul'},
  SAW: {ne: 'इस्तानबुल', nb: 'Istanbul'},
  BKK: {ne: 'बैंकक', nb: 'Bangkok'},
  DMK: {ne: 'बैंकक', nb: 'Bangkok'},
  DEL: {ne: 'नयाँ दिल्ली', nb: 'New Delhi'},
  BOM: {ne: 'मुम्बई', nb: 'Mumbai'},
  BLR: {ne: 'बेङ्गलुरु', nb: 'Bengaluru'},
  CCU: {ne: 'कोलकाता', nb: 'Kolkata'},
  KUL: {ne: 'क्वालालम्पुर', nb: 'Kuala Lumpur'},
  SIN: {ne: 'सिङ्गापुर', nb: 'Singapore'},
  HKG: {ne: 'हङकङ', nb: 'Hong Kong'},
  ICN: {ne: 'सियोल', nb: 'Seoul'},
  NRT: {ne: 'टोकियो', nb: 'Tokyo'},
  DMM: {ne: 'दमाम', nb: 'Dammam'},
  RUH: {ne: 'रियाद', nb: 'Riyadh'},
  JED: {ne: 'जेद्दा', nb: 'Jeddah'},
  KWI: {ne: 'कुवेत', nb: 'Kuwait'},
  MCT: {ne: 'मस्कट', nb: 'Muscat'},
  DAC: {ne: 'ढाका', nb: 'Dhaka'},
  PBH: {ne: 'पारो', nb: 'Paro'},
  PKR: {ne: 'पोखरा', nb: 'Pokhara'},
  BWA: {ne: 'भैरहवा', nb: 'Bhairahawa'},
  BIR: {ne: 'विराटनगर', nb: 'Biratnagar'},
  KEP: {ne: 'नेपालगन्ज', nb: 'Nepalgunj'},
  DHI: {ne: 'धनगढी', nb: 'Dhangadhi'},
  LUA: {ne: 'लुक्ला', nb: 'Lukla'},
  KTM: {ne: 'काठमाडौँ', nb: 'Katmandu'},
}

const KTM_AIRLINES: Record<string, string> = {
  QR: 'Qatar Airways',
  FZ: 'flydubai',
  EK: 'Emirates',
  TK: 'Turkish Airlines',
  TG: 'Thai Airways',
  EY: 'Etihad Airways',
  G9: 'Air Arabia',
  RA: 'Nepal Airlines',
  H9: 'Himalaya Airlines',
  AI: 'Air India',
  '6E': 'IndiGo',
  SQ: 'Singapore Airlines',
  MH: 'Malaysia Airlines',
  OD: 'Batik Air',
  KE: 'Korean Air',
  CX: 'Cathay Pacific',
  WY: 'Oman Air',
  J9: 'Jazeera Airways',
  SV: 'Saudia',
  BG: 'Biman Bangladesh',
  KB: 'Drukair',
  B3: 'Bhutan Airlines',
  CZ: 'China Southern',
  CA: 'Air China',
  MU: 'China Eastern',
  TV: 'Tibet Airlines',
}

export interface AeroDataBoxConfig {
  apiKey: string
  provider: AeroDataBoxProvider
  baseUrl: string
  cacheSeconds: number
}

export function readAeroDataBoxConfig(
  env: Record<string, string | undefined> = process.env,
): AeroDataBoxConfig | null {
  const apiKey = (env.AERODATABOX_API_KEY || '').trim()
  if (!apiKey) return null

  const rawProvider = (env.AERODATABOX_PROVIDER || '').trim().toLowerCase()
  const rawBase = (env.AERODATABOX_BASE_URL || '').trim().replace(/\/+$/, '')
  const provider: AeroDataBoxProvider =
    rawProvider === 'apimarket' || rawBase.includes('api.market') ? 'apimarket' : 'rapidapi'

  const baseUrl =
    rawBase ||
    (provider === 'apimarket'
      ? 'https://prod.api.market/api/v1/aedbx/aerodatabox'
      : 'https://aerodatabox.p.rapidapi.com')

  const parsedCache = Number(env.AERODATABOX_CACHE_SECONDS)
  const cacheSeconds =
    Number.isFinite(parsedCache) && parsedCache >= 300 && parsedCache <= 3600
      ? Math.floor(parsedCache)
      : 900 // 15 min default keeps monthly calls low even at high traffic

  return {apiKey, provider, baseUrl, cacheSeconds}
}

export function formatKathmanduDate(date: Date): string {
  return date.toLocaleDateString('en-CA', {timeZone: 'Asia/Kathmandu'})
}

export function addDaysToIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays))
  return dt.toISOString().slice(0, 10)
}

export function getKathmanduDateWindow(now: Date = new Date()): {
  today: string
  minDate: string
  maxDate: string
  availableDates: string[]
} {
  const today = formatKathmanduDate(now)
  const availableDates: string[] = []
  for (let delta = -1; delta <= 6; delta++) {
    availableDates.push(addDaysToIso(today, delta))
  }
  return {
    today,
    minDate: availableDates[0],
    maxDate: availableDates[availableDates.length - 1],
    availableDates,
  }
}

interface AeroDataBoxTime {
  utc?: string
  local?: string
}

interface AeroDataBoxAirport {
  iata?: string
  icao?: string
  name?: string
  shortName?: string
  municipalityName?: string
  countryCode?: string
}

interface AeroDataBoxMovement {
  airport?: AeroDataBoxAirport
  scheduledTime?: AeroDataBoxTime
  revisedTime?: AeroDataBoxTime
  predictedTime?: AeroDataBoxTime
  runwayTime?: AeroDataBoxTime
  actualTime?: AeroDataBoxTime
  terminal?: string
  gate?: string
  baggageBelt?: string
  checkInDesk?: string
}

interface AeroDataBoxFlightRaw {
  number?: string
  status?: string
  isCargo?: boolean
  airline?: {name?: string; iata?: string; icao?: string}
  departure?: AeroDataBoxMovement
  arrival?: AeroDataBoxMovement
  movement?: AeroDataBoxMovement
}

export interface AeroDataBoxFidsPayload {
  departures?: AeroDataBoxFlightRaw[]
  arrivals?: AeroDataBoxFlightRaw[]
}

function extractLocalClock(timeObj?: AeroDataBoxTime): {date?: string; time?: string; utc?: string} {
  if (!timeObj) return {}
  const local = (timeObj.local || '').trim()
  const utc = (timeObj.utc || '').trim()
  // AeroDataBox local time format: "2027-01-02 14:35+05:45" or "2027-01-02T14:35+05:45"
  const m = /^(\d{4}-\d{2}-\d{2})[T\s](\d{2}:\d{2})/.exec(local)
  if (m) {
    return {date: m[1], time: m[2], utc: utc || local}
  }
  if (utc) {
    const parsed = new Date(utc)
    if (!Number.isNaN(parsed.getTime())) {
      return {
        date: parsed.toLocaleDateString('en-CA', {timeZone: 'Asia/Kathmandu'}),
        time: parsed.toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Kathmandu',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
        utc,
      }
    }
  }
  return {}
}

function parseUtcMs(timeObj?: AeroDataBoxTime): number | undefined {
  const raw = timeObj?.utc || timeObj?.local
  if (!raw) return undefined
  const normalized = raw.includes('T') ? raw : raw.replace(' ', 'T')
  const ms = Date.parse(normalized)
  return Number.isNaN(ms) ? undefined : ms
}

function mapAeroDataBoxStatus(
  rawStatus: string | undefined,
  arrDep: 'A' | 'D',
  scheduled?: AeroDataBoxTime,
  revised?: AeroDataBoxTime,
): {statusCode: AvinorFlightStatusCode; delayed: boolean} {
  const s = (rawStatus || '').trim().toLowerCase()
  const schedMs = parseUtcMs(scheduled)
  const revMs = parseUtcMs(revised)
  const isLateByTime =
    schedMs !== undefined && revMs !== undefined && revMs - schedMs >= 10 * 60 * 1000

  if (s.includes('cancel')) {
    return {statusCode: 'C', delayed: false}
  }
  if (s.includes('divert') || s.includes('redirect')) {
    return {statusCode: 'N', delayed: true}
  }
  if (s === 'arrived' || s === 'landed' || s === 'land') {
    return {statusCode: 'A', delayed: isLateByTime}
  }
  if (s === 'departed' || s === 'enroute' || s === 'inair' || s === 'approaching') {
    return {statusCode: arrDep === 'D' ? 'D' : 'E', delayed: isLateByTime}
  }
  if (s.includes('delay')) {
    return {statusCode: 'E', delayed: true}
  }
  if (isLateByTime) {
    return {statusCode: 'E', delayed: true}
  }
  if (revMs !== undefined && schedMs !== undefined && revMs !== schedMs) {
    return {statusCode: 'E', delayed: false}
  }
  return {statusCode: '', delayed: false}
}

export function normalizeAeroDataBoxFids(
  payload: AeroDataBoxFidsPayload,
  language: FlightLanguage = 'ne',
  fallbackDate?: string,
): AvinorFlightItem[] {
  const out: AvinorFlightItem[] = []
  const seen = new Set<string>()

  const pushSide = (rows: AeroDataBoxFlightRaw[] | undefined, arrDep: 'A' | 'D') => {
    if (!Array.isArray(rows)) return
    for (const row of rows) {
      if (row.isCargo) continue
      const flightId = (row.number || '').replace(/\s+/g, '').toUpperCase()
      if (!flightId) continue

      // With `withLeg=true`, AeroDataBox returns both `departure` and `arrival` objects.
      // Without `withLeg`, it returns `movement` (representing the counterpart airport).
      const ktmMove = arrDep === 'D' ? row.departure || row.movement : row.arrival || row.movement
      const remoteMove = arrDep === 'D' ? row.arrival || row.movement : row.departure || row.movement
      if (!ktmMove) continue

      const remoteAirport = remoteMove?.airport
      const remoteCode = (remoteAirport?.iata || remoteAirport?.icao || '').trim().toUpperCase()
      if (!remoteCode || remoteCode === 'KTM' || remoteCode === 'VNKT') continue

      const sched = extractLocalClock(ktmMove.scheduledTime)
      const scheduleDate = sched.date || fallbackDate || ''
      const scheduleTimeLocal = sched.time || ''
      if (!scheduleTimeLocal) continue

      const updatedTimeObj = ktmMove.actualTime || ktmMove.revisedTime || ktmMove.runwayTime || ktmMove.predictedTime
      const updated = extractLocalClock(updatedTimeObj)
      const {statusCode, delayed} = mapAeroDataBoxStatus(
        row.status,
        arrDep,
        ktmMove.scheduledTime,
        updatedTimeObj,
      )

      const dedupeKey = `${arrDep}:${flightId}:${scheduleDate}:${scheduleTimeLocal}:${remoteCode}`
      if (seen.has(dedupeKey)) continue
      seen.add(dedupeKey)

      const airlineCode = (row.airline?.iata || flightId.slice(0, 2)).trim().toUpperCase()
      const airlineName =
        KTM_AIRLINES[airlineCode] || (row.airline?.name || '').trim() || airlineCode

      const curated = KTM_CITY_NAMES[remoteCode]
      const airportName = curated
        ? language === 'ne'
          ? curated.ne
          : curated.nb
        : (remoteAirport?.municipalityName || remoteAirport?.shortName || remoteAirport?.name || remoteCode).trim()

      const isDomestic = remoteAirport?.countryCode?.toUpperCase() === 'NP'

      out.push({
        uniqueId: `ktm-${dedupeKey}`,
        airline: airlineCode,
        airlineName,
        flightId,
        arrDep,
        airport: remoteCode,
        airportName,
        domInt: isDomestic ? 'D' : 'I',
        scheduleTime: sched.utc || `${scheduleDate}T${scheduleTimeLocal}:00+05:45`,
        scheduleDate,
        scheduleTimeLocal,
        statusCode,
        statusTime: updated.utc,
        statusTimeLocal: updated.time,
        delayed,
        gate: ktmMove.gate?.trim() || undefined,
        belt: ktmMove.baggageBelt?.trim() || undefined,
        checkIn: ktmMove.checkInDesk?.trim() || undefined,
      })
    }
  }

  pushSide(payload.departures, 'D')
  pushSide(payload.arrivals, 'A')

  out.sort((a, b) => {
    const d = a.scheduleDate.localeCompare(b.scheduleDate)
    if (d !== 0) return d
    return a.scheduleTimeLocal.localeCompare(b.scheduleTimeLocal)
  })
  return out
}

interface CachedKtmPayload {
  expiresAt: number
  fetchedAt: string
  raw: AeroDataBoxFidsPayload
}

const ktmCache = new Map<string, CachedKtmPayload>()
const inFlightRequests = new Map<string, Promise<CachedKtmPayload>>()

async function fetchWindow(
  cfg: AeroDataBoxConfig,
  fromLocal: string,
  toLocal: string,
  fetchImpl: typeof fetch,
): Promise<AeroDataBoxFidsPayload> {
  const qs = new URLSearchParams({
    withLeg: 'true',
    direction: 'Both',
    withCancelled: 'true',
    withCodeshared: 'false',
    withCargo: 'false',
    withPrivate: 'false',
  })
  const url = `${cfg.baseUrl}/flights/airports/iata/KTM/${encodeURIComponent(fromLocal)}/${encodeURIComponent(toLocal)}?${qs.toString()}`
  const headers: Record<string, string> =
    cfg.provider === 'apimarket'
      ? {'x-api-market-key': cfg.apiKey, Accept: 'application/json'}
      : {
          'X-RapidAPI-Key': cfg.apiKey,
          'X-RapidAPI-Host': 'aerodatabox.p.rapidapi.com',
          Accept: 'application/json',
        }

  const res = await fetchImpl(url, {headers})
  if (res.status === 204) {
    return {departures: [], arrivals: []}
  }
  if (!res.ok) {
    throw new Error(`AeroDataBox HTTP ${res.status}`)
  }
  return (await res.json()) as AeroDataBoxFidsPayload
}

export async function fetchKtmFlights(
  dateIso: string,
  options: {
    language?: FlightLanguage
    env?: Record<string, string | undefined>
    fetchImpl?: typeof fetch
    now?: Date
  } = {},
): Promise<{
  configured: boolean
  fetchedAt: string
  flights: AvinorFlightItem[]
  cacheSeconds: number
}> {
  const cfg = readAeroDataBoxConfig(options.env)
  const now = options.now ?? new Date()
  if (!cfg) {
    return {
      configured: false,
      fetchedAt: now.toISOString(),
      flights: [],
      cacheSeconds: 60,
    }
  }

  const language: FlightLanguage = options.language === 'nb' ? 'nb' : 'ne'
  const fetchImpl = options.fetchImpl ?? fetch
  const cacheKey = `KTM:${dateIso}`
  const cached = ktmCache.get(cacheKey)
  if (cached && cached.expiresAt > now.getTime()) {
    return {
      configured: true,
      fetchedAt: cached.fetchedAt,
      flights: normalizeAeroDataBoxFids(cached.raw, language, dateIso),
      cacheSeconds: cfg.cacheSeconds,
    }
  }

  let pending = inFlightRequests.get(cacheKey)
  if (!pending) {
    pending = (async () => {
      // AeroDataBox caps each airport FIDS request to 12 hours: fetch 00:00–11:59 and 12:00–23:59 NPT
      const [am, pm] = await Promise.all([
        fetchWindow(cfg, `${dateIso}T00:00`, `${dateIso}T11:59`, fetchImpl),
        fetchWindow(cfg, `${dateIso}T12:00`, `${dateIso}T23:59`, fetchImpl),
      ])
      const combined: AeroDataBoxFidsPayload = {
        departures: [...(am.departures || []), ...(pm.departures || [])],
        arrivals: [...(am.arrivals || []), ...(pm.arrivals || [])],
      }
      const entry: CachedKtmPayload = {
        expiresAt: now.getTime() + cfg.cacheSeconds * 1000,
        fetchedAt: now.toISOString(),
        raw: combined,
      }
      ktmCache.set(cacheKey, entry)
      return entry
    })()
    inFlightRequests.set(cacheKey, pending)
    pending.finally(() => inFlightRequests.delete(cacheKey)).catch(() => {})
  }

  const entry = await pending
  return {
    configured: true,
    fetchedAt: entry.fetchedAt,
    flights: normalizeAeroDataBoxFids(entry.raw, language, dateIso),
    cacheSeconds: cfg.cacheSeconds,
  }
}

export function clearKtmFlightCacheForTests(): void {
  ktmCache.clear()
  inFlightRequests.clear()
}
