import assert from 'node:assert/strict'
import test from 'node:test'
import {
  STORTINGET_2025_2029_PARTIES,
  calculateCoalitionTally,
  formatCoalitionNumber,
  normalizeCoalitionCalculator,
} from '../../src/lib/coalitionCalculator/normalize.ts'

test('Stortinget 2025–2029 preset totals 169 seats with 85 majority threshold', () => {
  const calc = normalizeCoalitionCalculator(
    {
      _key: 'budget2027',
      preset: 'stortinget-2025-2029',
      defaultSelectedCodes: ['Ap', 'Sp', 'SV', 'Rødt'],
    },
    'ne',
  )

  assert.ok(calc)
  assert.equal(calc.totalSeats, 169)
  assert.equal(calc.majorityThreshold, 85)
  assert.equal(calc.parties.length, STORTINGET_2025_2029_PARTIES.length)

  const defaultSelected = new Set(
    calc.parties.filter((p) => p.selectedByDefault).map((p) => p.code),
  )
  assert.deepEqual([...defaultSelected].sort(), ['Ap', 'Rødt', 'SV', 'Sp'])

  const initialTally = calculateCoalitionTally(
    calc.parties,
    defaultSelected,
    calc.totalSeats,
    calc.majorityThreshold,
  )
  assert.equal(initialTally.selectedSeats, 80)
  assert.equal(initialTally.hasMajority, false)
  assert.equal(initialTally.missingSeats, 5)
  assert.equal(initialTally.surplusSeats, 0)

  const withMdg = new Set([...defaultSelected, 'MDG'])
  const mdgTally = calculateCoalitionTally(
    calc.parties,
    withMdg,
    calc.totalSeats,
    calc.majorityThreshold,
  )
  assert.equal(mdgTally.selectedSeats, 88)
  assert.equal(mdgTally.hasMajority, true)
  assert.equal(mdgTally.missingSeats, 0)
  assert.equal(mdgTally.surplusSeats, 3)

  const bourgeois = new Set(['Frp', 'H', 'KrF', 'V'])
  const bourgeoisTally = calculateCoalitionTally(
    calc.parties,
    bourgeois,
    calc.totalSeats,
    calc.majorityThreshold,
  )
  assert.equal(bourgeoisTally.selectedSeats, 81)
  assert.equal(bourgeoisTally.hasMajority, false)
  assert.equal(bourgeoisTally.missingSeats, 4)
})

test('Custom parliament/council calculates default total and majority threshold', () => {
  const calc = normalizeCoalitionCalculator(
    {
      preset: 'custom',
      title: 'Oslo bystyre',
      parties: [
        {code: 'H', name: 'Høyre', seats: 20, color: 'blue', selectedByDefault: true},
        {code: 'V', name: 'Venstre', seats: 6, color: 'teal', selectedByDefault: true},
        {code: 'Ap', name: 'Arbeiderpartiet', seats: 11, color: 'red'},
        {code: 'MDG', name: 'MDG', seats: 6, color: 'emerald'},
        {code: 'SV', name: 'SV', seats: 6, color: 'magenta'},
        {code: 'Frp', name: 'Frp', seats: 4, color: 'indigo'},
        {code: 'Rødt', name: 'Rødt', seats: 4, color: 'crimson'},
        {code: 'KrF', name: 'KrF', seats: 1, color: 'gold'},
        {code: 'Sp', name: 'Sp', seats: 1, color: 'green'},
      ],
    },
    'nb',
  )

  assert.ok(calc)
  assert.equal(calc.totalSeats, 59)
  assert.equal(calc.majorityThreshold, 30)
  assert.equal(calc.parties[0].selectedByDefault, true)
  assert.equal(calc.parties[2].selectedByDefault, false)
})

test('Devanagari number formatting works for Nepali and preserves ASCII for Norwegian', () => {
  assert.equal(formatCoalitionNumber(169, 'ne'), '१६९')
  assert.equal(formatCoalitionNumber(85, 'ne'), '८५')
  assert.equal(formatCoalitionNumber(0, 'ne'), '०')
  assert.equal(formatCoalitionNumber(169, 'nb'), '169')
})
