export type HolidayCalculatorLanguage = 'ne' | 'nb'

export type HolidayCalculatorTab = 'planner' | 'pay'

export interface HolidayCalculatorInput {
  _key?: string
  year?: number
  defaultTab?: HolidayCalculatorTab
  defaultAnnualLeaveDays?: number
  defaultHourlyWage?: number
  title?: string
  intro?: string
  sourceNote?: string
}

export interface NorwegianRedDay {
  date: string // YYYY-MM-DD
  month: number // 1..12
  day: number // 1..31
  weekday: number // 0=Mon .. 6=Sun
  isWeekday: boolean
  isSpecialMayLaw: boolean
  isCollision: boolean
  nameNe: string
  nameNb: string
  norwegianLabel: string
}

export interface LeavePreset {
  id: string
  labelNe: string
  labelNb: string
  month: number // focus month 1..12
  leaveDates: string[] // YYYY-MM-DD weekdays to select
}

export interface NormalizedHolidayCalculator {
  idSuffix: string
  year: number
  defaultTab: HolidayCalculatorTab
  defaultAnnualLeaveDays: number
  defaultHourlyWage: number
  title?: string
  intro: string
  sourceNote: string
  redDays: NorwegianRedDay[]
  weekdayRedDayCount: number
  weekendRedDayCount: number
  presets: LeavePreset[]
  defaultFocusMonth: number
}

export interface StreakSummary {
  leaveDaysUsed: number
  remainingLeaveDays: number
  totalDaysOffInRanges: number
  longestStreakDays: number
  longestStreakStart?: string
  longestStreakEnd?: string
  efficiencyRatio: number
}

export interface HolidayPayResult {
  basePay: number
  supplementPay: number
  totalPay: number
  effectiveHourlyRate: number
  appliedSupplementPercent: number
  wasRaisedToStatutoryMin: boolean
}

const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९']

export const formatHolidayYear = (
  year: number,
  language: HolidayCalculatorLanguage,
): string => {
  const plain = String(Math.round(Number.isFinite(year) ? year : 2027))
  return language === 'ne'
    ? plain.replace(/\d/g, (d) => NEPALI_DIGITS[Number(d)] ?? d)
    : plain
}

export const formatHolidayNumber = (
  value: number,
  language: HolidayCalculatorLanguage,
  decimals = 0,
): string => {
  const safe = Number.isFinite(value) ? value : 0
  const fixed = decimals > 0 ? safe.toFixed(decimals) : String(Math.round(safe))
  const [intPart, fracPart] = fixed.split('.')

  if (language === 'ne') {
    const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    const combined = fracPart !== undefined ? `${grouped}.${fracPart}` : grouped
    return combined.replace(/\d/g, (d) => NEPALI_DIGITS[Number(d)] ?? d)
  }

  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return fracPart !== undefined ? `${grouped},${fracPart}` : grouped
}

const pad2 = (n: number): string => String(n).padStart(2, '0')

export const toIsoDate = (year: number, month: number, day: number): string =>
  `${year}-${pad2(month)}-${pad2(day)}`

export const parseIsoDateUtc = (iso: string): Date => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1))
}

export const addDaysIso = (iso: string, days: number): string => {
  const dt = parseIsoDateUtc(iso)
  dt.setUTCDate(dt.getUTCDate() + days)
  return toIsoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate())
}

/** ISO weekday: 0 = Monday .. 6 = Sunday */
export const getIsoWeekday = (iso: string): number => {
  const day = parseIsoDateUtc(iso).getUTCDay()
  return (day + 6) % 7
}

/** Meeus/Jones/Butcher Gregorian Easter Sunday algorithm */
export const computeEasterSunday = (year: number): string => {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return toIsoDate(year, month, day)
}

