import { useCartStore } from '~/stores/cart'

export default defineNuxtPlugin(async () => {
  const favoriteIds = useCookie('favorite-ids', {
    default: () => [],
    maxAge: 60 * 60 * 24 * 30,
    sameSite: 'lax',
    path: '/',
  })

  const cartItems = useCookie('cart-items', {
    default: () => [],
    maxAge: 60 * 60 * 24 * 30,
    sameSite: 'lax',
    path: '/',
  })

  const { favorites } = useFavorites()
  const cartStore = useCartStore()
  const config = useRuntimeConfig()

  const savedIds = Array.isArray(favoriteIds.value)
    ? [...new Set(favoriteIds.value)].filter(
        id => Number.isInteger(id) && id > 0,
      )
    : []

  const savedCart = Array.isArray(cartItems.value)
    ? [...new Map(cartItems.value.filter(item =>
        item && Number.isInteger(item.id) && item.id > 0 &&
        Number.isInteger(item.quantity) && item.quantity > 0,
      ).map(item => [item.id, item])).values()]
    : []

  const fetchProduct = (id) =>
    $fetch(`${config.public.productsApiUrl.replace(/\/+$/, '')}/${id}`)
      .catch(() => null)

  const [products, cartProducts] = await Promise.all([
    Promise.all(savedIds.map(fetchProduct)),
    Promise.all(savedCart.map(item => fetchProduct(item.id))),
  ])

  favorites.value = products.filter(product => product !== null)

  cartStore.items = []
  cartProducts.forEach((product, index) => {
    if (cartStore.addProduct(product)) {
      cartStore.setQuantity(product.id, savedCart[index].quantity)
    }
  })

  if (import.meta.client) {
    watch(
      () => favorites.value.map(product => product.id),
      (ids) => {
        favoriteIds.value = ids
      },
    )

    watch(
      () => cartStore.items.map(({ product, quantity }) => ({ id: product.id, quantity })),
      (items) => {
        cartItems.value = items
      },
    )
  }
})
