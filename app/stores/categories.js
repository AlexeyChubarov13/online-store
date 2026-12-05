import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCategoriesStore = defineStore('categories', () => {
  const categories = ref([])

  const categoriesStatus = ref('idle')
  const categoriesError = ref(null)



  const setCategories = (items) => {
    categories.value = items
  }

  const categoryIcons = {
    smartphones: 'sidebar:smartphones',
    laptops: 'sidebar:laptops',
    fragrances: 'sidebar:fragrances',
    'skin-care': 'sidebar:skincare',
    groceries: 'sidebar:groceries',
    'home-decoration': 'sidebar:home-decoration',
    furniture: 'sidebar:furniture',
    tops: 'sidebar:tops',
    'womens-dresses': 'sidebar:womens-dresses',
    'womens-shoes': 'sidebar:womens-shoes',
    'mens-shirts': 'sidebar:mens-shirts',
    'mens-shoes': 'sidebar:mens-shoes',
    'mens-watches': 'sidebar:mens-watches',
    'womens-watches': 'sidebar:womens-watches',
    'womens-bags': 'sidebar:womens-bags',
    'womens-jewellery': 'sidebar:womens-jeweller',
    sunglasses: 'sidebar:sunglasses',
    vehicle: 'sidebar:automotive',
    motorcycle: 'sidebar:motorcycle',
  }

  const menuCategories = computed(() => [
    {
      slug: '',
      title: 'All categories',
      icon: 'sidebar:all-categories',
    },
    ...categories.value.map(category => ({
      slug: category.slug,
      title: category.name,
      icon: categoryIcons[category.slug] ?? 'lucide:tag',
    })),
  ])


  return {
    categories,
    menuCategories,
    setCategories,
    categoriesStatus,
    categoriesError,
  }
})