/**
 * Computes Norway's 12 statutory named red days (10 church holidays from
 * Lov om helligdager og helligdagsfred § 2 + 1. mai & 17. mai from Lov om 1. og 17. mai).
 * Automatically merges collisions on the same date (e.g. 17. mai + 2. pinsedag in 2027 & 2032).
 */
export const getNorwegianRedDays = (year: number): NorwegianRedDay[] => {
  const easter = computeEasterSunday(year)
  const entries: {
    date: string
    nameNe: string
    nameNb: string
    norwegianLabel: string
    isSpecialMayLaw: boolean
  }[] = [
    {
      date: toIsoDate(year, 1, 1),
      nameNe: 'नयाँ वर्षको पहिलो दिन',
      nameNb: 'Første nyttårsdag',
      norwegianLabel: '1. nyttårsdag',
      isSpecialMayLaw: false,
    },
    {
      date: addDaysIso(easter, -3),
      nameNe: 'इस्टर बिहीबार',
      nameNb: 'Skjærtorsdag',
      norwegianLabel: 'Skjærtorsdag',
      isSpecialMayLaw: false,
    },
    {
      date: addDaysIso(easter, -2),
      nameNe: 'गुड फ्राइडे',
      nameNb: 'Langfredag',
      norwegianLabel: 'Langfredag',
      isSpecialMayLaw: false,
    },
    {
      date: easter,
      nameNe: 'इस्टर आइतबार',
      nameNb: 'Første påskedag',
      norwegianLabel: '1. påskedag',
      isSpecialMayLaw: false,
    },
    {
      date: addDaysIso(easter, 1),
      nameNe: 'इस्टर सोमबार',
      nameNb: 'Andre påskedag',
      norwegianLabel: '2. påskedag',
      isSpecialMayLaw: false,
    },
    {
      date: toIsoDate(year, 5, 1),
      nameNe: 'श्रमिक दिवस',
      nameNb: 'Arbeidernes dag (1. mai)',
      norwegianLabel: '1. mai',
      isSpecialMayLaw: true,
    },
    {
      date: addDaysIso(easter, 39),
      nameNe: 'क्रिस्ती हिम्मेल्फार्त्सदाग',
      nameNb: 'Kristi himmelfartsdag',
      norwegianLabel: 'Kristi himmelfartsdag',
      isSpecialMayLaw: false,
    },
    {
      date: addDaysIso(easter, 49),
      nameNe: 'पेन्तेकोस्त आइतबार',
      nameNb: 'Første pinsedag',
      norwegianLabel: '1. pinsedag',
      isSpecialMayLaw: false,
    },
    {
      date: toIsoDate(year, 5, 17),
      nameNe: 'संविधान दिवस',
      nameNb: 'Grunnlovsdagen (17. mai)',
      norwegianLabel: '17. mai',
      isSpecialMayLaw: true,
    },
    {
      date: addDaysIso(easter, 50),
      nameNe: 'दोस्रो पेन्तेकोस्त',
      nameNb: 'Andre pinsedag',
      norwegianLabel: '2. pinsedag',
      isSpecialMayLaw: false,
    },
    {
      date: toIsoDate(year, 12, 25),
      nameNe: 'पहिलो क्रिसमस दिन',
      nameNb: 'Første juledag',
      norwegianLabel: '1. juledag',
      isSpecialMayLaw: false,
    },
    {
      date: toIsoDate(year, 12, 26),
      nameNe: 'दोस्रो क्रिसमस दिन',
      nameNb: 'Andre juledag',
      norwegianLabel: '2. juledag',
      isSpecialMayLaw: false,
    },
  ]

  const merged = new Map<string, NorwegianRedDay>()
  for (const item of entries) {
    const existing = merged.get(item.date)
    if (existing) {
      existing.isCollision = true
      existing.isSpecialMayLaw = existing.isSpecialMayLaw || item.isSpecialMayLaw
      existing.nameNe = `${existing.nameNe} र ${item.nameNe}`
      existing.nameNb = `${existing.nameNb} og ${item.nameNb}`
      existing.norwegianLabel = `${existing.norwegianLabel} + ${item.norwegianLabel}`
    } else {
      const [, mStr, dStr] = item.date.split('-')
      const wd = getIsoWeekday(item.date)
      merged.set(item.date, {
        date: item.date,
        month: Number(mStr),
        day: Number(dStr),
        weekday: wd,
        isWeekday: wd < 5,
        isSpecialMayLaw: item.isSpecialMayLaw,
        isCollision: false,
        nameNe: item.nameNe,
        nameNb: item.nameNb,
        norwegianLabel: item.norwegianLabel,
      })
    }
  }

  return Array.from(merged.values()).sort((a, b) => a.date.localeCompare(b.date))
}

