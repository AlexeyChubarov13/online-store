<script setup>
import { useCategoriesStore } from '~/stores/categories'

const categoriesStore = useCategoriesStore()

const {
  data: categories,
  error: categoriesError,
  status: categoriesStatus,
} = await useFetch('https://dummyjson.com/products/categories')

watch(
  [categories, categoriesStatus, categoriesError],
  ([items, status, error]) => {
    categoriesStore.setCategories(items ?? [])
    categoriesStore.categoriesStatus = status
    categoriesStore.categoriesError = error ? error.message : null
  },
  { immediate: true },
)

</script>

<template>
    <div class="app">
      <LayoutHeader />
  
      <div class="shop__layout">
        <LayoutSidebar />
  
        <main class="content">
          <slot />
        </main>

      </div>

      <LayoutFooter />
      
    </div>
</template>

<style scoped lang="scss" src="./default.scss"></style>