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


</script>

<template>
    <div class="sidebar">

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
                active: route.path === '/' && selectedCategory === category.slug,
            }"
            >
            <Icon
                :name="category.icon"
                class="category__icon --fill"
                size="12"
            />

            <span>{{ category.title }}</span>
            </NuxtLink>
        </nav>
    </div>
</template>

<style scoped lang="scss" src="./sidebar.scss"></style>