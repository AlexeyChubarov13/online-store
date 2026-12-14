<script setup>
import { storeToRefs } from 'pinia'
import { useProductsStore } from '~/stores/products'
import { useCartStore } from '~/stores/cart'

const emit = defineEmits(['open-catalog'])

const route = useRoute()
const search = ref(typeof route.query.q === 'string' ? route.query.q : '')
const searchRoot = ref(null)
const searchOpen = ref(false)
const productsStore = useProductsStore()
const { searchSuggestions, searchStatus, searchError } = storeToRefs(productsStore)
const { totalQuantity } = storeToRefs(useCartStore())
const { favorites } = useFavorites()
const favoritesCount = computed(() => favorites.value.length)
let searchTimer

const closeSearch = () => {
  clearTimeout(searchTimer)
  searchOpen.value = false
  productsStore.resetSearch()
}

const runSearch = () => {
  clearTimeout(searchTimer)
  if (search.value.trim().length < 3) {
    closeSearch()
    return
  }

  searchOpen.value = true
  productsStore.searchProducts(search.value)
}

const submitSearch = async () => {
  const query = search.value.trim()
  closeSearch()
  if (query && query.length < 3) return

  // Submitting the current query again should refresh the main product list.
  if (route.path === '/' && (route.query.q ?? '') === query && !route.query.category) {
    await productsStore.fetchProducts({ search: query })
    return
  }

  await navigateTo({ path: '/', query: query ? { q: query } : {} })
}

watch(search, (value) => {
  clearTimeout(searchTimer)
  productsStore.resetSearch()
  searchOpen.value = value.trim().length >= 3
  if (searchOpen.value) searchTimer = setTimeout(runSearch, 300)
})

const onSearchFocus = (event) => {
  if (event.target.tagName === 'INPUT' && !searchOpen.value) runSearch()
}

const onSearchFocusOut = (event) => {
  if (!searchRoot.value?.contains(event.relatedTarget)) closeSearch()
}

const onOutsidePointer = (event) => {
  if (!searchRoot.value?.contains(event.target)) closeSearch()
}

watch(() => route.fullPath, closeSearch)
onMounted(() => document.addEventListener('pointerdown', onOutsidePointer))
onBeforeUnmount(() => {
  closeSearch()
  document.removeEventListener('pointerdown', onOutsidePointer)
})
</script>

<template>
    <header class="header">
      <UiButton
        variant="icon"
        class="header__catalog-toggle"
        aria-label="Open catalog"
        aria-haspopup="dialog"
        aria-controls="mobile-catalog"
        title="Catalog"
        @click="emit('open-catalog')"
      >
        <Icon name="lucide:menu" size="24" />
      </UiButton>
      <NuxtLink to="/" class="header__logo">
        <Icon name="icons:logo" class="header__logo-icon" />
      </NuxtLink>
  
      <form
        ref="searchRoot"
        class="header__search"
        role="search"
        @submit.prevent="submitSearch"
        @keydown.esc.stop="closeSearch"
        @focusin="onSearchFocus"
        @focusout="onSearchFocusOut"
      >
        
        <UiFieldInput
          v-model="search"
          variant="search"
          type="search"
          class="header__search-field"
          placeholder="Search"
          autocomplete="off"
          aria-label="Search products"
        />

        <UiButton type="submit" variant="icon" class="header__search-button" aria-label="Search">
          <Icon name="icons:search" width="32" height="32" />
        </UiButton>

        <div v-if="searchOpen" class="header__search-results" aria-live="polite">
          <p v-if="searchStatus === 'pending' || searchStatus === 'idle'" class="header__search-status">
            Searching…
          </p>
          <p v-else-if="searchError" class="header__search-status">
            Search is unavailable. Please try again.
          </p>
          <p v-else-if="!searchSuggestions.length" class="header__search-status">
            No products found.
          </p>
          <ul v-else class="header__search-list">
            <li v-for="item in searchSuggestions" :key="item.id">
              <NuxtLink :to="`/product/${item.id}`" class="header__search-result" @click="closeSearch">
                <NuxtPicture
                  :src="item.thumbnail"
                  alt=""
                  format="avif"
                  sizes="48px"
                  class="header__search-result-image"
                />
                <span>{{ item.title }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </form>
  
      <div class="header__actions">
        <UiCurrencySelect class="header__currency" />
  
        <UiButton 
          link to="/favorites"
          variant="icon" 
          class="header__action-button header__favorites --fill" 
          :aria-label="`Favorites, ${favoritesCount} items`">
            <Icon name="icons:favorites" width="32" height="29" />
            <span v-if="favoritesCount" class="header__count" aria-hidden="true">
              {{ favoritesCount > 99 ? '99+' : favoritesCount }}
            </span>
        </UiButton>
  
        <UiButton
          link to="/cart"
          variant="icon"
          class="header__action-button header__cart --fill"
          :aria-label="`Cart, ${totalQuantity} items`"
        >
          <Icon name="icons:cart" width="26" height="32" />
          <span v-if="totalQuantity" class="header__count" aria-hidden="true">
            {{ totalQuantity > 99 ? '99+' : totalQuantity }}
          </span>
        </UiButton>
        
      </div>

    </header>

  </template>

<style scoped lang="scss" src="./header.scss"></style>
