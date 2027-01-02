export type EditorialBlockLanguage = 'ne' | 'nb'

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९']

export const formatBlockNumber = (
  value: number,
  language: EditorialBlockLanguage | string,
): string => {
  const safe = Math.max(0, Math.round(Number.isFinite(value) ? value : 0))
  const text = String(safe)
  if (language !== 'ne') return text
  return text.replace(/\d/g, (digit) => DEVANAGARI_DIGITS[Number(digit)] ?? digit)
}

const cleanText = (value: unknown, maxLen = 500): string => {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLen)
}

const cleanSafeUrl = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    return undefined
  }
  return undefined
}

const safeIdSuffix = (key: unknown, fallbackIndex: number): string => {
  if (typeof key === 'string' && key.trim()) {
    const cleaned = key.trim().replace(/[^a-zA-Z0-9_-]/g, '')
    if (cleaned) return cleaned
  }
  return String(fallbackIndex)
}

/* -------------------------------------------------------------------------- */
/* 1. Pictogram Stat                                                          */
/* -------------------------------------------------------------------------- */

export type PictogramColorToken =
  | 'crimson'
  | 'amber'
  | 'blue'
  | 'teal'
  | 'navy'
  | 'slate'

export type PictogramIconType = 'person' | 'eye' | 'home' | 'car' | 'shield'
export type PictogramOverlayBadge = 'none' | 'no-glasses' | 'alert'

export const PICTOGRAM_COLOR_HEX: Record<PictogramColorToken, string> = {
  crimson: '#c62a1f',
  amber: '#d97706',
  blue: '#1d4f91',
  teal: '#0f766e',
  navy: '#172534',
  slate: '#64748b',
}

export const ALLOWED_PICTOGRAM_COLORS = Object.keys(
  PICTOGRAM_COLOR_HEX,
) as PictogramColorToken[]

export interface PictogramGroupInput {
  _key?: string
  label?: string
  count?: number
  color?: PictogramColorToken | string
  unitTags?: string[]
}

export interface PictogramCalloutInput {
  _key?: string
  value?: string
  label?: string
}

export interface PictogramStatInput {
  _key?: string
  kicker?: string
  title?: string
  subtitle?: string
  unitCaption?: string
  iconType?: PictogramIconType | string
  overlayBadge?: PictogramOverlayBadge | string
  groups?: PictogramGroupInput[]
  highlightValue?: string
  highlightTitle?: string
  highlightNote?: string
  callouts?: PictogramCalloutInput[]
  source?: string
}

export interface NormalizedPictogramGroup {
  label: string
  count: number
  color: PictogramColorToken
  colorHex: string
}

export interface NormalizedPictogramUnit {
  colorHex: string
  tag?: string
}

export interface NormalizedPictogramStat {
  idSuffix: string
  kicker?: string
  title: string
  subtitle?: string
  unitCaption?: string
  iconType: PictogramIconType
  overlayBadge: PictogramOverlayBadge
  groups: NormalizedPictogramGroup[]
  units: NormalizedPictogramUnit[]
  highlightValue: string
  highlightTitle: string
  highlightNote?: string
  callouts: Array<{value: string; label: string}>
  source?: string
}

const resolvePictogramColor = (value: unknown): PictogramColorToken => {
  if (typeof value === 'string') {
    const token = value.trim().toLowerCase() as PictogramColorToken
    if (token in PICTOGRAM_COLOR_HEX) return token
  }
  return 'crimson'
}

const resolvePictogramIcon = (value: unknown): PictogramIconType => {
  if (
    value === 'person' ||
    value === 'eye' ||
    value === 'home' ||
    value === 'car' ||
    value === 'shield'
  ) {
    return value
  }
  return 'person'
}

const resolvePictogramOverlay = (value: unknown): PictogramOverlayBadge => {
  if (value === 'no-glasses' || value === 'alert' || value === 'none') {
    return value
  }
  return 'none'
}

