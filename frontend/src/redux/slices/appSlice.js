// App-wide Redux state: loading, error, signed-in user, outfits and trends.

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
    // Shows or hides the loading state
    setLoading(state, action) {
      state.loading = action.payload;
    },
    // Stores an error message
    setError(state, action) {
      state.error = action.payload;
    },
    // Clears the error
    clearError(state) {
      state.error = null;
    },
    // Replaces the stored user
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
    // Removes the user (on sign out)
    clearUser(state) {
      state.user = null;
    },
    // Replaces the outfit list
    setOutfits(state, action) {
      state.outfits = action.payload;
    },
    // Adds one outfit
    addOutfit(state, action) {
      state.outfits.push(action.payload);
    },
    // Removes one outfit by id
    removeOutfit(state, action) {
      state.outfits = state.outfits.filter((outfit) => outfit.id !== action.payload);
    },
    // Replaces the trend list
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
