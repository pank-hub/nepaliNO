import {
  calculateCoalitionTally,
  formatCoalitionNumber,
  getCoalitionCopy,
} from './normalize.ts'

interface ClientParty {
  code: string
  name: string
  seats: number
  colorHex: string
  selectedByDefault: boolean
}

export const enhanceCoalitionCalculator = (rootEl: HTMLElement): void => {
  if (rootEl.dataset.coalitionEnhanced === 'true') return
  rootEl.dataset.coalitionEnhanced = 'true'

  const language = rootEl.dataset.language === 'nb' ? 'nb' : 'ne'
  const totalSeats = Number(rootEl.dataset.totalSeats || '169')
  const majorityThreshold = Number(rootEl.dataset.majorityThreshold || '85')
  const copy = getCoalitionCopy(language)

  const checkboxes = Array.from(
    rootEl.querySelectorAll<HTMLInputElement>('input[data-party-checkbox]'),
  )
  const countEl = rootEl.querySelector<HTMLElement>('[data-coalition-count]')
  const statusEl = rootEl.querySelector<HTMLElement>('[data-coalition-status]')
  const barFillEl = rootEl.querySelector<HTMLElement>('[data-coalition-segments]')
  const resetBtn = rootEl.querySelector<HTMLButtonElement>('[data-coalition-reset]')
  const clearBtn = rootEl.querySelector<HTMLButtonElement>('[data-coalition-clear]')

  const parties: ClientParty[] = checkboxes.map((input) => ({
    code: input.dataset.partyCode || '',
    name: input.dataset.partyName || '',
    seats: Number(input.dataset.partySeats || '0'),
    colorHex: input.dataset.partyColor || '#1E64D8',
    selectedByDefault: input.dataset.defaultSelected === 'true',
  }))

  const render = (): void => {
    const selectedCodes = new Set<string>()
    checkboxes.forEach((input) => {
      const card = input.closest<HTMLElement>('[data-party-card]')
      if (input.checked) {
        selectedCodes.add(input.dataset.partyCode || '')
        card?.setAttribute('data-selected', 'true')
      } else {
        card?.setAttribute('data-selected', 'false')
      }
    })

    const tally = calculateCoalitionTally(
      parties,
      selectedCodes,
      totalSeats,
      majorityThreshold,
    )

    if (countEl) {
      countEl.textContent = formatCoalitionNumber(tally.selectedSeats, language)
    }

    if (statusEl) {
      statusEl.dataset.majority = tally.hasMajority ? 'true' : 'false'
      if (tally.hasMajority) {
        statusEl.textContent =
          tally.surplusSeats > 0
            ? copy.majorityReachedLabel(
                formatCoalitionNumber(tally.surplusSeats, language),
              )
            : copy.exactMajorityLabel
      } else {
        statusEl.textContent = copy.missingLabel(
          formatCoalitionNumber(tally.missingSeats, language),
        )
      }
    }

    if (barFillEl) {
      barFillEl.innerHTML = ''
      for (const party of parties) {
        if (!selectedCodes.has(party.code) || party.seats <= 0) continue
        const seg = document.createElement('span')
        seg.className = 'coalition-calc__segment'
        seg.style.width = `${(party.seats / totalSeats) * 100}%`
        seg.style.backgroundColor = party.colorHex
        seg.title = `${party.name}: ${formatCoalitionNumber(party.seats, language)} ${copy.seatUnit}`
        barFillEl.appendChild(seg)
      }
    }
  }

  checkboxes.forEach((input) => {
    input.addEventListener('change', render)
  })

  resetBtn?.addEventListener('click', () => {
    checkboxes.forEach((input) => {
      input.checked = input.dataset.defaultSelected === 'true'
    })
    render()
  })

  clearBtn?.addEventListener('click', () => {
    checkboxes.forEach((input) => {
      input.checked = false
    })
    render()
  })

  render()
}

export const initCoalitionCalculators = (root: ParentNode = document): void => {
  root
    .querySelectorAll<HTMLElement>('.coalition-calc')
    .forEach(enhanceCoalitionCalculator)
}
