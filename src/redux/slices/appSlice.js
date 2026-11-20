import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  loading: false,
  error: null,
  user: null,
  outfits: [],
  trends: [],
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
    setUser(state, action) {
      state.user = action.payload;
    },
    // Stores the signed-in account: { uid, email, name }.
    // If a later update for the same account has no name, the name already stored is kept.
    setSessionUser(state, action) {
      const { uid, email, name } = action.payload;
      const sameAccount = state.user?.uid === uid;
      state.user = {
        uid,
        email: email || null,
        name: (name || (sameAccount ? state.user.name : '') || '').trim(),
      };
    },
    clearUser(state) {
      state.user = null;
    },
    setOutfits(state, action) {
      state.outfits = action.payload;
    },
    addOutfit(state, action) {
      state.outfits.push(action.payload);
    },
    removeOutfit(state, action) {
      state.outfits = state.outfits.filter((outfit) => outfit.id !== action.payload);
    },
    setTrends(state, action) {
      state.trends = action.payload;
    },
  },
});

export const {
  setLoading,
  setError,
  clearError,
  setUser,
  setSessionUser,
  clearUser,
  setOutfits,
  addOutfit,
  removeOutfit,
  setTrends,
} = appSlice.actions;

export default appSlice.reducer;