export const buildSmartPresets = (year: number): LeavePreset[] => {
  const redDates = new Set(getNorwegianRedDays(year).map((d) => d.date))
  const easter = computeEasterSunday(year)
  const easterMonBefore = addDaysIso(easter, -6)
  const easterTueBefore = addDaysIso(easter, -5)
  const easterWedBefore = addDaysIso(easter, -4)
  const easterMonth = Number(easterMonBefore.split('-')[1])

  const ascension = addDaysIso(easter, 39)
  const ascensionFriday = addDaysIso(ascension, 1)
  const ascensionMonth = Number(ascension.split('-')[1])

  // Collect Dec 27..31 weekdays (Romjul)
  const romjulWeekdays: string[] = []
  for (let d = 27; d <= 31; d++) {
    const iso = toIsoDate(year, 12, d)
    if (getIsoWeekday(iso) < 5) romjulWeekdays.push(iso)
  }
  const romjulStreak = calculateLeaveStreaks(year, redDates, new Set(romjulWeekdays)).longestStreakDays

  return [
    {
      id: 'easter-long',
      labelNe: 'इस्टर: ३ बिदा → १० दिन छुट्टी',
      labelNb: 'Påske: 3 feriedager → 10 dager fri',
      month: easterMonth,
      leaveDates: [easterMonBefore, easterTueBefore, easterWedBefore],
    },
    {
      id: 'easter-short',
      labelNe: 'इस्टर: १ बिदा → ६ दिन छुट्टी',
      labelNb: 'Påske: 1 feriedag → 6 dager fri',
      month: easterMonth,
      leaveDates: [easterWedBefore],
    },
    {
      id: 'ascension-bridge',
      labelNe: 'मे महिना: १ बिदा → ४ दिन छुट्टी',
      labelNb: 'Kristi himmelfart: 1 feriedag → 4 dager fri',
      month: ascensionMonth,
      leaveDates: [ascensionFriday],
    },
    {
      id: 'romjul',
      labelNe: `क्रिसमस–नयाँ वर्ष (रोम्युल): ${formatHolidayNumber(romjulWeekdays.length, 'ne')} बिदा → ${formatHolidayNumber(romjulStreak, 'ne')} दिन छुट्टी`,
      labelNb: `Romjul: ${romjulWeekdays.length} feriedager → ${romjulStreak} dager fri`,
      month: 12,
      leaveDates: romjulWeekdays,
    },
  ]
}

/**
 * Given a year, red days, and a set of user-selected annual leave dates (YYYY-MM-DD),
 * calculates total annual leave used, remaining budget, and continuous off-day streaks
 * (expanding across adjacent weekends and red days, including Jan 1–2 of year+1 for Dec streaks).
 */
