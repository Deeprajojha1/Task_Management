import { createSlice } from "@reduxjs/toolkit";
import { FETCH_STATUS } from "../../src/constants/fetchConstraints";

const initialState = {
  user: null,
  isAuthenticated: false,
  fetchStatus: FETCH_STATUS.PENDING,
  error: "",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthFetchStatus: (state, action) => {
      state.fetchStatus = action.payload;
    },
    setAuthError: (state, action) => {
      state.error = action.payload;
      if (action.payload) {
        state.fetchStatus = FETCH_STATUS.FAILURE;
      }
    },
    setCredentials: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.error = "";
      state.fetchStatus = FETCH_STATUS.SUCCESS;
    },
    clearCredentials: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = "";
      state.fetchStatus = FETCH_STATUS.SUCCESS;
    },
  },
});

export const { setAuthFetchStatus, setAuthError, setCredentials, clearCredentials } = authSlice.actions;

export default authSlice.reducer;
