<script setup>

import { storeToRefs } from 'pinia'
import { useCategoriesStore } from '~/stores/categories'
import { useProductsStore } from '~/stores/products'

const categoriesStore = useCategoriesStore()
const { categories } = storeToRefs(categoriesStore)

const productsStore = useProductsStore()
const {
  products, listError: error, listStatus: status,
  pageSize, hasMoreProducts, loadMoreStatus, loadMoreError,
} = storeToRefs(productsStore)

const loadMoreTarget = ref(null)
let observer

const skeletonCount = computed(() =>
  status.value === 'pending' || loadMoreStatus.value === 'pending' ? pageSize.value : 0
)

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && loadMoreStatus.value !== 'error') {
      productsStore.loadMoreProducts()
    }
  }, { rootMargin: '0px 0px 300px 0px' })

  watch(
    [loadMoreTarget, status, loadMoreStatus, () => products.value.length],
    () => {
      observer.disconnect()
      if (loadMoreTarget.value && status.value === 'success' &&
          loadMoreStatus.value !== 'pending' && loadMoreStatus.value !== 'error') {
        observer.observe(loadMoreTarget.value)
      }
    },
    { immediate: true, flush: 'post' },
  )
})

onBeforeUnmount(() => observer?.disconnect())

const route = useRoute()

const selectedCategory = computed(() =>
  typeof route.query.category === 'string' ? route.query.category : ''
)

const searchQuery = computed(() =>
  typeof route.query.q === 'string' ? route.query.q.trim() : ''
)

const loadProducts = () => productsStore.fetchProducts({
  category: selectedCategory.value,
  search: searchQuery.value,
})

await callOnce(
  'catalog-products',
  loadProducts,
  { mode: 'navigation' },
)

watch([selectedCategory, searchQuery], loadProducts)


const categoryTitle = computed(() => {
  if (searchQuery.value) return `Search: ${searchQuery.value}`

  const category = categories.value?.find(
    item => item.slug === selectedCategory.value
  )

  return category?.name ?? 'All categories'
})

</script>

<template>
    <section class="catalog">
      <nav class="catalog__breadcrumbs" aria-label="Breadcrumbs">
        <NuxtLink to="/">Главная</NuxtLink>
        <span aria-hidden="true">/</span>
        <span
          class="catalog__breadcrumb--active"
          aria-current="page"
        >
          {{ categoryTitle }}
        </span>
      </nav>

      <h1 class="catalog__title">{{ categoryTitle }}</h1>

      <div
        v-if="status === 'pending' || products.length"
        class="catalog__products"
        :aria-busy="status === 'pending' || loadMoreStatus === 'pending'"
      >
        <CatalogCard
          v-for="product in products"
          :key="product.id"
          :product="product"
        />
        <div
          v-for="item in skeletonCount"
          :key="`skeleton-${item}`"
          class="product-skeleton"
          aria-hidden="true"
        >
          <div class="product-skeleton__image"></div>
          <div class="product-skeleton__body">
            <div class="product-skeleton__info">
              <div class="product-skeleton__category"></div>
              <div class="product-skeleton__title">
                <span></span>
                <span></span>
              </div>
            </div>
            <div class="product-skeleton__footer">
              <span class="product-skeleton__icon"></span>
              <span class="product-skeleton__old-price"></span>
              <span class="product-skeleton__discount"></span>
              <span class="product-skeleton__price"></span>
              <span class="product-skeleton__icon"></span>
            </div>
          </div>
        </div>
      </div>

      <p v-else-if="error">
        Не удалось загрузить товары.
      </p>

      <p v-else-if="status === 'success' && !products.length">
        No products found.
      </p>

  
      <div v-if="loadMoreError" class="catalog__load-more" role="status">
        <span>Не удалось загрузить следующие товары.</span>
        <UiButton variant="text" @click="productsStore.loadMoreProducts()">
          <Icon name="lucide:rotate-cw" size="16" />
          Повторить
        </UiButton>
      </div>
      <div
        v-if="status === 'success' && hasMoreProducts"
        ref="loadMoreTarget"
        class="catalog__load-more-target"
        aria-hidden="true"
      ></div>
    </section>
  </template>

<style scoped lang="scss" src="./catalog.scss"></style>
