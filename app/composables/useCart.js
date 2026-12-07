import { useCartStore } from '~/stores/cart'

export const useCart = () => {
  const cartStore = useCartStore()
  const { removeFavorite } = useFavorites()

  const addToCart = (product) => {
    if (cartStore.addProduct(product)) removeFavorite(product.id)
  }

  const canAddToCart = (product) => !Number.isFinite(product.stock) ||
    cartStore.quantityFor(product.id) < product.stock

  return { cartStore, addToCart, canAddToCart }
}