export const normalizePictogramStat = (
  input: PictogramStatInput | null | undefined,
  index = 0,
): NormalizedPictogramStat | undefined => {
  if (!input || typeof input !== 'object') return undefined
  const title = cleanText(input.title, 160)
  const highlightValue = cleanText(input.highlightValue, 32)
  const highlightTitle = cleanText(input.highlightTitle, 120)
  if (!title || !highlightValue || !highlightTitle) return undefined

  const rawGroups = Array.isArray(input.groups) ? input.groups : []
  const groups: NormalizedPictogramGroup[] = []
  const units: NormalizedPictogramUnit[] = []
  let remaining = 30

  for (const g of rawGroups) {
    if (!g || typeof g !== 'object' || remaining <= 0) continue
    const label = cleanText(g.label, 60)
    const rawCount = Math.floor(Number(g.count ?? 0))
    if (!label || !Number.isFinite(rawCount) || rawCount <= 0) continue
    const count = Math.min(rawCount, remaining)
    const color = resolvePictogramColor(g.color)
    const colorHex = PICTOGRAM_COLOR_HEX[color]
    const unitTags = Array.isArray(g.unitTags) ? g.unitTags : []
    groups.push({label, count, color, colorHex})
    for (let i = 0; i < count; i++) {
      const tag = cleanText(unitTags[i], 40)
      units.push({colorHex, ...(tag ? {tag} : {})})
    }
    remaining -= count
  }

  if (groups.length === 0 || units.length === 0) return undefined

  const callouts = (Array.isArray(input.callouts) ? input.callouts : [])
    .slice(0, 2)
    .map((co) => ({
      value: cleanText(co?.value, 32),
      label: cleanText(co?.label, 120),
    }))
    .filter((co) => co.value && co.label)

  return {
    idSuffix: safeIdSuffix(input._key, index),
    kicker: cleanText(input.kicker, 70) || undefined,
    title,
    subtitle: cleanText(input.subtitle, 240) || undefined,
    unitCaption: cleanText(input.unitCaption, 120) || undefined,
    iconType: resolvePictogramIcon(input.iconType),
    overlayBadge: resolvePictogramOverlay(input.overlayBadge),
    groups,
    units,
    highlightValue,
    highlightTitle,
    highlightNote: cleanText(input.highlightNote, 260) || undefined,
    callouts,
    source: cleanText(input.source, 220) || undefined,
  }
}

/* -------------------------------------------------------------------------- */
/* 2. Timeline & Do/Don't Comparison                                          */
/* -------------------------------------------------------------------------- */

export type TimelineTone = 'neutral' | 'allowed' | 'peak' | 'cutoff'
export type ComparisonIcon =
  | 'default'
  | 'battery'
  | 'sparkler'
  | 'goggles'
  | 'tennstav'
  | 'rocket'
  | 'cracker'
  | 'border'
  | 'relight'
  | 'calendar'
  | 'money'
  | 'doc'

export interface TimelineNodeInput {
  _key?: string
  time?: string
  title?: string
  desc?: string
  tone?: TimelineTone | string
}

export interface ComparisonSpecItemInput {
  _key?: string
  title?: string
  detail?: string
  icon?: ComparisonIcon | string
}

export interface TimelineComparisonInput {
  _key?: string
  kicker?: string
  title?: string
  subtitle?: string
  timelineTitle?: string
  timelineBadge?: string
  timelineNodes?: TimelineNodeInput[]
  allowedTitle?: string
  allowedItems?: ComparisonSpecItemInput[]
  bannedTitle?: string
  bannedItems?: ComparisonSpecItemInput[]
  source?: string
}

export interface NormalizedTimelineNode {
  time: string
  title: string
  desc?: string
  tone: TimelineTone
}

export interface NormalizedComparisonItem {
  title: string
  detail: string
  icon: ComparisonIcon
}

export interface NormalizedTimelineComparison {
  idSuffix: string
  kicker?: string
  title: string
  subtitle?: string
  timelineTitle?: string
  timelineBadge?: string
  timelineNodes: NormalizedTimelineNode[]
  allowedTitle: string
  allowedItems: NormalizedComparisonItem[]
  bannedTitle: string
  bannedItems: NormalizedComparisonItem[]
  source?: string
}

