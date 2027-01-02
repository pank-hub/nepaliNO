import type {APIRoute} from 'astro'
import {
  AVINOR_ATTRIBUTION,
  fetchAvinorFlights,
  formatOsloDate,
  getAirportLabel,
  isIsoDateString,
  sanitizeIataCode,
} from '../../lib/flights/avinor.ts'
import type {FlightDirection, FlightLanguage} from '../../lib/flights/types.ts'

export const prerender = false

function resolveCorsOrigin(request: Request): string | undefined {
  const origin = request.headers.get('origin')
  if (!origin) return undefined
  if (
    origin === 'https://nepali.no' ||
    origin === 'https://www.nepali.no' ||
    origin === 'https://studio.nepali.no' ||
    origin === 'https://nepali-no-studio.vercel.app' ||
    origin === 'https://nepali-no.vercel.app' ||
    origin.endsWith('.sanity.studio') ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  ) {
    return origin
  }
  return undefined
}

function makeHeaders(request: Request, cacheControl: string): Record<string, string> {
  const corsOrigin = resolveCorsOrigin(request)
  return {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': cacheControl,
    'x-content-type-options': 'nosniff',
    ...(corsOrigin
      ? {
          'access-control-allow-origin': corsOrigin,
          'access-control-allow-methods': 'GET, OPTIONS',
          'access-control-allow-headers': 'content-type',
          vary: 'Origin',
        }
      : {}),
  }
}

function json(
  request: Request,
  status: number,
  body: Record<string, unknown>,
  cacheControl = 'no-store',
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: makeHeaders(request, cacheControl),
  })
}

export const OPTIONS: APIRoute = async ({request}) =>
  new Response(null, {
    status: 204,
    headers: makeHeaders(request, 'no-store'),
  })

export const GET: APIRoute = async ({request, url}) => {
  const language: FlightLanguage = url.searchParams.get('lang') === 'nb' ? 'nb' : 'ne'
  const rawAirport = url.searchParams.get('airport') || 'OSL'
  const airport = sanitizeIataCode(rawAirport, 'OSL')

  const rawDate = url.searchParams.get('date')
  if (rawDate && !isIsoDateString(rawDate)) {
    return json(request, 400, {ok: false, code: 'invalid_date'})
  }

  const rawDir = (url.searchParams.get('direction') || 'all').trim().toUpperCase()
  const direction: FlightDirection = rawDir === 'A' || rawDir === 'D' ? rawDir : 'all'

  const rawDestinations = (url.searchParams.get('destinations') || '').trim()
  const destSet = new Set(
    rawDestinations
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter((s) => /^[A-Z0-9]{3}$/.test(s)),
  )

  const query = (url.searchParams.get('q') || '').trim().toLowerCase().slice(0, 60)

  try {
    const data = await fetchAvinorFlights(airport, {
      language,
      timeFrom: 24,
      timeTo: 168,
    })

    const availableDates = Array.from(
      new Set(data.flights.map((f) => f.scheduleDate).filter(Boolean)),
    ).sort()
    const minDate = availableDates[0]
    const maxDate = availableDates[availableDates.length - 1]
    const todayOslo = formatOsloDate(new Date())
    const selectedDate = rawDate
      ? rawDate.trim()
      : availableDates.includes(todayOslo)
        ? todayOslo
        : availableDates[0] || todayOslo

    const outOfRange =
      Boolean(minDate && maxDate) && (selectedDate < minDate || selectedDate > maxDate)

    const filtered = outOfRange
      ? []
      : data.flights.filter((fl) => {
          if (fl.scheduleDate !== selectedDate) return false
          if (direction !== 'all' && fl.arrDep !== direction) return false
          if (destSet.size > 0 && !destSet.has(fl.airport)) return false
          if (query) {
            const hay = `${fl.flightId} ${fl.airline} ${fl.airlineName} ${fl.airport} ${fl.airportName} ${fl.gate || ''}`.toLowerCase()
            if (!hay.includes(query)) return false
          }
          return true
        })

    return json(
      request,
      200,
      {
        ok: true,
        airport: data.airport,
        airportLabel: getAirportLabel(data.airport, language),
        lastUpdate: data.lastUpdate,
        fetchedAt: new Date().toISOString(),
        selectedDate,
        availableDates,
        minDate,
        maxDate,
        outOfRange,
        flights: filtered,
        attribution: AVINOR_ATTRIBUTION,
      },
      'public, max-age=0, s-maxage=180, stale-while-revalidate=180',
    )
  } catch {
    return json(request, 502, {ok: false, code: 'avinor_unavailable'})
  }
}
