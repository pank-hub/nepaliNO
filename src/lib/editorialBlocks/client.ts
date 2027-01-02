import {formatBlockNumber} from './normalize.ts'

export const enhanceCityRuleExplorer = (rootEl: HTMLElement): void => {
  if (rootEl.dataset.cityExplorerEnhanced === 'true') return
  rootEl.dataset.cityExplorerEnhanced = 'true'

  const tabs = Array.from(
    rootEl.querySelectorAll<HTMLButtonElement>('[data-city-tab]'),
  )
  const panels = Array.from(
    rootEl.querySelectorAll<HTMLElement>('[data-city-panel]'),
  )
  if (!tabs.length || !panels.length) return

  const activate = (targetIndex: number): void => {
    tabs.forEach((tab, idx) => {
      const isSelected = idx === targetIndex
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false')
      tab.tabIndex = isSelected ? 0 : -1
      tab.dataset.active = isSelected ? 'true' : 'false'
    })
    panels.forEach((panel, idx) => {
      panel.hidden = idx !== targetIndex
    })
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activate(idx))
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      event.preventDefault()
      const delta = event.key === 'ArrowRight' ? 1 : -1
      const next = (idx + delta + tabs.length) % tabs.length
      activate(next)
      tabs[next]?.focus()
    })
  })
}

export const enhanceMythFlipCards = (rootEl: HTMLElement): void => {
  if (rootEl.dataset.mythCardsEnhanced === 'true') return
  rootEl.dataset.mythCardsEnhanced = 'true'

  const openLabel = rootEl.dataset.openLabel || 'उत्तर'
  const closeLabel = rootEl.dataset.closeLabel || 'बन्द'
  const triggers = Array.from(
    rootEl.querySelectorAll<HTMLButtonElement>('[data-myth-trigger]'),
  )

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true'
      const nextOpen = !isOpen
      btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false')
      btn.dataset.open = nextOpen ? 'true' : 'false'
      const badge = btn.querySelector<HTMLElement>('[data-myth-toggle-label]')
      if (badge) {
        badge.textContent = nextOpen ? closeLabel : openLabel
      }
      const answer = btn.querySelector<HTMLElement>('[data-myth-answer]')
      if (answer) {
        answer.hidden = !nextOpen
      }
      const hint = btn.querySelector<HTMLElement>('[data-myth-hint]')
      if (hint) {
        hint.hidden = nextOpen
      }
    })
  })
}

export const enhanceInteractiveChecklist = (rootEl: HTMLElement): void => {
  if (rootEl.dataset.checklistEnhanced === 'true') return
  rootEl.dataset.checklistEnhanced = 'true'

  const language = rootEl.dataset.language === 'nb' ? 'nb' : 'ne'
  const checkboxes = Array.from(
    rootEl.querySelectorAll<HTMLInputElement>('input[data-checklist-input]'),
  )
  const countEl = rootEl.querySelector<HTMLElement>('[data-checklist-count]')
  const progressEl = rootEl.querySelector<HTMLElement>('[data-checklist-fill]')
  const doneEl = rootEl.querySelector<HTMLElement>('[data-checklist-done]')

  if (!checkboxes.length) return

  const update = (): void => {
    let checkedCount = 0
    checkboxes.forEach((input) => {
      const row = input.closest<HTMLElement>('[data-checklist-row]')
      if (input.checked) {
        checkedCount += 1
        row?.setAttribute('data-checked', 'true')
      } else {
        row?.setAttribute('data-checked', 'false')
      }
    })

    const total = checkboxes.length
    const complete = checkedCount === total
    const percent = Math.round((checkedCount / total) * 100)

    if (countEl) {
      countEl.textContent = `${formatBlockNumber(checkedCount, language)} / ${formatBlockNumber(total, language)}`
    }
    if (progressEl) {
      progressEl.style.width = `${percent}%`
      progressEl.dataset.complete = complete ? 'true' : 'false'
    }
    if (doneEl) {
      doneEl.hidden = !complete
    }
  }

  checkboxes.forEach((input) => {
    input.addEventListener('change', update)
  })
  update()
}

export const initEditorialBlocks = (root: ParentNode = document): void => {
  root
    .querySelectorAll<HTMLElement>('.city-rule-explorer')
    .forEach(enhanceCityRuleExplorer)
  root
    .querySelectorAll<HTMLElement>('.myth-flip-cards')
    .forEach(enhanceMythFlipCards)
  root
    .querySelectorAll<HTMLElement>('.interactive-checklist')
    .forEach(enhanceInteractiveChecklist)
}
