import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../api/client";

// Which store this web address belongs to: its name, tagline and so on.
export const fetchStore = createAsyncThunk("catalog/fetchStore", async () => {
  const response = await api.get("/store");
  return response.data;
});

// Categories are needed on almost every page, so they are loaded once.
export const fetchCategories = createAsyncThunk("catalog/fetchCategories", async () => {
  const response = await api.get("/categories");
  return response.data;
});

const catalogSlice = createSlice({
  name: "catalog",
  initialState: {
    // shown until the real store has loaded
    store: { name: "", tagline: "", supportEmail: "" },
    categories: [],
    isLoaded: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStore.fulfilled, (state, action) => {
        state.store = action.payload;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
        state.isLoaded = true;
      })
      .addCase(fetchCategories.rejected, (state) => {
        state.isLoaded = true;
      });
  },
});

export const selectStore = (state) => state.catalog.store;

export default catalogSlice.reducer;