const resolveTimelineTone = (value: unknown): TimelineTone => {
  if (
    value === 'allowed' ||
    value === 'peak' ||
    value === 'cutoff' ||
    value === 'neutral'
  ) {
    return value
  }
  return 'neutral'
}

const VALID_COMPARISON_ICONS = new Set<string>([
  'default',
  'battery',
  'sparkler',
  'goggles',
  'tennstav',
  'rocket',
  'cracker',
  'border',
  'relight',
  'calendar',
  'money',
  'doc',
])

const resolveComparisonIcon = (value: unknown): ComparisonIcon => {
  if (typeof value === 'string' && VALID_COMPARISON_ICONS.has(value)) {
    return value as ComparisonIcon
  }
  return 'default'
}

export const normalizeTimelineComparison = (
  input: TimelineComparisonInput | null | undefined,
  language: EditorialBlockLanguage | string = 'ne',
  index = 0,
): NormalizedTimelineComparison | undefined => {
  if (!input || typeof input !== 'object') return undefined
  const title = cleanText(input.title, 160)
  if (!title) return undefined

  const timelineNodes: NormalizedTimelineNode[] = (
    Array.isArray(input.timelineNodes) ? input.timelineNodes : []
  )
    .slice(0, 8)
    .map((node) => ({
      time: cleanText(node?.time, 40),
      title: cleanText(node?.title, 60),
      desc: cleanText(node?.desc, 120) || undefined,
      tone: resolveTimelineTone(node?.tone),
    }))
    .filter((node) => node.time && node.title)

  const mapItems = (raw: unknown): NormalizedComparisonItem[] =>
    (Array.isArray(raw) ? raw : [])
      .slice(0, 8)
      .map((item) => ({
        title: cleanText((item as ComparisonSpecItemInput)?.title, 100),
        detail: cleanText((item as ComparisonSpecItemInput)?.detail, 220),
        icon: resolveComparisonIcon((item as ComparisonSpecItemInput)?.icon),
      }))
      .filter((item) => item.title && item.detail)

  const allowedItems = mapItems(input.allowedItems)
  const bannedItems = mapItems(input.bannedItems)

  if (!timelineNodes.length && !allowedItems.length && !bannedItems.length) {
    return undefined
  }

  const isNb = language === 'nb'

  return {
    idSuffix: safeIdSuffix(input._key, index),
    kicker: cleanText(input.kicker, 70) || undefined,
    title,
    subtitle: cleanText(input.subtitle, 240) || undefined,
    timelineTitle: cleanText(input.timelineTitle, 90) || undefined,
    timelineBadge: cleanText(input.timelineBadge, 90) || undefined,
    timelineNodes,
    allowedTitle:
      cleanText(input.allowedTitle, 90) ||
      (isNb ? 'Tillatt og anbefalt' : 'कानुनी र सिफारिस गरिएका'),
    allowedItems,
    bannedTitle:
      cleanText(input.bannedTitle, 90) ||
      (isNb ? 'Forbudt eller frarådet' : 'पूर्ण प्रतिबन्धित वा नगर्नुपर्ने'),
    bannedItems,
    source: cleanText(input.source, 220) || undefined,
  }
}

/* -------------------------------------------------------------------------- */
/* 3. Interactive City / Region Rule Explorer                                 */
/* -------------------------------------------------------------------------- */

export type CityRuleStatusTone = 'green' | 'red' | 'amber' | 'blue'

export interface CityRuleExplorerItemInput {
  _key?: string
  city?: string
  statusTone?: CityRuleStatusTone | string
  statusBadge?: string
  primaryLabel?: string
  primaryText?: string
  secondaryLabel?: string
  secondaryText?: string
  tip?: string
  officialUrl?: string
  officialLinkLabel?: string
}

export interface CityRuleExplorerInput {
  _key?: string
  title?: string
  subtitle?: string
  cities?: CityRuleExplorerItemInput[]
  sourceNote?: string
}

