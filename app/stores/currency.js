import { defineStore } from 'pinia'
import { $fetch } from 'ofetch'

const currencies = [
  { code: 'USD', name: 'US Dollar', keywords: 'dollar dollars доллар доллары' },
  { code: 'EUR', name: 'Euro', keywords: 'euros евро' },
  { code: 'RUB', name: 'Russian Ruble', keywords: 'ruble rubles рубль рубли рублей' },
]

export const useCurrencyStore = defineStore('currency', {
  state: () => ({
    selectedCurrency: 'USD',
    rates: { USD: 1 },
    ratesStatus: 'idle',
    ratesError: null,
    updatedAt: null,
    expiresAt: 0,
  }),

  getters: {
    options: () => currencies,
    selectedRate: (state) => state.rates[state.selectedCurrency],
  },

  actions: {
    selectCurrency(code) {
      if (!currencies.some(item => item.code === code) || !this.rates[code]) return
      this.selectedCurrency = code
    },

    formatPrice(usdPrice) {
      return new Intl.NumberFormat(this.selectedCurrency === 'RUB' ? 'ru-RU' : 'en-US', {
        style: 'currency',
        currency: this.selectedCurrency,
      }).format(usdPrice * this.selectedRate)
    },

    async fetchRates() {
      if (this.ratesStatus === 'pending') return
      if (this.ratesStatus === 'success' && Date.now() < this.expiresAt) return

      this.ratesStatus = 'pending'
      this.ratesError = null

      try {
        const result = await $fetch('/api/exchange-rates')
        this.rates = result.rates
        this.updatedAt = result.updatedAt
        this.expiresAt = result.expiresAt
        this.ratesStatus = 'success'
      } catch {
        this.ratesError = 'Exchange rates unavailable. Please try again.'
        this.ratesStatus = 'error'
      }
    },
  },
})