export const calculateLeaveStreaks = (
  year: number,
  redDayDates: Set<string>,
  selectedLeaveDates: Set<string>,
  annualLeaveBudget = 25,
): StreakSummary => {
  // Include Jan 1..3 of next year so December streaks connect across New Year accurately
  const nextYearJan1 = toIsoDate(year + 1, 1, 1)
  const extendedRedDays = new Set<string>(redDayDates)
  extendedRedDays.add(nextYearJan1)

  const validLeave = new Set<string>()
  for (const iso of selectedLeaveDates) {
    if (!iso.startsWith(`${year}-`)) continue
    if (getIsoWeekday(iso) >= 5) continue
    if (redDayDates.has(iso)) continue
    validLeave.add(iso)
  }

  const leaveDaysUsed = validLeave.size
  const remainingLeaveDays = annualLeaveBudget - leaveDaysUsed

  if (leaveDaysUsed === 0) {
    return {
      leaveDaysUsed: 0,
      remainingLeaveDays,
      totalDaysOffInRanges: 0,
      longestStreakDays: 0,
      efficiencyRatio: 0,
    }
  }

  const isOffDay = (iso: string): boolean => {
    const wd = getIsoWeekday(iso)
    return wd >= 5 || extendedRedDays.has(iso) || validLeave.has(iso)
  }

  // Find distinct maximal off-day intervals that contain at least one selected leave day
  const visitedIntervals = new Map<string, {start: string; end: string; length: number}>()

  for (const leaveIso of validLeave) {
    let start = leaveIso
    while (isOffDay(addDaysIso(start, -1))) {
      start = addDaysIso(start, -1)
    }
    let end = leaveIso
    while (isOffDay(addDaysIso(end, 1))) {
      end = addDaysIso(end, 1)
    }
    const key = `${start}_${end}`
    if (!visitedIntervals.has(key)) {
      const startDt = parseIsoDateUtc(start).getTime()
      const endDt = parseIsoDateUtc(end).getTime()
      const length = Math.round((endDt - startDt) / 86_400_000) + 1
      visitedIntervals.set(key, {start, end, length})
    }
  }

  let totalDaysOffInRanges = 0
  let longestStreakDays = 0
  let longestStreakStart: string | undefined
  let longestStreakEnd: string | undefined

  for (const interval of visitedIntervals.values()) {
    totalDaysOffInRanges += interval.length
    if (interval.length > longestStreakDays) {
      longestStreakDays = interval.length
      longestStreakStart = interval.start
      longestStreakEnd = interval.end
    }
  }

  return {
    leaveDaysUsed,
    remainingLeaveDays,
    totalDaysOffInRanges,
    longestStreakDays,
    longestStreakStart,
    longestStreakEnd,
    efficiencyRatio: leaveDaysUsed > 0 ? totalDaysOffInRanges / leaveDaysUsed : 0,
  }
}

export const calculateHolidayPay = (
  hourlyWage: number,
  hoursWorked: number,
  supplementPercent: number,
  dayType: 'may-special' | 'regular-holiday',
): HolidayPayResult => {
  const safeWage = Number.isFinite(hourlyWage) && hourlyWage > 0 ? hourlyWage : 0
  const safeHours = Number.isFinite(hoursWorked) && hoursWorked > 0 ? hoursWorked : 0
  const rawPct = Number.isFinite(supplementPercent) && supplementPercent >= 0 ? supplementPercent : 0

  const wasRaisedToStatutoryMin = dayType === 'may-special' && rawPct < 50
  const appliedSupplementPercent = wasRaisedToStatutoryMin ? 50 : rawPct

  const basePay = safeWage * safeHours
  const supplementPay = basePay * (appliedSupplementPercent / 100)
  const totalPay = basePay + supplementPay
  const effectiveHourlyRate = safeHours > 0 ? totalPay / safeHours : safeWage * (1 + appliedSupplementPercent / 100)

  return {
    basePay,
    supplementPay,
    totalPay,
    effectiveHourlyRate,
    appliedSupplementPercent,
    wasRaisedToStatutoryMin,
  }
}

