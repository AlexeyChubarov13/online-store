<script setup>
import { storeToRefs } from 'pinia'
import { useCurrencyStore } from '~/stores/currency'

defineProps({ placement: { type: String, default: 'bottom' } })
const currencyStore = useCurrencyStore()
const { selectedCurrency, rates, ratesStatus, ratesError, options } = storeToRefs(currencyStore)
const root = ref(null)
const trigger = ref(null)
const opened = ref(false)
const dropdownId = useId()

const close = () => { opened.value = false }

const toggle = async () => {
  opened.value = !opened.value
  if (!opened.value) return
  currencyStore.fetchRates()
  await nextTick()
  root.value?.querySelector('.currency-select__option.--selected:not(:disabled), .currency-select__option:not(:disabled)')?.focus()
}

const select = (code) => {
  currencyStore.selectCurrency(code)
  close()
  trigger.value?.$el.focus()
}

const onEscape = () => {
  close()
  trigger.value?.$el.focus()
}

const onOutside = (event) => {
  if (!root.value?.contains(event.target)) close()
}

const onFocusOut = (event) => {
  if (!root.value?.contains(event.relatedTarget)) close()
}

const onArrowKey = (event) => {
  if (!opened.value || !['ArrowDown', 'ArrowUp'].includes(event.key)) return
  event.preventDefault()
  const buttons = [...root.value.querySelectorAll('.currency-select__option:not(:disabled)')]
  if (!buttons.length) return
  const index = buttons.indexOf(document.activeElement)
  const nextIndex = index < 0
    ? (event.key === 'ArrowDown' ? 0 : buttons.length - 1)
    : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
  buttons[nextIndex].focus()
}

onMounted(() => {
  currencyStore.fetchRates()
  document.addEventListener('pointerdown', onOutside)
})
onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside))
</script>

<template>
  <div ref="root" class="currency-select" @keydown.esc.stop="onEscape" @keydown="onArrowKey" @focusout="onFocusOut">
    <UiButton
      ref="trigger"
      variant="text"
      class="currency-select__trigger"
      :aria-expanded="opened"
      :aria-controls="dropdownId"
      aria-haspopup="dialog"
      aria-label="Choose currency"
      @click="toggle"
    >
      <span>{{ selectedCurrency }}</span>
      <span class="currency-select__arrow --fill" :class="{ '--open': opened }" aria-hidden="true">
        <Icon name="icons:arrow" width="18" height="11" />
      </span>
    </UiButton>

    <div
      v-if="opened"
      :id="dropdownId"
      class="currency-select__dropdown"
      :class="{ '--top': placement === 'top' }"
      role="dialog"
      aria-label="Currency"
    >
      <p v-if="ratesStatus === 'pending'" class="currency-select__status" role="status">Loading rates…</p>
      <div v-if="ratesError" class="currency-select__status" role="status">
        <p>{{ ratesError }}</p>
        <UiButton variant="text" @click="currencyStore.fetchRates()">Retry</UiButton>
      </div>
      <ul class="currency-select__options">
        <li v-for="item in options" :key="item.code">
          <UiButton
            variant="text"
            class="currency-select__option"
            :class="{ '--selected': selectedCurrency === item.code }"
            :disabled="!rates[item.code]"
            :aria-pressed="selectedCurrency === item.code"
            @click="select(item.code)"
          >
            <span class="currency-select__code">{{ item.code }}</span>
            <span class="currency-select__name">{{ item.name }}</span>
            <Icon v-if="selectedCurrency === item.code" name="lucide:check" size="16" />
          </UiButton>
        </li>
      </ul>
      <a class="currency-select__source" href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">
        Rates by ExchangeRate-API
      </a>
    </div>
  </div>
</template>

<style scoped lang="scss" src="./currency-select.scss"></style>
