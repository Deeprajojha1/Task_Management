import { createSlice } from "@reduxjs/toolkit";
import { FETCH_STATUS } from "../../src/constants/fetchConstraints";

const initialState = {
  items: [],
  fetchStatus: FETCH_STATUS.INITIAL,
  error: "",
};

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setTaskFetchStatus: (state, action) => {
      state.fetchStatus = action.payload;
    },
    setTaskError: (state, action) => {
      state.error = action.payload;
      if (action.payload) {
        state.fetchStatus = FETCH_STATUS.FAILURE;
      }
    },
    setTasks: (state, action) => {
      state.items = action.payload;
      state.error = "";
      state.fetchStatus = FETCH_STATUS.SUCCESS;
    },
    addTask: (state, action) => {
      state.items = [action.payload, ...state.items];
      state.fetchStatus = FETCH_STATUS.SUCCESS;
    },
    updateTask: (state, action) => {
      state.items = state.items.map((task) =>
        (task._id || task.id) === (action.payload._id || action.payload.id)
          ? action.payload
          : task
      );
      state.fetchStatus = FETCH_STATUS.SUCCESS;
    },
    removeTask: (state, action) => {
      state.items = state.items.filter((task) => (task._id || task.id) !== action.payload);
      state.fetchStatus = FETCH_STATUS.SUCCESS;
    },
    clearTasks: (state) => {
      state.items = [];
      state.error = "";
      state.fetchStatus = FETCH_STATUS.INITIAL;
    },
  },
});

export const {
  setTaskFetchStatus,
  setTaskError,
  setTasks,
  addTask,
  updateTask,
  removeTask,
  clearTasks,
} = taskSlice.actions;

export default taskSlice.reducer;
