<script setup>

import { Swiper, SwiperSlide } from 'swiper/vue'
import { A11y, Thumbs } from 'swiper/modules'
import { storeToRefs } from 'pinia'
import { useProductsStore } from '~/stores/products'
import { useCurrencyStore } from '~/stores/currency'
import { useCategoriesStore } from '~/stores/categories'
import previousArrow from '~/assets/icons/product-previous.svg?url'
import nextArrow from '~/assets/icons/product-next.svg?url'

import 'swiper/css'
import 'swiper/css/thumbs'
import 'photoswipe/style.css'

const route = useRoute()
const currencyStore = useCurrencyStore()
const productsStore = useProductsStore()
const categoriesStore = useCategoriesStore()
const categoryName = computed(() => categoriesStore.categories.find(
  category => category.slug === product.value?.category,
)?.name ?? product.value?.category?.replaceAll('-', ' ') ?? '')
const {
  product,
  detailError: error,
  detailStatus: status,
  productImages: images,
  productFinalPrice: finalPrice,
} = storeToRefs(productsStore)

await callOnce(
  'product-details',
  () => productsStore.fetchProduct(route.params.id),
  { mode: 'navigation' },
)

watch(() => route.params.id, (id) => {
  productsStore.fetchProduct(id)
})

const { isFavorite, toggleFavorite } = useFavorites()
const { addToCart, canAddToCart } = useCart()

const thumbsSwiper = shallowRef(null)
const mainSwiper = shallowRef(null)
const activeIndex = ref(0)
const syncSlider = (swiper) => {
  mainSwiper.value = swiper
  activeIndex.value = swiper.activeIndex
}

const setThumbsSwiper = (swiper) => {
  thumbsSwiper.value = swiper
}

let lightbox = null

onMounted(async () => {
  const { default: PhotoSwipeLightbox } =
    await import('photoswipe/lightbox')

  lightbox = new PhotoSwipeLightbox({
    pswpModule: () => import('photoswipe'),
    bgOpacity: 0.95,
  })

  lightbox.init()
})

const openGallery = async (index) => {
  if (!lightbox) return

  const slides = await Promise.all(
    images.value.map((src) => {
      return new Promise((resolve, reject) => {
        const image = new Image()

        image.onload = () => {
          resolve({
            src,
            width: image.naturalWidth,
            height: image.naturalHeight,
            alt: product.value.title,
          })
        }

        image.onerror = reject
        image.src = src
      })
    }),
  ).catch(() => null)

  if (!slides || !lightbox) return

  lightbox.loadAndOpen(index, slides)
}

onBeforeUnmount(() => {
  lightbox?.destroy()
  lightbox = null
})

const formatPrice = (value) =>
  currencyStore.formatPrice(value)

</script>

