import { createSlice } from "@reduxjs/toolkit";
import { FETCH_STATUS } from "../../src/constants/fetchConstraints";

const initialState = {
  items: [],
  fetchStatus: FETCH_STATUS.INITIAL,
  error: "",
};

const userSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    setUserFetchStatus: (state, action) => {
      state.fetchStatus = action.payload;
    },
    setUserError: (state, action) => {
      state.error = action.payload;
      if (action.payload) {
        state.fetchStatus = FETCH_STATUS.FAILURE;
      }
    },
    setUsers: (state, action) => {
      state.items = action.payload;
      state.error = "";
      state.fetchStatus = FETCH_STATUS.SUCCESS;
    },
    addUser: (state, action) => {
      state.items = [action.payload, ...state.items];
      state.fetchStatus = FETCH_STATUS.SUCCESS;
    },
    clearUsers: (state) => {
      state.items = [];
      state.error = "";
      state.fetchStatus = FETCH_STATUS.INITIAL;
    },
  },
});

export const { setUserFetchStatus, setUserError, setUsers, addUser, clearUsers } = userSlice.actions;

export default userSlice.reducer;
