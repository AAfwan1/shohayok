
import { createAsyncThunk } from "@reduxjs/toolkit";
import * as userApi from "@/lib/userApi";

export const fetchMyProfile = createAsyncThunk(
  "user/fetchMyProfile",
  async (_, { rejectWithValue }) => {
    try {
      return await userApi.getMyProfile();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateMyProfile = createAsyncThunk(
  "user/updateMyProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      return await userApi.updateMyProfile(profileData);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchPublicProfile = createAsyncThunk(
  "user/fetchPublicProfile",
  async (userId, { rejectWithValue }) => {
    try {
      return await userApi.getPublicProfile(userId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
