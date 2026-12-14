import { defineStore } from 'pinia'
import { $fetch } from 'ofetch'
import { useRuntimeConfig } from '#app'

const getProductsEndpoint = () => useRuntimeConfig().public.productsApiUrl.replace(/\/+$/, '')

const getListEndpoint = (productsEndpoint, category, search) => search
  ? `${productsEndpoint}/search`
  : category
    ? `${productsEndpoint}/category/${encodeURIComponent(category)}`
    : productsEndpoint

export const useProductsStore = defineStore('products', {
  state: () => ({
    products: [],
    total: 0,
    listStatus: 'idle',
    listError: null,
    pageSize: 9,
    listCategory: '',
    listSearch: '',
    loadMoreStatus: 'idle',
    loadMoreError: null,
    product: null,
    detailStatus: 'idle',
    detailError: null,
    listRequestId: 0,
    detailRequestId: 0,
    searchResults: [],
    searchStatus: 'idle',
    searchError: null,
    searchRequestId: 0,
  }),

  getters: {
    isListLoading: (state) => state.listStatus === 'pending',
    hasMoreProducts: (state) => state.products.length < state.total,
    isDetailLoading: (state) => state.detailStatus === 'pending',
    searchSuggestions: (state) => state.searchResults.slice(0, 5),
    productImages: (state) => {
      if (!state.product) return []

      return state.product.images?.length
        ? state.product.images
        : [state.product.thumbnail].filter(Boolean)
    },
    productFinalPrice: (state) => {
      if (!state.product) return 0

      const { price, discountPercentage = 0 } = state.product
      return price * (1 - discountPercentage / 100)
    },
  },

  actions: {
    resetSearch() {
      this.searchRequestId += 1
      this.searchResults = []
      this.searchStatus = 'idle'
      this.searchError = null
    },

    async searchProducts(value) {
      const query = value.trim()
      this.resetSearch()
      if (query.length < 3) return

      const requestId = this.searchRequestId
      this.searchStatus = 'pending'

      try {
        const result = await $fetch(`${getProductsEndpoint()}/search`, {
          query: { q: query, limit: 5 },
        })

        if (requestId !== this.searchRequestId) return

        this.searchResults = result.products
        this.searchStatus = 'success'
      } catch (error) {
        if (requestId !== this.searchRequestId) return

        this.searchError = error?.message || 'Unable to search products'
        this.searchStatus = 'error'
      }
    },

    setProducts(result) {
      this.products = result.products
      this.total = result.total
    },

    setProduct(product) {
      this.product = product
    },

    async fetchProducts({ category = '', search = '', limit = 9 } = {}) {
      const requestId = ++this.listRequestId
      this.listStatus = 'pending'
      this.listError = null
      this.loadMoreStatus = 'idle'
      this.loadMoreError = null
      this.pageSize = limit
      this.listCategory = category
      this.listSearch = search.trim()
      this.setProducts({ products: [], total: 0 })

      const query = this.listSearch
      const url = getListEndpoint(getProductsEndpoint(), category, query)

      try {
        const result = await $fetch(url, {
          query: { limit, skip: 0, ...(query ? { q: query } : {}) },
        })

        // A slower, older response must not replace the current category.
        if (requestId !== this.listRequestId) return

        this.setProducts(result)
        this.listStatus = 'success'
      } catch (error) {
        if (requestId !== this.listRequestId) return

        this.listError = error?.message || 'Unable to load products'
        this.listStatus = 'error'
      }
    },

    async loadMoreProducts() {
      if (this.listStatus !== 'success' || this.loadMoreStatus === 'pending' || !this.hasMoreProducts) return

      const requestId = this.listRequestId
      this.loadMoreStatus = 'pending'
      this.loadMoreError = null

      try {
        const result = await $fetch(getListEndpoint(getProductsEndpoint(), this.listCategory, this.listSearch), {
          query: {
            limit: this.pageSize,
            skip: this.products.length,
            ...(this.listSearch ? { q: this.listSearch } : {}),
          },
        })

        // Ignore an old page if the category or search changed during loading.
        if (requestId !== this.listRequestId) return

        this.products.push(...result.products)
        this.total = result.products.length ? result.total : this.products.length
        this.loadMoreStatus = 'success'
      } catch (error) {
        if (requestId !== this.listRequestId) return

        this.loadMoreError = error?.message || 'Unable to load more products'
        this.loadMoreStatus = 'error'
      }
    },

    async fetchProduct(id) {
      const requestId = ++this.detailRequestId
      this.detailStatus = 'pending'
      this.detailError = null
      this.setProduct(null)

      try {
        const product = await $fetch(`${getProductsEndpoint()}/${encodeURIComponent(id)}`)

        if (requestId !== this.detailRequestId) return

        this.setProduct(product)
        this.detailStatus = 'success'
      } catch (error) {
        if (requestId !== this.detailRequestId) return

        this.detailError = error?.message || 'Unable to load product'
        this.detailStatus = 'error'
      }
    },
  },
})