export interface NormalizedCityRuleItem {
  city: string
  statusTone: CityRuleStatusTone
  statusBadge: string
  primaryLabel: string
  primaryText: string
  secondaryLabel: string
  secondaryText: string
  tip?: string
  officialUrl?: string
  officialLinkLabel: string
}

export interface NormalizedCityRuleExplorer {
  idSuffix: string
  title: string
  subtitle?: string
  cities: NormalizedCityRuleItem[]
  sourceNote?: string
}

const resolveCityTone = (value: unknown): CityRuleStatusTone => {
  if (
    value === 'green' ||
    value === 'red' ||
    value === 'amber' ||
    value === 'blue'
  ) {
    return value
  }
  return 'blue'
}

export const normalizeCityRuleExplorer = (
  input: CityRuleExplorerInput | null | undefined,
  language: EditorialBlockLanguage | string = 'ne',
  index = 0,
): NormalizedCityRuleExplorer | undefined => {
  if (!input || typeof input !== 'object') return undefined
  const title = cleanText(input.title, 140)
  if (!title) return undefined

  const isNb = language === 'nb'
  const rawCities = Array.isArray(input.cities) ? input.cities : []
  const cities: NormalizedCityRuleItem[] = rawCities
    .slice(0, 12)
    .map((item) => ({
      city: cleanText(item?.city, 48),
      statusTone: resolveCityTone(item?.statusTone),
      statusBadge: cleanText(item?.statusBadge, 80),
      primaryLabel:
        cleanText(item?.primaryLabel, 50) ||
        (isNb ? 'Lokale regler' : 'निषेधित क्षेत्र'),
      primaryText: cleanText(item?.primaryText, 360),
      secondaryLabel:
        cleanText(item?.secondaryLabel, 50) ||
        (isNb ? 'Felles opplegg' : 'सामूहिक कार्यक्रम / विकल्प'),
      secondaryText: cleanText(item?.secondaryText, 360),
      tip: cleanText(item?.tip, 200) || undefined,
      officialUrl: cleanSafeUrl(item?.officialUrl),
      officialLinkLabel:
        cleanText(item?.officialLinkLabel, 80) ||
        (isNb ? 'Se offisiell oversikt' : 'आधिकारिक नक्सा / सूचना हेर्नुहोस्'),
    }))
    .filter(
      (c) => c.city && c.statusBadge && c.primaryText && c.secondaryText,
    )

  if (cities.length < 2) return undefined

  return {
    idSuffix: safeIdSuffix(input._key, index),
    title,
    subtitle: cleanText(input.subtitle, 220) || undefined,
    cities,
    sourceNote: cleanText(input.sourceNote, 260) || undefined,
  }
}

/* -------------------------------------------------------------------------- */
/* 4. Interactive Myth / Scenario Flip Cards                                  */
/* -------------------------------------------------------------------------- */

export type MythVerdictTone = 'yes' | 'no' | 'depends'

export interface MythFlipCardItemInput {
  _key?: string
  question?: string
  verdictTone?: MythVerdictTone | string
  verdictLabel?: string
  explanation?: string
}

export interface MythFlipCardsInput {
  _key?: string
  title?: string
  subtitle?: string
  cards?: MythFlipCardItemInput[]
}

export interface NormalizedMythCard {
  question: string
  verdictTone: MythVerdictTone
  verdictLabel: string
  explanation: string
}

export interface NormalizedMythFlipCards {
  idSuffix: string
  title: string
  subtitle: string
  cards: NormalizedMythCard[]
}

const resolveVerdictTone = (value: unknown): MythVerdictTone => {
  if (value === 'yes' || value === 'no' || value === 'depends') return value
  return 'no'
}

