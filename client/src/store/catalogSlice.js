import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../api/client";

// Categories are needed on almost every page, so they are loaded once.
export const fetchCategories = createAsyncThunk("catalog/fetchCategories", async () => {
  const response = await api.get("/categories");
  return response.data;
});

const catalogSlice = createSlice({
  name: "catalog",
  initialState: {
    categories: [],
    isLoaded: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
        state.isLoaded = true;
      })
      .addCase(fetchCategories.rejected, (state) => {
        state.isLoaded = true;
      });
  },
});

export default catalogSlice.reducer;
