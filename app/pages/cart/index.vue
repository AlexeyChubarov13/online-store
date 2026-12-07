<script setup>
import { storeToRefs } from 'pinia'
import { useCartStore } from '~/stores/cart'
import { useCurrencyStore } from '~/stores/currency'

const cartStore = useCartStore()
const currencyStore = useCurrencyStore()
const { lines, totalQuantity, subtotal, delivery, savings, total } = storeToRefs(cartStore)

useHead({ title: 'Shopping Cart' })
</script>

<template>
  <section class="cart">
    <nav class="cart__breadcrumbs" aria-label="Breadcrumbs">
      <NuxtLink to="/">Home</NuxtLink>
      <span aria-hidden="true">/</span>
      <span aria-current="page">Shopping Cart</span>
    </nav>
    <h1 class="cart__title">Shopping Cart</h1>

    <div v-if="lines.length" class="cart__content">
      <div class="cart__items">
        <CartItem v-for="line in lines" :key="line.product.id" :line="line" />
      </div>
      <aside class="cart__summary" aria-label="Order summary">
        <h2>Total items: {{ totalQuantity }}</h2>
        <dl class="cart__breakdown">
          <div><dt>Price:</dt><dd>{{ currencyStore.formatPrice(subtotal) }}</dd></div>
          <div><dt>Delivery:</dt><dd>+ {{ currencyStore.formatPrice(delivery) }}</dd></div>
          <div><dt>Sale:</dt><dd>- {{ currencyStore.formatPrice(savings) }}</dd></div>
        </dl>
        <dl class="cart__grand-total" aria-live="polite" aria-atomic="true">
          <div><dt>Total:</dt><dd>{{ currencyStore.formatPrice(total) }}</dd></div>
        </dl>
        <UiButton
          variant="purchase"
          class="cart__checkout"
          disabled
          title="Checkout is not connected yet"
        >Checkout</UiButton>
      </aside>
    </div>
    <div v-else class="cart__empty">
      <Icon name="icons:cart" width="26" height="32" />
      <h2>Your cart is empty</h2>
      <UiButton link to="/" variant="purchase">Continue shopping</UiButton>
    </div>
  </section>
</template>

<style scoped lang="scss" src="./cart.scss"></style>
