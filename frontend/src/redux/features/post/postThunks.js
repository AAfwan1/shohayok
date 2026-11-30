
import { createAsyncThunk } from "@reduxjs/toolkit";
import { createPost } from "@/lib/postApi";

export const createPostThunk = createAsyncThunk(
  "post/createPost",
  async (postData, { rejectWithValue }) => {
    try {
      const result = await createPost(postData);
      return result?.post || result;
    } catch (error) {
      return rejectWithValue(
        error.message || "Unable to submit your post."
      );
    }
  }
);
