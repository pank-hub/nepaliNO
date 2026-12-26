import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildSmartPresets,
  calculateHolidayPay,
  calculateLeaveStreaks,
  computeEasterSunday,
  formatHolidayYear,
  formatIsoDateRange,
  getNorwegianRedDays,
  normalizeHolidayCalculator,
} from '../../src/lib/holidayCalculator/normalize.ts'

test('computes accurate 2027 Norwegian red days and 17. mai + 2. pinsedag collision', () => {
  assert.equal(computeEasterSunday(2027), '2027-03-28')

  const redDays2027 = getNorwegianRedDays(2027)
  // 12 named holidays merge into 11 unique dates because 17 May == 2. pinsedag
  assert.equal(redDays2027.length, 11)
  assert.equal(redDays2027.filter((d) => d.isWeekday).length, 6)
  assert.equal(redDays2027.filter((d) => !d.isWeekday).length, 5)

  const may17 = redDays2027.find((d) => d.date === '2027-05-17')
  assert.ok(may17)
  assert.equal(may17.isCollision, true)
  assert.equal(may17.isWeekday, true)
  assert.equal(may17.isSpecialMayLaw, true)
})

test('matches 5-year weekday red-day counts (2025-2029)', () => {
  const counts = Object.fromEntries(
    [2025, 2026, 2027, 2028, 2029].map((yr) => [
      yr,
      getNorwegianRedDays(yr).filter((d) => d.isWeekday).length,
    ]),
  )
  assert.deepEqual(counts, {2025: 9, 2026: 8, 2027: 6, 2028: 9, 2029: 10})
})

test('calculates continuous 2027 leave streaks accurately', () => {
  const redDates = new Set(getNorwegianRedDays(2027).map((d) => d.date))
  const presets = buildSmartPresets(2027)

  // Easter long: Mon 22 - Wed 24 Mar (3 days) -> Sat 20 - Mon 29 Mar (10 days)
  const easterLong = presets.find((p) => p.id === 'easter-long')
  assert.ok(easterLong)
  const resLong = calculateLeaveStreaks(2027, redDates, new Set(easterLong.leaveDates), 25)
  assert.equal(resLong.leaveDaysUsed, 3)
  assert.equal(resLong.longestStreakDays, 10)
  assert.equal(resLong.longestStreakStart, '2027-03-20')
  assert.equal(resLong.longestStreakEnd, '2027-03-29')
  assert.equal(resLong.remainingLeaveDays, 22)

  // Ascension bridge: Fri 7 May (1 day) -> Thu 6 - Sun 9 May (4 days)
  const asc = presets.find((p) => p.id === 'ascension-bridge')
  assert.ok(asc)
  const resAsc = calculateLeaveStreaks(2027, redDates, new Set(asc.leaveDates), 25)
  assert.equal(resAsc.leaveDaysUsed, 1)
  assert.equal(resAsc.longestStreakDays, 4)

  // Romjul 2027: Mon 27 - Fri 31 Dec (5 days) -> Sat 25 Dec 2027 - Sun 2 Jan 2028 (9 days)
  const romjul = presets.find((p) => p.id === 'romjul')
  assert.ok(romjul)
  assert.equal(romjul.labelNe, 'क्रिसमस–नयाँ वर्ष (रोम्युल): ५ बिदा → ९ दिन छुट्टी')
  const resRomjul = calculateLeaveStreaks(2027, redDates, new Set(romjul.leaveDates), 25)
  assert.equal(resRomjul.leaveDaysUsed, 5)
  assert.equal(resRomjul.longestStreakDays, 9)
  assert.equal(resRomjul.longestStreakStart, '2027-12-25')
  assert.equal(resRomjul.longestStreakEnd, '2028-01-02')

  assert.equal(formatHolidayYear(2027, 'ne'), '२०२७')
  assert.equal(formatHolidayYear(2027, 'nb'), '2027')
  assert.equal(formatIsoDateRange('2027-03-20', '2027-03-29', 'ne'), '२०–२९ मार्च')
  assert.equal(formatIsoDateRange('2027-12-25', '2028-01-02', 'ne'), '२५ डिसेम्बर – २ जनवरी')
})

test('calculates helligdag pay and enforces 50% statutory floor on 1/17 May', () => {
  // Statutory minimum floor kicks in if user enters <50% for 1/17 May
  const mayLow = calculateHolidayPay(240, 7.5, 20, 'may-special')
  assert.equal(mayLow.wasRaisedToStatutoryMin, true)
  assert.equal(mayLow.appliedSupplementPercent, 50)
  assert.equal(mayLow.basePay, 1800)
  assert.equal(mayLow.supplementPay, 900)
  assert.equal(mayLow.totalPay, 2700)
  assert.equal(mayLow.effectiveHourlyRate, 360)

  // Regular holiday allows 0% or 133.33% tariffavtale rates
  const regZero = calculateHolidayPay(240, 7.5, 0, 'regular-holiday')
  assert.equal(regZero.wasRaisedToStatutoryMin, false)
  assert.equal(regZero.totalPay, 1800)

  const reg100 = calculateHolidayPay(250, 8, 100, 'regular-holiday')
  assert.equal(reg100.basePay, 2000)
  assert.equal(reg100.supplementPay, 2000)
  assert.equal(reg100.totalPay, 4000)
})

test('normalizes holidayCalculator input safely in ne and nb', () => {
  const ne = normalizeHolidayCalculator({_key: 'hc1', year: 2027}, 'ne', 0)
  assert.ok(ne)
  assert.equal(ne.year, 2027)
  assert.equal(ne.weekdayRedDayCount, 6)
  assert.equal(ne.defaultFocusMonth, 3)

  const nb = normalizeHolidayCalculator({_key: 'hc2', year: 2029, defaultTab: 'pay'}, 'nb', 1)
  assert.ok(nb)
  assert.equal(nb.year, 2029)
  assert.equal(nb.weekdayRedDayCount, 10)
  assert.equal(nb.defaultTab, 'pay')
})
