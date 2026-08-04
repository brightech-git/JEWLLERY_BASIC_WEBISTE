import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type AuthUser = {
  id: string;
  name: string;
};

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  allowedMenuIds: string[];
  isAuthenticated: boolean;
};

const initialState: AuthState = {
  user: null,
  token: null,
  allowedMenuIds: [],
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{
        user: AuthUser;
        token: string;
        allowedMenuIds?: string[];
      }>,
    ) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.allowedMenuIds = action.payload.allowedMenuIds ?? [];
      state.isAuthenticated = true;
    },

    clearCredentials() {
      return { ...initialState };
    },

    setAllowedMenuIds(state, action: PayloadAction<string[]>) {
      state.allowedMenuIds = action.payload;
    },
  },
});

export const { setCredentials, clearCredentials, setAllowedMenuIds } = authSlice.actions;
export default authSlice.reducer;