<template>

    <p v-if="status === 'pending'">Загружаем товар…</p>

    <p v-else-if="error">
    Не удалось загрузить товар.
    </p>

    <section v-else-if="product" class="product">
        <nav class="product__breadcrumbs" aria-label="Breadcrumbs">
            <NuxtLink to="/">Home</NuxtLink>
            <span aria-hidden="true">/</span>
            <NuxtLink :to="{ path: '/', query: { category: product.category } }">{{ categoryName }}</NuxtLink>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{{ product.title }}</span>
        </nav>
  
        <div class="product__content">
            <div class="product__gallery" :class="{ '--single': images.length <= 1 }" @dragstart.prevent>
                <Swiper
                :key="product.id"
                :modules="[A11y, Thumbs]"
                :thumbs="{
                    swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
                }"
                :slides-per-view="1"
                rewind
                class="product__slider"
                @swiper="syncSlider"
                @slide-change="syncSlider"
                @before-destroy="mainSwiper = null"
                >
                    <SwiperSlide
                        v-for="(image, index) in images"
                        :key="image"
                    >
                        <NuxtPicture
                        :src="image"
                        :alt="`${product.title}, photo ${index + 1}`"
                        format="avif"
                        width="437"
                        height="437"
                        fit="contain"
                        sizes="sm:100vw md:50vw lg:437px"
                        class="product__image"
                        role="button"
                        tabindex="0"
                        :aria-label="`Open photo ${index + 1}`"
                        @click="openGallery(index)"
                        @keydown.enter.prevent="openGallery(index)"
                        @keydown.space.prevent="openGallery(index)"
                        />
                    </SwiperSlide>
                    <template #container-end>
                        <template v-if="images.length > 1">
                            <UiButton
                                variant="icon"
                                class="product__navigation product__navigation--previous"
                                aria-label="Previous photo"
                                title="Previous photo"
                                @click="mainSwiper?.slidePrev()"
                            >
                                <img :src="previousArrow" width="176" height="176" alt="" />
                            </UiButton>
                            <UiButton
                                variant="icon"
                                class="product__navigation product__navigation--next"
                                aria-label="Next photo"
                                title="Next photo"
                                @click="mainSwiper?.slideNext()"
                            >
                                <img :src="nextArrow" width="176" height="176" alt="" />
                            </UiButton>
                        </template>
                    </template>
                </Swiper>
                <Swiper
                    v-if="images.length > 1"
                    :key="`thumbs-${product.id}`"
                    :modules="[Thumbs, A11y]"
                    :slides-per-view="'auto'"
                    :space-between="16"
                    center-insufficient-slides
                    watch-slides-progress
                    class="product__thumbs"
                    @swiper="setThumbsSwiper"
                    @before-destroy="thumbsSwiper = null"
                >
                    <SwiperSlide
                        v-for="(image, index) in images"
                        :key="image"
                        class="product__thumb-slide"
                    >
                        <UiButton
                        variant="icon"
                        class="product__thumb"
                        :aria-pressed="activeIndex === index"
                        :aria-label="`Show photo ${index + 1}`"
                        >
                        <NuxtPicture
                            :src="image"
                            :alt="`${product.title}, photo ${index + 1}`"
                            format="avif"
                            sizes="100px"
                        />
                        </UiButton>
                    </SwiperSlide>
                </Swiper>
            </div>

            <div class="product__info">
                <p class="product__category">{{ categoryName }}</p>
                <h1 class="product__title">{{ product.title }}</h1>

                <p class="product__description">
                    {{ product.description }}
                </p>

                <dl class="product__specs">
                    <div class="product__spec">
                        <dt>Type</dt>
                        <span class="product__spec-line" aria-hidden="true"></span>
                        <dd>{{ categoryName }}</dd>
                    </div>
                    <div v-if="product.brand" class="product__spec">
                        <dt>Brand</dt>
                        <span class="product__spec-line" aria-hidden="true"></span>
                        <dd>{{ product.brand }}</dd>
                    </div>

                    <div v-if="product.sku" class="product__spec">
                        <dt>SKU</dt>
                        <span class="product__spec-line" aria-hidden="true"></span>
                        <dd>{{ product.sku }}</dd>
                    </div>
                </dl>
                <div class="product__purchase">
                    <div class="product__prices">
                        <div v-if="product.discountPercentage > 0" class="product__price-top">
                            <span class="product__old-price">
                                {{ formatPrice(product.price) }}
                            </span>

                            <span class="product__discount">
                                -{{ product.discountPercentage }}%
                            </span>
                        </div>

                        <strong class="product__price">
                        {{ formatPrice(finalPrice) }}
                        </strong>
                    </div>
                    <div class="product__actions">
                        <UiButton
                            variant="purchase"
                            class="product__add-to-cart --fill"
                            :disabled="!canAddToCart(product)"
                            @click="addToCart(product)"
                        >
                            <Icon name="icons:cart" width="26" height="32" />
                            <span>Add to Cart</span>
                        </UiButton>
                        <UiButton
                            variant="icon"
                            class="product__favorite --fill"
                            :class="{ '--selected': isFavorite(product.id) }"
                            :aria-pressed="isFavorite(product.id)"
                            :aria-label="isFavorite(product.id)
                            ? 'Remove from favorites'
                            : 'Add to favorites'"
                            @click="toggleFavorite(product)"
                        >
                            <Icon name="icons:favorites" width="32" height="29" />
                        </UiButton>
                    </div>
                </div>
            </div>
        </div>


    </section>
  
    <p v-else>Товар не найден</p>
  </template>

<style scoped lang="scss" src="./product.scss"></style>