export const MONTH_NAMES: Record<HolidayCalculatorLanguage, string[]> = {
  ne: [
    'जनवरी',
    'फेब्रुअरी',
    'मार्च',
    'अप्रिल',
    'मे',
    'जुन',
    'जुलाई',
    'अगस्ट',
    'सेप्टेम्बर',
    'अक्टोबर',
    'नोभेम्बर',
    'डिसेम्बर',
  ],
  nb: [
    'Januar',
    'Februar',
    'Mars',
    'April',
    'Mai',
    'Juni',
    'Juli',
    'August',
    'September',
    'Oktober',
    'November',
    'Desember',
  ],
}

export const WEEKDAY_SHORT: Record<HolidayCalculatorLanguage, string[]> = {
  ne: ['सोम', 'मङ्गल', 'बुध', 'बिही', 'शुक्र', 'शनि', 'आइत'],
  nb: ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'],
}

export const formatShortIsoDate = (iso: string, language: HolidayCalculatorLanguage): string => {
  const [, mStr, dStr] = iso.split('-')
  const m = Number(mStr)
  const d = Number(dStr)
  const monthLabel = MONTH_NAMES[language][m - 1] || mStr
  return `${formatHolidayNumber(d, language)} ${monthLabel}`
}

export const formatIsoDateRange = (
  startIso: string,
  endIso: string,
  language: HolidayCalculatorLanguage,
): string => {
  const [sy, sm, sd] = startIso.split('-').map(Number)
  const [ey, em, ed] = endIso.split('-').map(Number)
  if (sy === ey && sm === em) {
    const monthLabel = MONTH_NAMES[language][(sm || 1) - 1] || String(sm)
    return `${formatHolidayNumber(sd || 1, language)}–${formatHolidayNumber(ed || 1, language)} ${monthLabel}`
  }
  return `${formatShortIsoDate(startIso, language)} – ${formatShortIsoDate(endIso, language)}`
}

export interface HolidayCalculatorCopy {
  ariaRegionFallback: string
  defaultTitle: (yearText: string) => string
  defaultIntro: (yearText: string, weekdayCountText: string) => string
  defaultSourceNote: string
  tabPlanner: string
  tabPay: string
  presetsHeading: string
  clearSelectionBtn: string
  metricLeaveUsed: string
  metricTotalStreak: string
  metricRemaining: string
  daysUnit: string
  efficiencyText: (ratioText: string) => string
  streakRangeLabel: (rangeText: string, days: string) => string
  emptySelectionHint: string
  legendRedDay: string
  legendLeaveDay: string
  legendWeekend: string
  monthHolidaysHeading: (monthName: string) => string
  noRedDaysInMonth: string
  collisionBadge: string
  payDayTypeLabel: string
  payDayMaySpecial: string
  payDayMaySpecialSub: string
  payDayRegular: string
  payDayRegularSub: string
  payHourlyWageLabel: string
  payHoursWorkedLabel: string
  paySupplementLabel: string
  payPreset50: string
  payPreset100: string
  payPreset133: string
  payPreset0: string
  payTotalGrossLabel: string
  payBasePayLabel: string
  paySupplementPayLabel: string
  payEffectiveHourlyLabel: string
  currencyUnit: string
  perHourUnit: string
  payLawNoteMay: (year: number) => string
  payLawNoteRegular: string
  payStatutoryMinApplied: string
}

