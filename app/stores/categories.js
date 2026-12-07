import { defineStore } from 'pinia'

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

export const useCategoriesStore = defineStore('categories', {
  state: () => ({
    categories: [],
    categoriesStatus: 'idle',
    categoriesError: null,
  }),

  getters: {
    menuCategories: (state) => [
      {
        slug: '',
        title: 'All categories',
        icon: 'sidebar:all-categories',
      },
      ...state.categories.map(category => ({
        slug: category.slug,
        title: category.name,
        icon: categoryIcons[category.slug] ?? 'mdi:tag',
      })),
    ],
  },

  actions: {
    setCategories(items) {
      this.categories = items ?? []
    },

    setCategoriesStatus(status) {
      this.categoriesStatus = status
    },

    setCategoriesError(error) {
      this.categoriesError = error ? error.message : null
    },
  },
})
