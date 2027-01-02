import type {APIRoute} from 'astro'
import {
  AERODATABOX_ATTRIBUTION,
  fetchKtmFlights,
  getKathmanduDateWindow,
} from '../../../lib/flights/aerodatabox.ts'
import {isIsoDateString} from '../../../lib/flights/avinor.ts'
import type {FlightDirection, FlightLanguage} from '../../../lib/flights/types.ts'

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
    headers: makeHeaders(request, 'public, max-age=86400'),
  })

export const GET: APIRoute = async ({request, url}) => {
  const langParam = (url.searchParams.get('lang') || 'ne').toLowerCase()
  const language: FlightLanguage = langParam === 'nb' ? 'nb' : 'ne'
  const directionParam = (url.searchParams.get('direction') || 'all').toUpperCase()
  const direction: FlightDirection =
    directionParam === 'A' || directionParam === 'D' ? directionParam : 'all'
  const internationalOnly = url.searchParams.get('scope') !== 'all'

  const window = getKathmanduDateWindow()
  const dateParam = url.searchParams.get('date')
  if (dateParam && !isIsoDateString(dateParam)) {
    return json(request, 400, {ok: false, error: 'Invalid date parameter (expected YYYY-MM-DD).'})
  }

  const selectedDate = dateParam || window.today
  const outOfRange = selectedDate < window.minDate || selectedDate > window.maxDate

  if (outOfRange) {
    return json(
      request,
      200,
      {
        ok: true,
        configured: Boolean((process.env.AERODATABOX_API_KEY || '').trim()),
        airport: 'KTM',
        airportLabel: language === 'ne' ? 'काठमाडौँ (KTM)' : 'Katmandu (KTM)',
        timezone: 'Asia/Kathmandu',
        fetchedAt: new Date().toISOString(),
        selectedDate,
        availableDates: window.availableDates,
        minDate: window.minDate,
        maxDate: window.maxDate,
        outOfRange: true,
        flights: [],
        attribution: AERODATABOX_ATTRIBUTION,
      },
      'public, s-maxage=300, stale-while-revalidate=600',
    )
  }

  try {
    const data = await fetchKtmFlights(selectedDate, {language})
    let flights = data.flights
    if (internationalOnly) {
      flights = flights.filter((f) => f.domInt !== 'D')
    }
    if (direction !== 'all') {
      flights = flights.filter((f) => f.arrDep === direction)
    }

    const cacheHeader = data.configured
      ? `public, s-maxage=${data.cacheSeconds}, stale-while-revalidate=${data.cacheSeconds * 2}`
      : 'public, s-maxage=60, stale-while-revalidate=120'

    return json(
      request,
      200,
      {
        ok: true,
        configured: data.configured,
        airport: 'KTM',
        airportLabel: language === 'ne' ? 'काठमाडौँ (KTM)' : 'Katmandu (KTM)',
        timezone: 'Asia/Kathmandu',
        fetchedAt: data.fetchedAt,
        selectedDate,
        availableDates: window.availableDates,
        minDate: window.minDate,
        maxDate: window.maxDate,
        outOfRange: false,
        flights,
        attribution: AERODATABOX_ATTRIBUTION,
      },
      cacheHeader,
    )
  } catch (err) {
    console.error('[api/flights/ktm] upstream error:', err)
    return json(
      request,
      502,
      {
        ok: false,
        error: 'Unable to load Kathmandu flight data from AeroDataBox right now.',
      },
      'no-store',
    )
  }
}
