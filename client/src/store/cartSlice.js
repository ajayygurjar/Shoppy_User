import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { getErrorMessage } from "../api/client";

// A guest keeps the cart in the browser.
// A logged in user keeps it on the server.
const GUEST_CART_KEY = "guest_cart";

function readGuestCart() {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveGuestCart(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export const loadCart = createAsyncThunk("cart/load", async (isLoggedIn) => {
  if (!isLoggedIn) return readGuestCart();
  const response = await api.get("/cart");
  return response.data.items;
});

// quantity 0 removes the product from the cart
export const changeQuantity = createAsyncThunk(
  "cart/changeQuantity",
  async ({ product, quantity }, { getState, rejectWithValue }) => {
    const { auth, cart } = getState();

    if (auth.user) {
      try {
        const response =
          quantity === 0
            ? await api.delete(`/cart/items/${product.id}`)
            : await api.put(`/cart/items/${product.id}`, { quantity });
        return response.data.items;
      } catch (error) {
        return rejectWithValue(getErrorMessage(error));
      }
    }

    const others = cart.items.filter((item) => item.product.id !== product.id);
    const items = quantity === 0 ? others : [...others, { product, quantity }];
    items.sort((a, b) => a.product.title.localeCompare(b.product.title));
    saveGuestCart(items);
    return items;
  }
);

// After login, move what the guest picked into the account's cart.
export const mergeGuestCart = createAsyncThunk("cart/mergeGuest", async () => {
  for (const item of readGuestCart()) {
    await api
      .put(`/cart/items/${item.product.id}`, { quantity: item.quantity })
      .catch(() => {});
  }
  localStorage.removeItem(GUEST_CART_KEY);
  const response = await api.get("/cart");
  return response.data.items;
});

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],
    isOpen: false,
    error: null,
  },
  reducers: {
    openCart(state) {
      state.isOpen = true;
    },
    closeCart(state) {
      state.isOpen = false;
      state.error = null;
    },
    emptyCart(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    const setItems = (state, action) => {
      state.items = action.payload;
      state.error = null;
    };
    builder
      .addCase(loadCart.fulfilled, setItems)
      .addCase(mergeGuestCart.fulfilled, setItems)
      .addCase(changeQuantity.fulfilled, setItems)
      .addCase(changeQuantity.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { openCart, closeCart, emptyCart } = cartSlice.actions;

export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartTotal = (state) =>
  state.cart.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

export const selectQuantityOf = (productId) => (state) =>
  state.cart.items.find((item) => item.product.id === productId)?.quantity || 0;

export default cartSlice.reducer;
