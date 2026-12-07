<script setup>

import { storeToRefs } from 'pinia'
import { useCategoriesStore } from '~/stores/categories'

const categoriesStore = useCategoriesStore()

const { menuCategories: footerCategories } = storeToRefs(categoriesStore)

</script>

<template>
	<footer class="footer">
		<div class="footer__brand">
			<NuxtLink to="/" class="footer__logo">
  				<Icon name="icons:logo-footer" class="footer__logo-icon" />
			</NuxtLink>

			<div class="footer__phones">
				<a href="tel:+78007008573">+7 800 700-85-73</a>
				<a href="tel:+74959338573">+7 495 933-85-73</a>
			</div>

			<address class="footer__address">
				Moscow, st. B. Bronnaya, 23, building 1,<br>
				Business center “Bolshaya Bronnaya 23 bldg. 1”
			</address>
		</div>

		<nav class="footer__nav">
			<NuxtLink to="/">Home</NuxtLink>
			<NuxtLink to="/">Delivery and payment</NuxtLink>
			<NuxtLink to="/">About</NuxtLink>
			<NuxtLink to="/">Blog</NuxtLink>
			<NuxtLink to="/">Contacts</NuxtLink>
		</nav>

		<nav class="footer__catalog">
			<h2>Catalog</h2>

			<div class="footer__catalog-grid">
				<NuxtLink

					v-for="category in footerCategories"
					:key="category.slug"
					:to="{
					path: '/',
					query: category.slug ? { category: category.slug } : {},
					}"
					class="footer__catalog-link"
				>

					<Icon 
						:name="category.icon"
						class="footer__catalog-icon --fill"
						size="12"
					/>

					<span>{{ category.title }}</span>
				</NuxtLink>
			</div>
		</nav>

		<div class="footer__meta">
			<UiCurrencySelect placement="top" class="footer__currency" />

			<p>2020 © All rights reserved</p>

			<NuxtLink to="/">Privacy Policy</NuxtLink>
			<NuxtLink to="/">Public offer</NuxtLink>
			<a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">Rates by ExchangeRate-API</a>
		</div>
	</footer>
</template>

<style scoped lang="scss" src="./footer.scss"></style>
