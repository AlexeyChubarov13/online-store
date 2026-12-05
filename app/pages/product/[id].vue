<script setup>

import { Swiper, SwiperSlide } from 'swiper/vue'
import { Navigation, A11y, Thumbs } from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/thumbs'
import 'photoswipe/style.css'

const route = useRoute()

const { data: product, error, status } = await useFetch(
  () => `https://dummyjson.com/products/${route.params.id}`
)

const { isFavorite, toggleFavorite } = useFavorites()

const images = computed(() => {
  const item = product.value

  if (!item) return []

  return item.images?.length ? item.images : [item.thumbnail]
})

const thumbsSwiper = shallowRef(null)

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

const finalPrice = computed(() => {
  if (!product.value) return 0

  const { price, discountPercentage } = product.value

  return price * (1 - discountPercentage / 100)
})

const formatPrice = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)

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
            <span aria-current="page">{{ product.title }}</span>
        </nav>
  
        <div class="product__content">
            <div class="product__gallery" @dragstart.prevent>
                <Swiper
                :key="product.id"
                :modules="[Navigation, A11y, Thumbs]"
                :thumbs="{
                    swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
                }"
                :slides-per-view="1"
                :navigation="images.length > 1"
                class="product__slider"
                >
                    <SwiperSlide
                        v-for="(image, index) in images"
                        :key="image"
                    >
                        <NuxtPicture
                        :src="image"
                        :alt="`${product.title}, photo ${index + 1}`"
                        format="avif"
                        sizes="sm:100vw md:50vw lg:600px"
                        class="product__image"
                        role="button"
                        tabindex="0"
                        :aria-label="`Open photo ${index + 1}`"
                        @click="openGallery(index)"
                        @keydown.enter.prevent="openGallery(index)"
                        @keydown.space.prevent="openGallery(index)"
                        />
                    </SwiperSlide>
                </Swiper>
                <Swiper
                    v-if="images.length > 1"
                    :key="`thumbs-${product.id}`"
                    :modules="[Thumbs, A11y]"
                    :slides-per-view="'auto'"
                    :space-between="12"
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
                        :aria-label="`Show photo ${index + 1}`"
                        >
                        <NuxtPicture
                            :src="image"
                            :alt="`${product.title}, photo ${index + 1}`"
                            format="avif"
                            sizes="72px"
                        />
                        </UiButton>
                    </SwiperSlide>
                </Swiper>
            </div>

            <div class="product__info">
                <h1 class="product__title">{{ product.title }}</h1>

                <p class="product__description">
                    {{ product.description }}
                </p>

                <dl class="product__specs">
                    <div v-if="product.brand" class="product__spec">
                        <dt>Brand</dt>
                        <dd>{{ product.brand }}</dd>
                    </div>

                    <div v-if="product.sku" class="product__spec">
                        <dt>SKU</dt>
                        <dd>{{ product.sku }}</dd>
                    </div>
                </dl>
                <div class="product__purchase">
                    <div class="product__prices">
                        <div class="product__price-top">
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
                        <UiButton variant="purchase" class="--fill">
                            <Icon name="icons:cart" size="20" />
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
                            <Icon name="icons:favorites" size="20" />
                        </UiButton>
                    </div>
                </div>
            </div>
        </div>


    </section>
  
    <p v-else>Товар не найден</p>
  </template>

<style scoped lang="scss" src="./product.scss"></style>
