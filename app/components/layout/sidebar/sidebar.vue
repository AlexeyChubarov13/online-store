<script setup>

import { storeToRefs } from 'pinia'
import { useCategoriesStore } from '~/stores/categories'

const categoriesStore = useCategoriesStore()

const {
  menuCategories: categories,
  categoriesStatus,
  categoriesError,
} = storeToRefs(categoriesStore)

const route = useRoute()

const selectedCategory = computed(() =>
  typeof route.query.category === 'string' ? route.query.category : ''
)

const iconDimensions = {
  'all-categories': [20, 15], automotive: [20, 14], fragrances: [20, 17],
  furniture: [20, 15], groceries: [20, 17], 'home-decoration': [20, 15],
  laptops: [20, 14], lighting: [20, 17], 'mens-shirts': [20, 16],
  'mens-shoes': [20, 14], 'mens-watches': [20, 19], motorcycle: [20, 15],
  skincare: [20, 15], smartphones: [20, 15], sunglasses: [23, 14],
  tops: [20, 16], 'womens-bags': [20, 17], 'womens-dresses': [20, 17],
  'womens-jeweller': [19, 16], 'womens-shoes': [20, 15], 'womens-watches': [20, 20],
}

const getIconDimensions = (name) => iconDimensions[name.split(':')[1]] ?? [20, 20]


</script>

<template>
    <div class="sidebar">
      <div class="sidebar__scroll">

        <p v-if="categoriesStatus === 'pending'">
            Загружаем категории…
        </p>

        <p v-else-if="categoriesError">
            Не удалось загрузить категории.
        </p>


        <nav class="categories">
            <NuxtLink
            v-for="category in categories"
            :key="category.slug"
            class="category"
            :to="{
                path: '/',
                query: category.slug ? { category: category.slug } : {},
            }"
            :class="{
                active: route.path === '/' && !route.query.q && selectedCategory === category.slug,
            }"
            >
            <span class="category__icon-slot --fill" aria-hidden="true">
              <Icon
                :name="category.icon"
                class="category__icon"
                :width="getIconDimensions(category.icon)[0]"
                :height="getIconDimensions(category.icon)[1]"
              />
            </span>

            <span class="category__title">{{ category.title }}</span>
            </NuxtLink>
        </nav>
      </div>
    </div>
</template>

<style scoped lang="scss" src="./sidebar.scss"></style>
