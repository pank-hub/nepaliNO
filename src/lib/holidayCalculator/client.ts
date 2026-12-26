import {
  MONTH_NAMES,
  WEEKDAY_SHORT,
  buildSmartPresets,
  calculateHolidayPay,
  calculateLeaveStreaks,
  formatHolidayNumber,
  formatHolidayYear,
  formatIsoDateRange,
  formatShortIsoDate,
  getHolidayCalculatorCopy,
  getIsoWeekday,
  getNorwegianRedDays,
  toIsoDate,
  type HolidayCalculatorLanguage,
  type NorwegianRedDay,
} from './normalize.ts'

export const enhanceHolidayCalculator = (rootEl: HTMLElement): void => {
  if (rootEl.dataset.holidayEnhanced === 'true') return
  rootEl.dataset.holidayEnhanced = 'true'

  const language: HolidayCalculatorLanguage =
    rootEl.dataset.language === 'nb' ? 'nb' : 'ne'
  const year = Number(rootEl.dataset.year || '2027')
  const annualBudget = Number(rootEl.dataset.annualLeaveBudget || '25')
  const copy = getHolidayCalculatorCopy(language)

  const redDays = getNorwegianRedDays(year)
  const redDayMap = new Map<string, NorwegianRedDay>(redDays.map((d) => [d.date, d]))
  const redDayDateSet = new Set<string>(redDays.map((d) => d.date))
  const presets = buildSmartPresets(year)

  // State
  let activeMonth = Number(rootEl.dataset.defaultFocusMonth || String(presets[0]?.month || 3))
  const selectedLeave = new Set<string>(presets[0]?.leaveDates ?? [])
  let activePresetId: string | null = presets[0]?.id ?? null

  // Tab elements
  const tabBtns = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('[data-hc-tab]'))
  const tabPanels = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-hc-panel]'))

  const setActiveTab = (tabName: string): void => {
    tabBtns.forEach((btn) => {
      const isSelected = btn.dataset.hcTab === tabName
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false')
      btn.dataset.active = isSelected ? 'true' : 'false'
    })
    tabPanels.forEach((panel) => {
      const isVisible = panel.dataset.hcPanel === tabName
      panel.hidden = !isVisible
    })
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.hcTab) setActiveTab(btn.dataset.hcTab)
    })
  })

  // Planner elements
  const presetBtns = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('[data-hc-preset]'))
  const clearBtn = rootEl.querySelector<HTMLButtonElement>('[data-hc-clear]')
  const monthBtns = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('[data-hc-month]'))
  const calendarGridEl = rootEl.querySelector<HTMLElement>('[data-hc-calendar-grid]')
  const calendarMonthLabelEl = rootEl.querySelector<HTMLElement>('[data-hc-month-label]')
  const monthHolidayListEl = rootEl.querySelector<HTMLElement>('[data-hc-month-holidays]')

  const metricUsedEl = rootEl.querySelector<HTMLElement>('[data-hc-used]')
  const metricStreakEl = rootEl.querySelector<HTMLElement>('[data-hc-streak]')
  const metricRemainEl = rootEl.querySelector<HTMLElement>('[data-hc-remaining]')
  const streakBannerEl = rootEl.querySelector<HTMLElement>('[data-hc-streak-banner]')

  const renderPlannerMetrics = (): void => {
    const summary = calculateLeaveStreaks(year, redDayDateSet, selectedLeave, annualBudget)
    if (metricUsedEl) {
      metricUsedEl.textContent = formatHolidayNumber(summary.leaveDaysUsed, language)
    }
    if (metricStreakEl) {
      metricStreakEl.textContent = formatHolidayNumber(summary.totalDaysOffInRanges, language)
    }
    if (metricRemainEl) {
      metricRemainEl.textContent = formatHolidayNumber(summary.remainingLeaveDays, language)
    }

    if (streakBannerEl) {
      if (summary.leaveDaysUsed > 0 && summary.longestStreakStart && summary.longestStreakEnd) {
        const rangeText = formatIsoDateRange(
          summary.longestStreakStart,
          summary.longestStreakEnd,
          language,
        )
        const daysText = formatHolidayNumber(summary.longestStreakDays, language)
        const ratioText = formatHolidayNumber(summary.efficiencyRatio, language, 1)
        streakBannerEl.textContent = `${copy.streakRangeLabel(rangeText, daysText)} · ${copy.efficiencyText(ratioText)}`
        streakBannerEl.dataset.hasSelection = 'true'
      } else {
        streakBannerEl.textContent = copy.emptySelectionHint
        streakBannerEl.dataset.hasSelection = 'false'
      }
    }

    presetBtns.forEach((btn) => {
      btn.dataset.active = btn.dataset.hcPreset === activePresetId ? 'true' : 'false'
    })
  }

  const renderCalendar = (): void => {
    monthBtns.forEach((btn) => {
      const m = Number(btn.dataset.hcMonth || '1')
      btn.dataset.active = m === activeMonth ? 'true' : 'false'
      btn.setAttribute('aria-pressed', m === activeMonth ? 'true' : 'false')
    })

    const monthName = MONTH_NAMES[language][activeMonth - 1] || ''
    if (calendarMonthLabelEl) {
      calendarMonthLabelEl.textContent = `${monthName} ${formatHolidayYear(year, language)}`
    }

    if (calendarGridEl) {
      calendarGridEl.innerHTML = ''
      // Weekday header row
      for (const wdLabel of WEEKDAY_SHORT[language]) {
        const hdr = document.createElement('span')
        hdr.className = 'hc-cal__dow'
        hdr.textContent = wdLabel
        calendarGridEl.appendChild(hdr)
      }

      const firstIso = toIsoDate(year, activeMonth, 1)
      const startOffset = getIsoWeekday(firstIso) // 0=Mon..6=Sun
      const daysInMonth = new Date(Date.UTC(year, activeMonth, 0)).getUTCDate()

      for (let i = 0; i < startOffset; i++) {
        const pad = document.createElement('span')
        pad.className = 'hc-cal__pad'
        pad.setAttribute('aria-hidden', 'true')
        calendarGridEl.appendChild(pad)
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const iso = toIsoDate(year, activeMonth, d)
        const wd = getIsoWeekday(iso)
        const redDay = redDayMap.get(iso)
        const isWeekend = wd >= 5
        const isLeave = selectedLeave.has(iso)

        const cell = document.createElement('button')
        cell.type = 'button'
        cell.className = 'hc-cal__day'
        cell.dataset.iso = iso
        cell.textContent = formatHolidayNumber(d, language)

        if (redDay) {
          cell.dataset.kind = redDay.isCollision ? 'red-double' : 'red'
          cell.disabled = true
          const label = language === 'nb' ? redDay.nameNb : redDay.nameNe
          cell.title = `${label} (${redDay.norwegianLabel})`
          cell.setAttribute('aria-label', `${formatShortIsoDate(iso, language)} — ${label}`)
        } else if (isWeekend) {
          cell.dataset.kind = 'weekend'
          cell.disabled = true
          cell.setAttribute('aria-label', `${formatShortIsoDate(iso, language)} — ${copy.legendWeekend}`)
        } else {
          cell.dataset.kind = isLeave ? 'leave' : 'workday'
          cell.setAttribute('aria-pressed', isLeave ? 'true' : 'false')
          cell.addEventListener('click', () => {
            activePresetId = null
            if (selectedLeave.has(iso)) {
              selectedLeave.delete(iso)
            } else {
              selectedLeave.add(iso)
            }
            renderCalendar()
            renderPlannerMetrics()
          })
        }

        calendarGridEl.appendChild(cell)
      }
    }

    // Month red-day breakdown list
    if (monthHolidayListEl) {
      monthHolidayListEl.innerHTML = ''
      const monthReds = redDays.filter((r) => r.month === activeMonth)
      const heading = document.createElement('p')
      heading.className = 'hc-month-list__title'
      heading.textContent = copy.monthHolidaysHeading(monthName)
      monthHolidayListEl.appendChild(heading)

      if (monthReds.length === 0) {
        const empty = document.createElement('p')
        empty.className = 'hc-month-list__empty'
        empty.textContent = copy.noRedDaysInMonth
        monthHolidayListEl.appendChild(empty)
      } else {
        const ul = document.createElement('ul')
        ul.className = 'hc-month-list__items'
        for (const r of monthReds) {
          const li = document.createElement('li')
          li.className = 'hc-month-list__item'
          const dateBadge = document.createElement('span')
          dateBadge.className = 'hc-month-list__date'
          dateBadge.dataset.weekday = r.isWeekday ? 'true' : 'false'
          dateBadge.textContent = `${formatShortIsoDate(r.date, language)} (${WEEKDAY_SHORT[language][r.weekday]})`

          const nameSpan = document.createElement('span')
          nameSpan.className = 'hc-month-list__name'
          const localizedName = language === 'nb' ? r.nameNb : r.nameNe
          nameSpan.textContent =
            language === 'ne' ? `${localizedName} (${r.norwegianLabel})` : localizedName

          li.appendChild(dateBadge)
          li.appendChild(nameSpan)

          if (r.isCollision) {
            const colBadge = document.createElement('span')
            colBadge.className = 'hc-month-list__collision'
            colBadge.textContent = copy.collisionBadge
            li.appendChild(colBadge)
          }

          ul.appendChild(li)
        }
        monthHolidayListEl.appendChild(ul)
      }
    }
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.hcPreset
      const preset = presets.find((p) => p.id === id)
      if (!preset) return
      selectedLeave.clear()
      preset.leaveDates.forEach((iso) => selectedLeave.add(iso))
      activePresetId = preset.id
      activeMonth = preset.month
      renderCalendar()
      renderPlannerMetrics()
    })
  })

  clearBtn?.addEventListener('click', () => {
    selectedLeave.clear()
    activePresetId = null
    renderCalendar()
    renderPlannerMetrics()
  })

  monthBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeMonth = Number(btn.dataset.hcMonth || '1')
      renderCalendar()
    })
  })

  // Pay calculator elements
  const dayTypeRadios = Array.from(
    rootEl.querySelectorAll<HTMLInputElement>('input[data-hc-day-type]'),
  )
  const wageInput = rootEl.querySelector<HTMLInputElement>('[data-hc-wage]')
  const hoursInput = rootEl.querySelector<HTMLInputElement>('[data-hc-hours]')
  const pctInput = rootEl.querySelector<HTMLInputElement>('[data-hc-pct]')
  const pctPresetBtns = Array.from(
    rootEl.querySelectorAll<HTMLButtonElement>('[data-hc-pct-preset]'),
  )

  const totalPayEl = rootEl.querySelector<HTMLElement>('[data-hc-total-pay]')
  const basePayEl = rootEl.querySelector<HTMLElement>('[data-hc-base-pay]')
  const suppPayEl = rootEl.querySelector<HTMLElement>('[data-hc-supp-pay]')
  const effRateEl = rootEl.querySelector<HTMLElement>('[data-hc-eff-rate]')
  const minWarnEl = rootEl.querySelector<HTMLElement>('[data-hc-min-warn]')
  const lawNoteEl = rootEl.querySelector<HTMLElement>('[data-hc-law-note]')

  const getSelectedDayType = (): 'may-special' | 'regular-holiday' => {
    const checked = dayTypeRadios.find((r) => r.checked)
    return checked?.value === 'regular-holiday' ? 'regular-holiday' : 'may-special'
  }

  const renderPay = (): void => {
    const dayType = getSelectedDayType()
    const wage = Number(wageInput?.value || '0')
    const hours = Number(hoursInput?.value || '0')
    const pct = Number(pctInput?.value || '0')

    dayTypeRadios.forEach((r) => {
      const card = r.closest<HTMLElement>('[data-hc-day-card]')
      if (card) card.dataset.selected = r.checked ? 'true' : 'false'
    })

    const res = calculateHolidayPay(wage, hours, pct, dayType)

    if (totalPayEl) {
      totalPayEl.textContent = `${formatHolidayNumber(res.totalPay, language)} ${copy.currencyUnit}`
    }
    if (basePayEl) {
      basePayEl.textContent = `${formatHolidayNumber(res.basePay, language)} ${copy.currencyUnit}`
    }
    if (suppPayEl) {
      suppPayEl.textContent = `+${formatHolidayNumber(res.supplementPay, language)} ${copy.currencyUnit} (${formatHolidayNumber(res.appliedSupplementPercent, language, res.appliedSupplementPercent % 1 === 0 ? 0 : 2)}%)`
    }
    if (effRateEl) {
      effRateEl.textContent = `${formatHolidayNumber(res.effectiveHourlyRate, language, 1)} ${copy.perHourUnit}`
    }
    if (minWarnEl) {
      minWarnEl.hidden = !res.wasRaisedToStatutoryMin
      minWarnEl.textContent = copy.payStatutoryMinApplied
    }
    if (lawNoteEl) {
      lawNoteEl.textContent =
        dayType === 'may-special' ? copy.payLawNoteMay(year) : copy.payLawNoteRegular
    }

    pctPresetBtns.forEach((btn) => {
      const presetVal = Number(btn.dataset.hcPctPreset || '0')
      const isZero = presetVal === 0
      btn.disabled = dayType === 'may-special' && isZero
      btn.dataset.active = Math.abs(res.appliedSupplementPercent - presetVal) < 0.05 ? 'true' : 'false'
    })
  }

  dayTypeRadios.forEach((r) => {
    r.addEventListener('change', () => {
      if (getSelectedDayType() === 'may-special' && pctInput && Number(pctInput.value) < 50) {
        pctInput.value = '50'
      }
      renderPay()
    })
  })

  ;[wageInput, hoursInput, pctInput].forEach((inp) => {
    inp?.addEventListener('input', renderPay)
  })

  pctPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (pctInput && btn.dataset.hcPctPreset !== undefined) {
        pctInput.value = btn.dataset.hcPctPreset
        renderPay()
      }
    })
  })

  // Initial paint
  renderCalendar()
  renderPlannerMetrics()
  renderPay()
}

export const initHolidayCalculators = (root: ParentNode = document): void => {
  root
    .querySelectorAll<HTMLElement>('.holiday-calc')
    .forEach(enhanceHolidayCalculator)
}
