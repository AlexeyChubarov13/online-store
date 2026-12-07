<script setup>
import { useCartStore } from '~/stores/cart'
import { useCurrencyStore } from '~/stores/currency'
import cartRemoveIcon from '~/assets/icons/cart-remove.svg?url'

const props = defineProps({ line: { type: Object, required: true } })
const cartStore = useCartStore()
const currencyStore = useCurrencyStore()

const changeQuantity = (event) => {
  cartStore.setQuantity(props.line.product.id, event.target.valueAsNumber)
  event.target.value = cartStore.quantityFor(props.line.product.id)
}
</script>

<template>
  <article class="cart-item">
    <NuxtLink :to="`/product/${line.product.id}`" class="cart-item__image-link">
      <NuxtPicture
        :src="line.product.thumbnail"
        :alt="line.product.title"
        format="avif"
        width="180"
        height="120"
        fit="contain"
        sizes="180px"
        class="cart-item__image"
      />
    </NuxtLink>
    <div class="cart-item__body">
      <div class="cart-item__heading">
        <NuxtLink :to="`/product/${line.product.id}`" class="cart-item__title">
          {{ line.product.title }}
        </NuxtLink>
        <UiButton
          variant="icon"
          class="cart-item__remove"
          :aria-label="`Remove ${line.product.title} from cart`"
          title="Remove from cart"
          @click="cartStore.removeProduct(line.product.id)"
        >
          <img :src="cartRemoveIcon" width="18" height="18" alt="" />
        </UiButton>
      </div>
      <div class="cart-item__details">
        <div class="cart-item__prices">
          <div v-if="line.discount" class="cart-item__price-top">
            <s>{{ currencyStore.formatPrice(line.product.price) }}</s>
            <span>-{{ line.discount }}%</span>
          </div>
          <strong>{{ currencyStore.formatPrice(line.unitPrice) }}</strong>
        </div>
        <div class="cart-item__quantity" role="group" :aria-label="`Quantity of ${line.product.title}`">
          <UiButton
            variant="icon"
            :disabled="line.quantity <= 1"
            aria-label="Decrease quantity"
            title="Decrease quantity"
            @click="cartStore.setQuantity(line.product.id, line.quantity - 1)"
          >
            <Icon name="lucide:minus" size="16" />
          </UiButton>
          <input
            type="number"
            min="1"
            :max="line.maxQuantity"
            step="1"
            :value="line.quantity"
            :aria-label="`Quantity of ${line.product.title}`"
            @change="changeQuantity"
          />
          <UiButton
            variant="icon"
            :disabled="line.quantity >= line.maxQuantity"
            aria-label="Increase quantity"
            title="Increase quantity"
            @click="cartStore.setQuantity(line.product.id, line.quantity + 1)"
          >
            <Icon name="lucide:plus" size="16" />
          </UiButton>
        </div>
        <div class="cart-item__total">
          <span>Total:</span>
          <strong>{{ currencyStore.formatPrice(line.lineTotal) }}</strong>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss" src="./item.scss"></style>
