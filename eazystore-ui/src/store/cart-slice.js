import { createSlice } from "@reduxjs/toolkit";

const initialCart = JSON.parse(localStorage.getItem("cart")) || [];

const cartSlice = createSlice({
  name: "cart",
  initialState: initialCart,
  reducers: {
    // addToCart() is not a normal function; it is a Redux action creator:
    // const addToCart = (payload) => ({ type: 'cart/addToCart', payload })
    addToCart(state, action) {
      const { product, quantity } = action.payload;
      const existingItem = state.find(
        (item) => item.productId === product.productId
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        // Ensure we include the images array when adding to cart
        const cartItem = {
          ...product,
          quantity,
          // Preserve the images array if it exists
          images: product.images || [],
          // For backward compatibility, keep imageUrl as the first image or empty string
          imageUrl: product.images && product.images.length > 0 
            ? `data:image/jpeg;base64,${product.images[0]}`
            : ''
        };
        state.push(cartItem);
      }
    },
    removeFromCart(state, action) {
      const { productId } = action.payload;
      return state.filter((item) => item.productId !== productId);
    },
    clearCart() {
      return [];
    },
  },
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;

export const selectCartItems = (state) => state.cart;

export const selectTotalQuantity = (state) =>
  Array.isArray(state.cart)
    ? state.cart.reduce((acc, item) => acc + item.quantity, 0)
    : 0;

export const selectTotalPrice = (state) =>
  Array.isArray(state.cart)
    ? state.cart.reduce((acc, item) => acc + item.quantity * item.price, 0)
    : 0;
