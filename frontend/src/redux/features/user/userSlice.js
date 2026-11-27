
import { createSlice } from "@reduxjs/toolkit";
import {
  fetchMyProfile,
  updateMyProfile,
  fetchPublicProfile,
} from "./userThunks";

const initialState = {
  profile: null,
  publicProfile: null,
  isAuthenticated: false,
  profileStatus: "idle",
  updateStatus: "idle",
  publicProfileStatus: "idle",
  error: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,

  reducers: {
    setUser: (state, action) => {
      state.profile = action.payload;
      state.isAuthenticated = true;
    },

    updateUser: (state, action) => {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
      }
    },

    clearPublicProfile: (state) => {
      state.publicProfile = null;
      state.publicProfileStatus = "idle";
    },

    clearUser: () => initialState,
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchMyProfile.pending, (state) => {
        state.profileStatus = "loading";
        state.error = null;
      })
      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.isAuthenticated = true;
        state.profileStatus = "succeeded";
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.profileStatus = "failed";
        state.error = action.payload;
      })

      .addCase(updateMyProfile.pending, (state) => {
        state.updateStatus = "loading";
        state.error = null;
      })
      .addCase(updateMyProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.isAuthenticated = true;
        state.updateStatus = "succeeded";
      })
      .addCase(updateMyProfile.rejected, (state, action) => {
        state.updateStatus = "failed";
        state.error = action.payload;
      })

      .addCase(fetchPublicProfile.pending, (state) => {
        state.publicProfile = null;
        state.publicProfileStatus = "loading";
        state.error = null;
      })
      .addCase(fetchPublicProfile.fulfilled, (state, action) => {
        state.publicProfile = action.payload;
        state.publicProfileStatus = "succeeded";
      })
      .addCase(fetchPublicProfile.rejected, (state, action) => {
        state.publicProfile = null;
        state.publicProfileStatus = "failed";
        state.error = action.payload;
      });
  },
});

export const {
  setUser,
  updateUser,
  clearUser,
  clearPublicProfile,
} = userSlice.actions;

export default userSlice.reducer;
