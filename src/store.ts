import { configureStore, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const API = "https://to-dos-api.softclub.tj/api/todos";
const USERS = "https://to-dos-api.softclub.tj/api/users";

export const getList = createAsyncThunk("todo/getList", async () => {
  const res = await axios.get(API);
  return res.data?.data || [];
});

export const getUserList = createAsyncThunk("todo/getUserList", async () => {
  const res = await axios.get(USERS);
  const data = Array.isArray(res.data?.data) ? res.data.data : res.data || [];
  return Array.isArray(data) ? data : [];
});

export const createItem = createAsyncThunk("todo/createItem", async (body: any) => {
  const form = new FormData();
  form.append("Name", body.title);
  form.append("Description", body.desc || "Todo");
  form.append("IsCompleted", "false");
  form.append("UserId", body.userId);
  if (body.file) {
    form.append("Images", body.file);
  }
  await axios.post(API, form);
});

export const editItem = createAsyncThunk("todo/editItem", async (body: any) => {
  await axios.put(`${API}/${body.id}`, {
    id: body.id,
    name: body.title,
    description: body.desc || "Todo",
    isCompleted: body.isCompleted ?? false,
    priority: body.priority || "medium",
    dueDate: body.dueDate || null,
    userId: body.userId,
  });
});

export const removeItem = createAsyncThunk("todo/removeItem", async (id: any) => {
  await axios.delete(`${API}/${id}`);
});

const todoSlice = createSlice({
  name: "todo",
  initialState: {
    list: [] as any[],
    users: [] as any[],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getList.fulfilled, (state, action) => {
        state.list = action.payload;
      })
      .addCase(getUserList.fulfilled, (state, action) => {
        state.users = action.payload;
      });
  },
});

const todoReducer = todoSlice.reducer;

export const store = configureStore({
  reducer: {
    todo: todoReducer,
  },
});