export const normalizeMythFlipCards = (
  input: MythFlipCardsInput | null | undefined,
  language: EditorialBlockLanguage | string = 'ne',
  index = 0,
): NormalizedMythFlipCards | undefined => {
  if (!input || typeof input !== 'object') return undefined
  const title = cleanText(input.title, 140)
  if (!title) return undefined

  const isNb = language === 'nb'
  const cards: NormalizedMythCard[] = (
    Array.isArray(input.cards) ? input.cards : []
  )
    .slice(0, 8)
    .map((card) => ({
      question: cleanText(card?.question, 180),
      verdictTone: resolveVerdictTone(card?.verdictTone),
      verdictLabel: cleanText(card?.verdictLabel, 50),
      explanation: cleanText(card?.explanation, 360),
    }))
    .filter((card) => card.question && card.verdictLabel && card.explanation)

  if (cards.length < 2) return undefined

  return {
    idSuffix: safeIdSuffix(input._key, index),
    title,
    subtitle:
      cleanText(input.subtitle, 200) ||
      (isNb ? 'Trykk på et kort for å se svaret' : 'सही नियम हेर्न प्रत्येक कार्डमा थिच्नुहोस्'),
    cards,
  }
}

/* -------------------------------------------------------------------------- */
/* 5. Interactive Action Checklist                                            */
/* -------------------------------------------------------------------------- */

export interface InteractiveChecklistItemInput {
  _key?: string
  label?: string
  detail?: string
}

export interface InteractiveChecklistInput {
  _key?: string
  title?: string
  subtitle?: string
  items?: InteractiveChecklistItemInput[]
  completeMessage?: string
  footerStrip?: string
}

export interface NormalizedChecklistItem {
  label: string
  detail?: string
}

export interface NormalizedInteractiveChecklist {
  idSuffix: string
  title: string
  subtitle?: string
  items: NormalizedChecklistItem[]
  completeMessage: string
  footerStrip?: string
}

export const normalizeInteractiveChecklist = (
  input: InteractiveChecklistInput | null | undefined,
  language: EditorialBlockLanguage | string = 'ne',
  index = 0,
): NormalizedInteractiveChecklist | undefined => {
  if (!input || typeof input !== 'object') return undefined
  const title = cleanText(input.title, 140)
  if (!title) return undefined

  const isNb = language === 'nb'
  const items: NormalizedChecklistItem[] = (
    Array.isArray(input.items) ? input.items : []
  )
    .slice(0, 12)
    .map((item) => ({
      label: cleanText(item?.label, 160),
      detail: cleanText(item?.detail, 220) || undefined,
    }))
    .filter((item) => Boolean(item.label))

  if (items.length < 3) return undefined

  return {
    idSuffix: safeIdSuffix(input._key, index),
    title,
    subtitle: cleanText(input.subtitle, 220) || undefined,
    items,
    completeMessage:
      cleanText(input.completeMessage, 180) ||
      (isNb
        ? 'Alle punktene er avkrysset – du er klar!'
        : 'सबै तयारी पूरा भयो — सुरक्षित रहनुहोस्!'),
    footerStrip: cleanText(input.footerStrip, 240) || undefined,
  }
}

/* -------------------------------------------------------------------------- */
/* Localized UI Micro-Copy                                                    */
/* -------------------------------------------------------------------------- */

export const getEditorialBlockCopy = (
  language: EditorialBlockLanguage | string,
) => {
  if (language === 'nb') {
    return {
      sourcePrefix: 'Kilde:',
      cityEyebrow: 'Lokale regler',
      cityTabsAria: 'Velg by eller kommune',
      tipLabel: 'Tips:',
      mythEyebrow: 'Spørsmål og svar',
      mythOpenLabel: 'Svar',
      mythCloseLabel: 'Lukk',
      mythHint: 'Trykk for å se svaret →',
      checklistEyebrow: 'Interaktiv sjekkliste',
    }
  }
  return {
    sourcePrefix: 'स्रोत:',
    cityEyebrow: 'सहरअनुसार व्यवस्था',
    cityTabsAria: 'सहर छान्नुहोस्',
    tipLabel: 'सुझाव:',
    mythEyebrow: 'भ्रम र यथार्थ',
    mythOpenLabel: 'उत्तर',
    mythCloseLabel: 'बन्द',
    mythHint: 'सही नियम हेर्न थिच्नुहोस् →',
    checklistEyebrow: 'अन्तरक्रियात्मक चेकलिस्ट',
  }
}