export const getHolidayCalculatorCopy = (
  language: HolidayCalculatorLanguage,
): HolidayCalculatorCopy => {
  if (language === 'nb') {
    return {
      ariaRegionFallback: 'Helligdagskalkulator og ferieplanlegger',
      defaultTitle: (y) => `Ferieplanlegger og helligdagskalkulator for ${y}`,
      defaultIntro: (y, wd) =>
        `I ${y} faller ${wd} røde dager på hverdager (mandag–fredag). Klikk på datoer i kalenderen for å planlegge sammenhengende fri, eller beregn lønn og tillegg ved arbeid på røde dager.`,
      defaultSourceNote:
        'Beregnet etter Lov om helligdager og helligdagsfred, Lov om 1. og 17. mai og Arbeidstilsynets retningslinjer.',
      tabPlanner: 'Ferieplanlegger',
      tabPay: 'Helligdagstillegg',
      presetsHeading: 'Smarte ferieforslag',
      clearSelectionBtn: 'Nullstill valg',
      metricLeaveUsed: 'Brukte feriedager',
      metricTotalStreak: 'Sammenhengende fri',
      metricRemaining: 'Gjenværende av 25',
      daysUnit: 'dager',
      efficiencyText: (r) => `${r}× effekt per feriedag`,
      streakRangeLabel: (range, d) => `Lengste sammenhengende fri: ${range} (${d} dager)`,
      emptySelectionHint: 'Klikk på en hverdag i kalenderen eller velg et forslag over for å se sammenhengende fri.',
      legendRedDay: 'Rød dag (helligdag)',
      legendLeaveDay: 'Valgt feriedag',
      legendWeekend: 'Helg (lør/søn)',
      monthHolidaysHeading: (m) => `Røde dager i ${m}`,
      noRedDaysInMonth: 'Ingen røde dager utover vanlige søndager i denne måneden.',
      collisionBadge: 'To røde dager på samme dato',
      payDayTypeLabel: 'Velg type rød dag',
      payDayMaySpecial: '1. mai eller 17. mai',
      payDayMaySpecialSub: 'Lovfestet minst 50 % tillegg ved arbeid',
      payDayRegular: 'Andre helligdager / søndag',
      payDayRegularSub: 'Påske, pinse, jul — styres av tariff/avtale',
      payHourlyWageLabel: 'Timelønn (kr)',
      payHoursWorkedLabel: 'Antall timer jobbet',
      paySupplementLabel: 'Helligdagstillegg (%)',
      payPreset50: '50 % (lovens minstekrav 1./17. mai)',
      payPreset100: '100 % (vanlig tariff)',
      payPreset133: '133,33 % (helse/offentlig)',
      payPreset0: '0 % (uten avtalt tillegg)',
      payTotalGrossLabel: 'Estimert bruttolønn for vakten',
      payBasePayLabel: 'Grunnlønn',
      paySupplementPayLabel: 'Helligdagstillegg',
      payEffectiveHourlyLabel: 'Effektiv timelønn',
      currencyUnit: 'kr',
      perHourUnit: 'kr/time',
      payLawNoteMay: (yr) =>
        yr === 2027
          ? 'Lov om 1. og 17. mai § 3 gir rett til søndagstillegg (minst 50 %) ved arbeid. Merk for 2027: 17. mai faller på 2. pinsedag (annen helgedag), så timelønnede uten tariff bør sjekke avtalen for betalt fri.'
          : 'Lov om 1. og 17. mai § 3 gir lovfestet rett til samme tillegg som for søndager, og minst 50 % ekstra lønn dersom du må arbeide.',
      payLawNoteRegular:
        'Arbeidsmiljøloven har ingen generell lovfestet rett til helligdagstillegg på vanlige røde dager (påske, pinse, jul). Sjekk arbeidsavtalen eller tariffavtalen din for gjeldende prosentsats.',
      payStatutoryMinApplied:
        'For 1. og 17. mai krever loven minst 50 % tillegg — beregningen bruker derfor 50 %.',
    }
  }

  return {
    ariaRegionFallback: 'बिदा योजना र रातो दिनको तलब क्याल्कुलेटर',
    defaultTitle: (y) => `सन् ${y} को बिदा योजना र रातो दिनको तलब क्याल्कुलेटर`,
    defaultIntro: () =>
      'क्यालेन्डरमा काम गर्ने दिन छानेर लामो छुट्टीको हिसाब गर्नुहोस्, वा दोस्रो ट्याबमा गएर १ र १७ मे (न्यूनतम ५०%) तथा अन्य रातो दिनको अतिरिक्त भत्ता निकाल्नुहोस्।',
    defaultSourceNote:
      'आधार: सार्वजनिक बिदा ऐन (Lov om helligdager og helligdagsfred), १ र १७ मे ऐन तथा श्रम निरीक्षणालय (Arbeidstilsynet) को नियम।',
    tabPlanner: 'बिदा योजना',
    tabPay: 'रातो दिनको तलब/भत्ता',
    presetsHeading: 'तयारी छुट्टी योजना',
    clearSelectionBtn: 'छनोट हटाउनुहोस्',
    metricLeaveUsed: 'खर्च हुने वार्षिक बिदा',
    metricTotalStreak: 'लगातार कुल छुट्टी',
    metricRemaining: '२५ दिनमध्ये बाँकी बिदा',
    daysUnit: 'दिन',
    efficiencyText: (r) => `१ दिन बिदामा ${r} दिन छुट्टी`,
    streakRangeLabel: (range, d) => `सबैभन्दा लामो छुट्टी: ${range} (${d} दिन)`,
    emptySelectionHint:
      'क्यालेन्डरमा कुनै कामको दिन क्लिक गर्नुहोस् वा माथिको तयारी छुट्टी योजना छानेर लगातार छुट्टी हेर्नुहोस्।',
    legendRedDay: 'रातो दिन (Helligdag)',
    legendLeaveDay: 'छानिएको वार्षिक बिदा',
    legendWeekend: 'साप्ताहिक बिदा (शनि/आइत)',
    monthHolidaysHeading: (m) => `${m} महिनाका राता दिन`,
    noRedDaysInMonth: 'यस महिनामा नियमित आइतबारबाहेक अन्य राता दिन छैनन्।',
    collisionBadge: 'दुई राता दिन एकै मितिमा जुधेको',
    payDayTypeLabel: 'रातो दिनको प्रकार छान्नुहोस्',
    payDayMaySpecial: '१ मे वा १७ मे (विशेष ऐन)',
    payDayMaySpecialSub: 'काम गर्दा कानुनअनुसार कम्तीमा ५०% भत्ता अनिवार्य',
    payDayRegular: 'अन्य रातो दिन / आइतबार',
    payDayRegularSub: 'इस्टर, पेन्तेकोस्त, क्रिसमस — सम्झौता / tariffavtale अनुसार',
    payHourlyWageLabel: 'प्रतिघण्टा आधार तलब (क्रोनर)',
    payHoursWorkedLabel: 'काम गर्ने घण्टा',
    paySupplementLabel: 'अतिरिक्त भत्ता प्रतिशत (%)',
    payPreset50: '५०% (१ र १७ मे न्यूनतम)',
    payPreset100: '१००% (सामान्य tariffavtale)',
    payPreset133: '१३३.३३% (स्वास्थ्य/सार्वजनिक)',
    payPreset0: '०% (भत्ता नभएको सम्झौता)',
    payTotalGrossLabel: 'यस सिफ्टको अनुमानित कुल करपूर्व कमाइ',
    payBasePayLabel: 'नियमित आधार तलब',
    paySupplementPayLabel: 'रातो दिन अतिरिक्त भत्ता',
    payEffectiveHourlyLabel: 'प्रभावी प्रतिघण्टा दर',
    currencyUnit: 'क्रोनर',
    perHourUnit: 'क्रोनर/घण्टा',
    payLawNoteMay: (yr) =>
      yr === 2027
        ? '‘१ र १७ मे ऐन’ (दफा ३) अनुसार यी दिन काम गर्दा सम्झौताको आइतबार भत्ता वा कम्तीमा ५०% अतिरिक्त तलब अनिवार्य हुन्छ। सन् २०२७ मा १७ मे दोस्रो पेन्तेकोस्त (अर्को रातो दिन) सँगै परेकाले काम नगरी पाउने बिदाको तलबबारे आफ्नो सम्झौता वा tariffavtale जाँच्नुहोस्।'
        : '‘१ र १७ मे ऐन’ (दफा ३) अनुसार यी दिन काम गर्नुपरे कम्तीमा आइतबारको भत्ता बराबर वा सम्झौता नभए नियमित तलबमा कम्तीमा ५०% अतिरिक्त भत्ता पाउने कानुनी हक हुन्छ।',
    payLawNoteRegular:
      'इस्टर, क्रिस्ती हिम्मेल्फार्त्सदाग, पेन्तेकोस्त वा क्रिसमसजस्ता नियमित राता दिनमा अतिरिक्त भत्ता श्रम कानुनले अनिवार्य गरेको छैन। तपाईंको रोजगार सम्झौता वा सामूहिक सम्झौता (tariffavtale) मा तोकिएको प्रतिशत राख्नुहोस्।',
    payStatutoryMinApplied:
      '१ र १७ मेमा कानुनले कम्तीमा ५०% अतिरिक्त भत्ता अनिवार्य गरेकाले गणनामा ५०% लागू गरिएको छ।',
  }
}

