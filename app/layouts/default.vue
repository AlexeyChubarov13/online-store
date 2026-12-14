<script setup>
import { useCategoriesStore } from '~/stores/categories'

const categoriesStore = useCategoriesStore()
const config = useRuntimeConfig()
const route = useRoute()
const mobileCatalog = ref(null)
let previousOverflow
let desktopMedia

const closeCatalog = () => mobileCatalog.value?.close()
const restoreScroll = () => {
  if (previousOverflow !== undefined) document.documentElement.style.overflow = previousOverflow
  previousOverflow = undefined
}
const openCatalog = () => {
  if (!mobileCatalog.value || mobileCatalog.value.open) return
  previousOverflow = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
  mobileCatalog.value.showModal()
}
const onCatalogClick = (event) => {
  if (event.target === mobileCatalog.value || event.target.closest('a')) closeCatalog()
}
const onViewportChange = () => { if (desktopMedia?.matches) closeCatalog() }

watch(() => route.fullPath, closeCatalog)
onMounted(() => {
  desktopMedia = window.matchMedia('(min-width: 1024px)')
  desktopMedia.addEventListener('change', onViewportChange)
})
onBeforeUnmount(() => {
  desktopMedia?.removeEventListener('change', onViewportChange)
  closeCatalog()
  restoreScroll()
})

const {
  data: categories,
  error: categoriesError,
  status: categoriesStatus,
} = await useFetch(`${config.public.productsApiUrl.replace(/\/+$/, '')}/categories`)

watch(
  [categories, categoriesStatus, categoriesError],
  ([items, status, error]) => {
    categoriesStore.setCategories(items)
    categoriesStore.setCategoriesStatus(status)
    categoriesStore.setCategoriesError(error)
  },
  { immediate: true },
)

</script>

<template>
    <div class="app">
      <LayoutHeader @open-catalog="openCatalog" />

      <dialog
        id="mobile-catalog"
        ref="mobileCatalog"
        class="mobile-catalog"
        aria-labelledby="mobile-catalog-title"
        @click="onCatalogClick"
        @close="restoreScroll"
      >
        <div class="mobile-catalog__heading">
          <h2 id="mobile-catalog-title">Catalog</h2>
          <UiButton variant="icon" aria-label="Close catalog" title="Close catalog" autofocus @click="closeCatalog">
            <Icon name="lucide:x" size="24" />
          </UiButton>
        </div>
        <LayoutSidebar class="mobile-catalog__sidebar" />
      </dialog>
  
      <div class="shop__layout">
        <LayoutSidebar class="shop__sidebar" />
  
        <main class="content">
          <slot />
        </main>

      </div>

      <LayoutFooter />
      
    </div>
</template>

<style scoped lang="scss" src="./default.scss"></style>
