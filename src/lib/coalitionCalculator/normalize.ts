export type CoalitionLanguage = 'ne' | 'nb'

export type CoalitionColorToken =
  | 'crimson'
  | 'magenta'
  | 'red'
  | 'green'
  | 'emerald'
  | 'teal'
  | 'gold'
  | 'blue'
  | 'indigo'
  | 'purple'
  | 'slate'

export type CoalitionPreset = 'stortinget-2025-2029' | 'custom'

export interface CoalitionPartyInput {
  _key?: string
  code?: string
  name?: string
  seats?: number
  color?: CoalitionColorToken | string
  selectedByDefault?: boolean
}

export interface CoalitionCalculatorInput {
  _key?: string
  preset?: CoalitionPreset | string
  title?: string
  intro?: string
  totalSeats?: number
  majorityThreshold?: number
  defaultSelectedCodes?: string[]
  parties?: CoalitionPartyInput[]
  sourceNote?: string
}

export interface NormalizedCoalitionParty {
  key: string
  code: string
  name: string
  seats: number
  color: CoalitionColorToken
  colorHex: string
  selectedByDefault: boolean
}

export interface NormalizedCoalitionCalculator {
  idSuffix: string
  preset: CoalitionPreset
  title?: string
  intro: string
  totalSeats: number
  majorityThreshold: number
  parties: NormalizedCoalitionParty[]
  sourceNote: string
}

export interface CoalitionTally {
  selectedSeats: number
  totalSeats: number
  majorityThreshold: number
  missingSeats: number
  surplusSeats: number
  hasMajority: boolean
}

export const COALITION_COLOR_HEX: Record<CoalitionColorToken, string> = {
  crimson: '#C8102E',
  magenta: '#DF1D7A',
  red: '#E02424',
  green: '#00843D',
  emerald: '#4D9A2A',
  teal: '#006B68',
  gold: '#E5A900',
  blue: '#1E64D8',
  indigo: '#2E2A85',
  purple: '#6D28D9',
  slate: '#475569',
}

export const ALLOWED_COALITION_COLORS = Object.keys(
  COALITION_COLOR_HEX,
) as CoalitionColorToken[]

export const STORTINGET_2025_2029_PARTIES: ReadonlyArray<{
  code: string
  name: string
  seats: number
  color: CoalitionColorToken
}> = [
  {code: 'Rødt', name: 'Rødt', seats: 9, color: 'crimson'},
  {code: 'SV', name: 'SV', seats: 9, color: 'magenta'},
  {code: 'Ap', name: 'Ap', seats: 53, color: 'red'},
  {code: 'Sp', name: 'Sp', seats: 9, color: 'green'},
  {code: 'MDG', name: 'MDG', seats: 8, color: 'emerald'},
  {code: 'V', name: 'V', seats: 3, color: 'teal'},
  {code: 'KrF', name: 'KrF', seats: 7, color: 'gold'},
  {code: 'H', name: 'H', seats: 24, color: 'blue'},
  {code: 'Frp', name: 'Frp', seats: 47, color: 'indigo'},
]

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९']

export const formatCoalitionNumber = (
  value: number,
  language: CoalitionLanguage | string,
): string => {
  const safe = Math.max(0, Math.round(Number.isFinite(value) ? value : 0))
  const text = String(safe)
  if (language !== 'ne') return text
  return text.replace(/\d/g, (digit) => DEVANAGARI_DIGITS[Number(digit)] ?? digit)
}

export const resolveCoalitionColor = (value: unknown): CoalitionColorToken => {
  if (typeof value === 'string') {
    const trimmed = value.trim().toLowerCase() as CoalitionColorToken
    if (trimmed in COALITION_COLOR_HEX) return trimmed
  }
  return 'blue'
}

export const createCoalitionCalculatorIdSuffix = (
  input: unknown,
  index = 0,
): string => {
  const key =
    typeof input === 'object' && input !== null && typeof (input as {_key?: unknown})._key === 'string'
      ? (input as {_key: string})._key.replace(/[^a-zA-Z0-9_-]/g, '')
      : ''
  return key || `idx-${index}`
}

export const calculateCoalitionTally = (
  parties: ReadonlyArray<Pick<NormalizedCoalitionParty, 'code' | 'seats'>>,
  selectedCodes: ReadonlySet<string>,
  totalSeats: number,
  majorityThreshold: number,
): CoalitionTally => {
  let selectedSeats = 0
  for (const party of parties) {
    if (selectedCodes.has(party.code)) {
      selectedSeats += party.seats
    }
  }
  const hasMajority = selectedSeats >= majorityThreshold
  return {
    selectedSeats,
    totalSeats,
    majorityThreshold,
    missingSeats: hasMajority ? 0 : majorityThreshold - selectedSeats,
    surplusSeats: hasMajority ? selectedSeats - majorityThreshold : 0,
    hasMajority,
  }
}

export interface CoalitionCopy {
  defaultIntro: string
  defaultSource: string
  ofSeatsLabel: (total: string) => string
  seatUnit: string
  majorityMarker: (threshold: string) => string
  missingLabel: (missing: string) => string
  majorityReachedLabel: (surplus: string) => string
  exactMajorityLabel: string
  resetButton: string
  clearButton: string
  ariaRegionFallback: string
}

