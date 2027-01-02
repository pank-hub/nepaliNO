import assert from 'node:assert/strict'
import test from 'node:test'
import {
  formatBlockNumber,
  normalizeCityRuleExplorer,
  normalizeInteractiveChecklist,
  normalizeMythFlipCards,
  normalizePictogramStat,
  normalizeTimelineComparison,
} from '../../src/lib/editorialBlocks/normalize.ts'

test('normalizePictogramStat expands groups, caps units at 30, and preserves tags', () => {
  const result = normalizePictogramStat({
    _key: 'fw-picto',
    title: 'आँखामा चोट लागेका १० मध्ये कसैले पनि चस्मा लगाएका थिएनन्',
    iconType: 'eye',
    overlayBadge: 'no-glasses',
    groups: [
      {label: 'गम्भीर चोट', count: 2, color: 'crimson', unitTags: ['गम्भीर']},
      {label: 'मध्यम चोट', count: 8, color: 'amber', unitTags: ['दर्शक महिला']},
    ],
    highlightValue: '० / १०',
    highlightTitle: 'सुरक्षात्मक चस्मा लगाउनेको संख्या शून्य',
    callouts: [{value: '५४%', label: 'असुरक्षित अनुभव'}],
  })

  assert.ok(result)
  assert.equal(result.units.length, 10)
  assert.equal(result.units[0].tag, 'गम्भीर')
  assert.equal(result.units[2].tag, 'दर्शक महिला')
  assert.equal(result.iconType, 'eye')
  assert.equal(result.overlayBadge, 'no-glasses')
  assert.equal(result.callouts.length, 1)
})

test('normalizeTimelineComparison supports timeline-only, comparison-only, and combined modes', () => {
  const combined = normalizeTimelineComparison(
    {
      title: 'समयरेखा र नियम',
      timelineNodes: [
        {time: '१८:००', title: 'सुरु', tone: 'allowed'},
        {time: '०२:००', title: 'बन्द', tone: 'cutoff'},
      ],
      allowedItems: [{title: 'ब्याट्री', detail: '१८ वर्ष+', icon: 'battery'}],
      bannedItems: [{title: 'रकेट', detail: 'प्रतिबन्धित', icon: 'rocket'}],
    },
    'ne',
  )
  assert.ok(combined)
  assert.equal(combined.timelineNodes.length, 2)
  assert.equal(combined.allowedItems.length, 1)
  assert.equal(combined.bannedItems.length, 1)

  const empty = normalizeTimelineComparison({title: 'खाली'}, 'ne')
  assert.equal(empty, undefined)
})

test('normalizeCityRuleExplorer rejects unsafe URLs and enforces minimum 2 valid cities', () => {
  const result = normalizeCityRuleExplorer(
    {
      title: 'तपाईंको सहरमा के नियम छ?',
      cities: [
        {
          city: 'ओस्लो',
          statusTone: 'red',
          statusBadge: 'आतिसबाजी छैन',
          primaryText: 'रिङ २ भित्र निषेध',
          secondaryText: 'सामूहिक कार्यक्रम हुँदैन',
          officialUrl: 'https://www.oslo.kommune.no/',
        },
        {
          city: 'बेर्गेन',
          statusTone: 'green',
          statusBadge: 'भोगेन शो',
          primaryText: '१२ क्षेत्रमा निषेध',
          secondaryText: 'मध्यरात २४:००',
          officialUrl: 'javascript:alert(1)',
        },
      ],
    },
    'ne',
  )

  assert.ok(result)
  assert.equal(result.cities.length, 2)
  assert.equal(result.cities[0].officialUrl, 'https://www.oslo.kommune.no/')
  assert.equal(result.cities[1].officialUrl, undefined)
})

test('normalizeMythFlipCards and normalizeInteractiveChecklist enforce minimums and format digits', () => {
  const myths = normalizeMythFlipCards(
    {
      title: 'मिल्छ कि मिल्दैन?',
      cards: [
        {question: 'प्रश्न १', verdictTone: 'no', verdictLabel: 'पाइँदैन', explanation: 'कारण १'},
        {question: 'प्रश्न २', verdictTone: 'yes', verdictLabel: 'मिल्छ', explanation: 'कारण २'},
      ],
    },
    'ne',
  )
  assert.ok(myths)
  assert.equal(myths.cards.length, 2)

  const checklist = normalizeInteractiveChecklist(
    {
      title: 'सुरक्षा चेकलिस्ट',
      items: [{label: 'चस्मा'}, {label: 'समय'}, {label: 'तेनस्ताभ'}],
    },
    'ne',
  )
  assert.ok(checklist)
  assert.equal(checklist.items.length, 3)

  assert.equal(formatBlockNumber(5, 'ne'), '५')
  assert.equal(formatBlockNumber(5, 'nb'), '5')
})
