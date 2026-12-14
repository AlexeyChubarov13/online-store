// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['@nuxt/icon', '@nuxt/image', '@pinia/nuxt'],
  devtools: { enabled: true }, 
  serverDir: 'server',

  runtimeConfig: {
    exchangeRatesUrl: 'https://open.er-api.com/v6/latest/USD',
    public: {
      productsApiUrl: 'https://dummyjson.com/products',
    },
  },

  css: [
    '~/assets/styles/main.scss',
  ],

  devServer: {
    host: '127.0.0.1',
    port: 3000
  },

  icon: {
    mode: 'svg',
    customCollections: [
      {
        prefix: 'icons',
        dir: './app/assets/icons'
      },

      {
        prefix: 'sidebar',
        dir: './app/assets/icons/icons-sidebar'
      }
    ]
  },

  image: {
    domains: ['cdn.dummyjson.com'],
  },
  
})