export const getCoalitionCopy = (language: CoalitionLanguage | string): CoalitionCopy => {
  if (language === 'nb') {
    return {
      defaultIntro:
        'Her kan du utforske hvordan en avtale kan få flertall. Partiene som allerede er enige om en avtale er merket av.',
      defaultSource:
        'Kilde: Stortinget. Mandatfordelingen 2025–2029. Beregningen forutsetter at hele partigruppen stemmer samlet.',
      ofSeatsLabel: (total) => `av ${total} mandater`,
      seatUnit: 'mandater',
      majorityMarker: (threshold) => `${threshold} – flertall`,
      missingLabel: (missing) => `Mangler ${missing} mandater for flertall`,
      majorityReachedLabel: (surplus) => `Flertall oppnådd (+${surplus} over grensen)`,
      exactMajorityLabel: 'Flertall oppnådd (nøyaktig flertall)',
      resetButton: 'Tilbake til utgangspunktet',
      clearButton: 'Nullstill',
      ariaRegionFallback: 'Flertallskalkulator',
    }
  }

  return {
    defaultIntro:
      'यहाँ तपाईं कुनै सम्झौताले संसदमा बहुमत कसरी पुर्‍याउन सक्छ भनी परीक्षण गर्न सक्नुहुन्छ। अहिले सहमत भइसकेका दलहरू पहिले नै छानिएका छन्।',
    defaultSource:
      'स्रोत: संसद (Stortinget), २०२५–२०२९ सिट बाँडफाँट। यो गणनाले प्रत्येक संसदीय दलले एकमुष्ट मतदान गर्ने मान्यता राख्छ।',
    ofSeatsLabel: (total) => `${total} सिटमध्ये`,
    seatUnit: 'सिट',
    majorityMarker: (threshold) => `${threshold} – बहुमत`,
    missingLabel: (missing) => `बहुमतका लागि ${missing} सिट अपुग`,
    majorityReachedLabel: (surplus) => `बहुमत पुग्यो (+${surplus} अतिरिक्त सिट)`,
    exactMajorityLabel: 'बहुमत पुग्यो (ठ्याक्कै बहुमत)',
    resetButton: 'सुरुको अवस्थामा फर्काउनुहोस्',
    clearButton: 'सबै हटाउनुहोस्',
    ariaRegionFallback: 'संसदीय बहुमत गणक',
  }
}

export const normalizeCoalitionCalculator = (
  input: unknown,
  language: CoalitionLanguage | string = 'ne',
  index = 0,
): NormalizedCoalitionCalculator | undefined => {
  if (typeof input !== 'object' || input === null) return undefined
  const raw = input as CoalitionCalculatorInput
  const copy = getCoalitionCopy(language)

  const preset: CoalitionPreset =
    raw.preset === 'custom' ? 'custom' : 'stortinget-2025-2029'

  const defaultSelectedSet = new Set(
    Array.isArray(raw.defaultSelectedCodes)
      ? raw.defaultSelectedCodes
          .map((c) => (typeof c === 'string' ? c.trim().toLowerCase() : ''))
          .filter(Boolean)
      : [],
  )

  let parties: NormalizedCoalitionParty[] = []

  if (Array.isArray(raw.parties) && raw.parties.length > 0) {
    parties = raw.parties
      .map((p, i) => {
        const name = typeof p?.name === 'string' ? p.name.trim() : ''
        const code =
          typeof p?.code === 'string' && p.code.trim() ? p.code.trim() : name
        const seats =
          typeof p?.seats === 'number' && Number.isFinite(p.seats) && p.seats > 0
            ? Math.round(p.seats)
            : 0
        if (!code || !name || seats <= 0) return undefined
        const color = resolveCoalitionColor(p.color)
        const selectedByDefault =
          typeof p.selectedByDefault === 'boolean'
            ? p.selectedByDefault
            : defaultSelectedSet.has(code.toLowerCase()) ||
              defaultSelectedSet.has(name.toLowerCase())
        return {
          key: (typeof p._key === 'string' && p._key.trim()) || `party-${i + 1}`,
          code,
          name,
          seats,
          color,
          colorHex: COALITION_COLOR_HEX[color],
          selectedByDefault,
        }
      })
      .filter((p): p is NormalizedCoalitionParty => Boolean(p))
  } else if (preset === 'stortinget-2025-2029') {
    parties = STORTINGET_2025_2029_PARTIES.map((p, i) => ({
      key: `stortinget-${i + 1}`,
      code: p.code,
      name: p.name,
      seats: p.seats,
      color: p.color,
      colorHex: COALITION_COLOR_HEX[p.color],
      selectedByDefault: defaultSelectedSet.has(p.code.toLowerCase()),
    }))
  }

  if (parties.length === 0) return undefined

  const sumSeats = parties.reduce((acc, p) => acc + p.seats, 0)
  const totalSeats =
    typeof raw.totalSeats === 'number' &&
    Number.isFinite(raw.totalSeats) &&
    raw.totalSeats >= sumSeats
      ? Math.round(raw.totalSeats)
      : sumSeats

  const defaultMajority = Math.floor(totalSeats / 2) + 1
  const majorityThreshold =
    typeof raw.majorityThreshold === 'number' &&
    Number.isFinite(raw.majorityThreshold) &&
    raw.majorityThreshold > 0 &&
    raw.majorityThreshold <= totalSeats
      ? Math.round(raw.majorityThreshold)
      : defaultMajority

  const title =
    typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : undefined
  const intro =
    typeof raw.intro === 'string' && raw.intro.trim()
      ? raw.intro.trim()
      : copy.defaultIntro
  const sourceNote =
    typeof raw.sourceNote === 'string' && raw.sourceNote.trim()
      ? raw.sourceNote.trim()
      : copy.defaultSource

  return {
    idSuffix: createCoalitionCalculatorIdSuffix(raw, index),
    preset,
    title,
    intro,
    totalSeats,
    majorityThreshold,
    parties,
    sourceNote,
  }
}
