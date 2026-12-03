import type {SupportedLanguage} from '../i18n/config'

export const GUIDE_AUDIENCE_ORDER = [
  'newly-arrived',
  'workers-job-seekers',
  'families-parents',
  'students-young-adults',
  'business-self-employed',
  'young-nepali-norwegians',
  'volunteers-organizations',
] as const

export type GuideAudienceKey = (typeof GUIDE_AUDIENCE_ORDER)[number]

const AUDIENCE_LABELS: Record<SupportedLanguage, Record<GuideAudienceKey, string>> = {
  ne: {
    'newly-arrived': 'नयाँ आगमन',
    'workers-job-seekers': 'कामदार र रोजगारी',
    'families-parents': 'परिवार र अभिभावक',
    'students-young-adults': 'विद्यार्थी र युवा',
    'business-self-employed': 'व्यवसाय र स्वरोजगार',
    'young-nepali-norwegians': 'युवा नेपाली–नर्वेजियन',
    'volunteers-organizations': 'स्वयंसेवक र संस्था',
  },
  nb: {
    'newly-arrived': 'Ny i Norge',
    'workers-job-seekers': 'Arbeidstakere',
    'families-parents': 'Familie og foreldre',
    'students-young-adults': 'Studenter og unge',
    'business-self-employed': 'Selvstendig næringsdrivende',
    'young-nepali-norwegians': 'Unge norsk-nepalere',
    'volunteers-organizations': 'Frivillige og foreninger',
  },
}

export interface AudienceFilterOption {
  key: GuideAudienceKey
  label: string
  count: number
}

export function getAvailableAudienceFilters(
  guides: ReadonlyArray<{intendedAudience?: string[] | null}>,
  language: SupportedLanguage,
): AudienceFilterOption[] {
  const counts = new Map<GuideAudienceKey, number>()
  const validKeys = new Set<string>(GUIDE_AUDIENCE_ORDER)

  for (const guide of guides) {
    const seen = new Set<string>()
    for (const raw of guide.intendedAudience ?? []) {
      if (validKeys.has(raw) && !seen.has(raw)) {
        seen.add(raw)
        const key = raw as GuideAudienceKey
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
    }
  }

  return GUIDE_AUDIENCE_ORDER.flatMap((key) => {
    const count = counts.get(key) ?? 0
    if (count === 0) return []
    return [{key, label: AUDIENCE_LABELS[language][key], count}]
  })
}
