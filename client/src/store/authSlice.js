import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, {
  getErrorMessage,
  refreshAccessToken,
  setAccessToken,
} from "../api/client";
import { loadCart, mergeGuestCart } from "./cartSlice";

// Runs once when the app starts. If the refresh cookie is still valid
// the user stays logged in after a page reload.
export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, { dispatch }) => {
    let user = null;
    try {
      await refreshAccessToken();
      const response = await api.get("/auth/me");
      user = response.data;
    } catch {
      user = null;
    }
    dispatch(loadCart(Boolean(user)));
    return user;
  }
);

// mode is "login" or "register", both answer with the user and a token
export const signIn = createAsyncThunk(
  "auth/signIn",
  async ({ mode, email, password, name }, { dispatch, rejectWithValue }) => {
    try {
      const body = mode === "login" ? { email, password } : { email, password, name };
      const response = await api.post(`/auth/${mode}`, body);
      setAccessToken(response.data.accessToken);
      await dispatch(mergeGuestCart());
      return response.data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const signOut = createAsyncThunk("auth/signOut", async (_, { dispatch }) => {
  await api.post("/auth/logout").catch(() => {});
  setAccessToken(null);
  dispatch(loadCart(false));
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    isReady: false,
    isLoading: false,
    error: null,
    isAuthModalOpen: false,
    isAccountModalOpen: false,
  },
  reducers: {
    openAuthModal(state) {
      state.isAuthModalOpen = true;
      state.error = null;
    },
    closeAuthModal(state) {
      state.isAuthModalOpen = false;
    },
    openAccountModal(state) {
      state.isAccountModalOpen = true;
    },
    closeAccountModal(state) {
      state.isAccountModalOpen = false;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isReady = true;
      })
      .addCase(signIn.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isLoading = false;
        state.isAuthModalOpen = false;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null;
        state.isAccountModalOpen = false;
      });
  },
});

export const {
  openAuthModal,
  closeAuthModal,
  openAccountModal,
  closeAccountModal,
  clearAuthError,
} = authSlice.actions;

export default authSlice.reducer;
