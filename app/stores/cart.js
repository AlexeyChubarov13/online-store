import { defineStore } from 'pinia'

const toCents = (value) => Math.round(value * 100)
const maxQuantity = (product) => Number.isFinite(product.stock)
  ? Math.max(0, Math.floor(product.stock))
  : 999

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    deliveryPrice: 50,
  }),

  getters: {
    lines: (state) => state.items.map(({ product, quantity }) => {
      const originalCents = toCents(product.price)
      const discount = Math.min(100, Math.max(0, product.discountPercentage ?? 0))
      const unitCents = Math.round(originalCents * (1 - discount / 100))

      return {
        product, quantity, discount,
        maxQuantity: maxQuantity(product),
        unitPrice: unitCents / 100,
        lineTotal: unitCents * quantity / 100,
        originalTotal: originalCents * quantity / 100,
      }
    }),
    totalQuantity: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal() {
      return this.lines.reduce((sum, line) => sum + toCents(line.originalTotal), 0) / 100
    },
    discountedSubtotal() {
      return this.lines.reduce((sum, line) => sum + toCents(line.lineTotal), 0) / 100
    },
    savings() {
      return (toCents(this.subtotal) - toCents(this.discountedSubtotal)) / 100
    },
    delivery() {
      return this.items.length ? this.deliveryPrice : 0
    },
    total() {
      return (toCents(this.discountedSubtotal) + toCents(this.delivery)) / 100
    },
    quantityFor: (state) => (id) => state.items.find(item => item.product.id === id)?.quantity ?? 0,
  },

  actions: {
    addProduct(product) {
      if (!product || !Number.isFinite(product.price) || product.price < 0 || !maxQuantity(product)) return false

      const item = this.items.find(item => item.product.id === product.id)
      if (item) {
        if (item.quantity >= maxQuantity(product)) return false
        item.product = { ...product }
        item.quantity += 1
      } else {
        this.items.push({ product: { ...product }, quantity: 1 })
      }
      return true
    },
    setQuantity(id, quantity) {
      const item = this.items.find(item => item.product.id === id)
      if (!item || !Number.isFinite(quantity)) return

      item.quantity = Math.min(maxQuantity(item.product), Math.max(1, Math.floor(quantity)))
    },
    removeProduct(id) {
      this.items = this.items.filter(item => item.product.id !== id)
    },
  },
})
