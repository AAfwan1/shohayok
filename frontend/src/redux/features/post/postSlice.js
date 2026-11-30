
import { createSlice } from "@reduxjs/toolkit";
import { createPostThunk } from "./postThunks";

const initialState = {
  status: "idle",
  error: null,
  createdPost: null,
};

const postSlice = createSlice({
  name: "post",
  initialState,
  reducers: {
    resetPostState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(createPostThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.createdPost = null;
      })
      .addCase(createPostThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.createdPost = action.payload;
      })
      .addCase(createPostThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unable to create post.";
      });
  },
});

export const { resetPostState } = postSlice.actions;
export default postSlice.reducer;
