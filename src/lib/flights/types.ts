export type FlightLanguage = 'ne' | 'nb'

export type FlightDirection = 'all' | 'A' | 'D'

export type FlightBoardPreset = 'nepal-transit' | 'all' | 'custom'

export type AvinorFlightStatusCode = 'A' | 'D' | 'E' | 'C' | 'N' | ''

export interface AvinorFlightItem {
  uniqueId: string
  airline: string
  airlineName: string
  flightId: string
  arrDep: 'A' | 'D'
  airport: string
  airportName: string
  viaAirport?: string
  domInt?: string
  scheduleTime: string
  scheduleDate: string
  scheduleTimeLocal: string
  statusCode: AvinorFlightStatusCode
  statusTime?: string
  statusTimeLocal?: string
  delayed: boolean
  gate?: string
  belt?: string
  checkIn?: string
}

export interface AvinorAirportOption {
  code: string
  labelNe: string
  labelNb: string
  shortLabel: string
}

export interface AvinorFlightBoardInput {
  _key?: string
  _type?: 'avinorFlightBoard'
  title?: string
  subtitle?: string
  defaultAirport?: string
  preset?: FlightBoardPreset
  customDestinations?: string[]
  defaultDirection?: FlightDirection
  defaultDate?: string
  showDatePicker?: boolean
  showAirportSwitcher?: boolean
  showKathmanduLinks?: boolean
  note?: string
}

export interface NormalizedAvinorFlightBoard {
  title?: string
  subtitle?: string
  defaultAirport: string
  preset: FlightBoardPreset
  customDestinations: string[]
  defaultDirection: FlightDirection
  defaultDate?: string
  showDatePicker: boolean
  showAirportSwitcher: boolean
  showKathmanduLinks: boolean
  note?: string
}

export interface AvinorFlightsResponse {
  ok: true
  airport: string
  airportLabel: string
  lastUpdate?: string
  fetchedAt: string
  selectedDate: string
  availableDates: string[]
  minDate?: string
  maxDate?: string
  outOfRange: boolean
  flights: AvinorFlightItem[]
  attribution: {
    text: string
    url: string
  }
}

export type AeroDataBoxProvider = 'rapidapi' | 'apimarket'

export interface KtmFlightsResponse {
  ok: true
  configured: boolean
  airport: 'KTM'
  airportLabel: string
  timezone: 'Asia/Kathmandu'
  fetchedAt: string
  selectedDate: string
  availableDates: string[]
  minDate: string
  maxDate: string
  outOfRange: boolean
  flights: AvinorFlightItem[]
  attribution: {
    text: string
    url: string
  }
}
