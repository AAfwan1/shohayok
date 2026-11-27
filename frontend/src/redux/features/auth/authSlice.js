
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { setUser, clearUser } from "../user/userSlice";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function authRequest(endpoint, body, method = "POST") {
  const response = await fetch(`${API_URL}/api/auth/${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || "Unable to process your request. Please try again."
    );
  }

  return data;
}

// REGISTER
export const registerAccount = createAsyncThunk(
  "auth/registerAccount",
  async (formData, { rejectWithValue }) => {
    try {
      return await authRequest("register", formData);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// VERIFY EMAIL
export const verifyRegistrationEmail = createAsyncThunk(
  "auth/verifyRegistrationEmail",
  async ({ email, code }, { rejectWithValue }) => {
    try {
      return await authRequest("verify-email", { email, code });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// LOGIN
export const loginAccount = createAsyncThunk(
  "auth/loginAccount",
  async (credentials, { rejectWithValue, dispatch }) => {
    try {
      const data = await authRequest("login", credentials);

      if (data.data?.user) {
        dispatch(setUser(data.data.user));
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// REQUEST PASSWORD RESET CODE
export const requestPasswordReset = createAsyncThunk(
  "auth/requestPasswordReset",
  async ({ email }, { rejectWithValue }) => {
    try {
      return await authRequest("forgot-password", { email });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// RESET PASSWORD
export const resetAccountPassword = createAsyncThunk(
  "auth/resetAccountPassword",
  async (formData, { rejectWithValue }) => {
    try {
      return await authRequest("reset-password", formData);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// LOGOUT
export const logoutAccount = createAsyncThunk(
  "auth/logoutAccount",
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const data = await authRequest("logout");
      dispatch(clearUser());
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// GET CURRENT USER
export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const data = await authRequest("me", null, "GET");

      if (data.data?.user) {
        dispatch(setUser(data.data.user));
      }

      return data;
    } catch (error) {
      dispatch(clearUser());
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  registration: {
    name: "",
    username: "",
    phone: "",
    email: "",
    code: "",
  },

  codeSent: false,

  registerStatus: "idle",
  verifyStatus: "idle",
  loginStatus: "idle",
  forgotStatus: "idle",
  resetStatus: "idle",
  logoutStatus: "idle",
  currentUserStatus: "idle",

  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    updateRegistrationField: (state, action) => {
      const { name, value } = action.payload;

      if (name in state.registration) {
        state.registration[name] = value;
      }
    },

    resetRegistration: (state) => {
      state.registration = { ...initialState.registration };
      state.codeSent = false;
      state.registerStatus = "idle";
      state.verifyStatus = "idle";
      state.error = null;
    },

    clearAuthError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // REGISTER
      .addCase(registerAccount.pending, (state) => {
        state.registerStatus = "loading";
        state.error = null;
      })
      .addCase(registerAccount.fulfilled, (state) => {
        state.registerStatus = "succeeded";
        state.codeSent = true;
      })
      .addCase(registerAccount.rejected, (state, action) => {
        state.registerStatus = "failed";
        state.error = action.payload;
      })

      // VERIFY EMAIL
      .addCase(verifyRegistrationEmail.pending, (state) => {
        state.verifyStatus = "loading";
        state.error = null;
      })
      .addCase(verifyRegistrationEmail.fulfilled, (state) => {
        state.verifyStatus = "succeeded";
      })
      .addCase(verifyRegistrationEmail.rejected, (state, action) => {
        state.verifyStatus = "failed";
        state.error = action.payload;
      })

      // LOGIN
      .addCase(loginAccount.pending, (state) => {
        state.loginStatus = "loading";
        state.error = null;
      })
      .addCase(loginAccount.fulfilled, (state) => {
        state.loginStatus = "succeeded";
      })
      .addCase(loginAccount.rejected, (state, action) => {
        state.loginStatus = "failed";
        state.error = action.payload;
      })

      // FORGOT PASSWORD
      .addCase(requestPasswordReset.pending, (state) => {
        state.forgotStatus = "loading";
        state.error = null;
      })
      .addCase(requestPasswordReset.fulfilled, (state) => {
        state.forgotStatus = "succeeded";
      })
      .addCase(requestPasswordReset.rejected, (state, action) => {
        state.forgotStatus = "failed";
        state.error = action.payload;
      })

      // RESET PASSWORD
      .addCase(resetAccountPassword.pending, (state) => {
        state.resetStatus = "loading";
        state.error = null;
      })
      .addCase(resetAccountPassword.fulfilled, (state) => {
        state.resetStatus = "succeeded";
      })
      .addCase(resetAccountPassword.rejected, (state, action) => {
        state.resetStatus = "failed";
        state.error = action.payload;
      })

      // LOGOUT
      .addCase(logoutAccount.pending, (state) => {
        state.logoutStatus = "loading";
      })
      .addCase(logoutAccount.fulfilled, (state) => {
        state.logoutStatus = "succeeded";
        state.loginStatus = "idle";
      })
      .addCase(logoutAccount.rejected, (state, action) => {
        state.logoutStatus = "failed";
        state.error = action.payload;
      })

      // CURRENT USER
      .addCase(getCurrentUser.pending, (state) => {
        state.currentUserStatus = "loading";
      })
      .addCase(getCurrentUser.fulfilled, (state) => {
        state.currentUserStatus = "succeeded";
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.currentUserStatus = "failed";
      });
  },
});

export const {
  updateRegistrationField,
  resetRegistration,
  clearAuthError,
} = authSlice.actions;

export default authSlice.reducer;