export const createHolidayCalculatorIdSuffix = (
  input: HolidayCalculatorInput,
  index = 0,
): string => {
  const rawKey = typeof input._key === 'string' ? input._key.trim() : ''
  const cleaned = rawKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24)
  return cleaned || `holiday-calc-${index}`
}

export const normalizeHolidayCalculator = (
  input: unknown,
  language: HolidayCalculatorLanguage = 'ne',
  index = 0,
): NormalizedHolidayCalculator | undefined => {
  if (!input || typeof input !== 'object') return undefined
  const raw = input as HolidayCalculatorInput

  const rawYear = Number(raw.year)
  const year =
    Number.isInteger(rawYear) && rawYear >= 2024 && rawYear <= 2035 ? rawYear : 2027

  const defaultTab: HolidayCalculatorTab = raw.defaultTab === 'pay' ? 'pay' : 'planner'
  const rawBudget = Number(raw.defaultAnnualLeaveDays)
  const defaultAnnualLeaveDays =
    Number.isInteger(rawBudget) && rawBudget >= 5 && rawBudget <= 60 ? rawBudget : 25

  const rawWage = Number(raw.defaultHourlyWage)
  const defaultHourlyWage =
    Number.isFinite(rawWage) && rawWage >= 50 && rawWage <= 5000 ? Math.round(rawWage) : 230

  const redDays = getNorwegianRedDays(year)
  const weekdayRedDayCount = redDays.filter((d) => d.isWeekday).length
  const weekendRedDayCount = redDays.filter((d) => !d.isWeekday).length
  const presets = buildSmartPresets(year)
  const defaultFocusMonth = presets[0]?.month || 3

  const copy = getHolidayCalculatorCopy(language)
  const yearText = formatHolidayYear(year, language)
  const wdText = formatHolidayNumber(weekdayRedDayCount, language)

  const title =
    typeof raw.title === 'string' && raw.title.trim()
      ? raw.title.trim().slice(0, 160)
      : copy.defaultTitle(yearText)

  const intro =
    typeof raw.intro === 'string' && raw.intro.trim()
      ? raw.intro.trim().slice(0, 320)
      : copy.defaultIntro(yearText, wdText)

  const sourceNote =
    typeof raw.sourceNote === 'string' && raw.sourceNote.trim()
      ? raw.sourceNote.trim().slice(0, 320)
      : copy.defaultSourceNote

  return {
    idSuffix: createHolidayCalculatorIdSuffix(raw, index),
    year,
    defaultTab,
    defaultAnnualLeaveDays,
    defaultHourlyWage,
    title,
    intro,
    sourceNote,
    redDays,
    weekdayRedDayCount,
    weekendRedDayCount,
    presets,
    defaultFocusMonth,
  }
}
