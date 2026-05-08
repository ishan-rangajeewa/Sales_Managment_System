import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import itemApi from '../api/itemApi';

export const fetchItems = createAsyncThunk(
  'items/fetchAll',
  async (activeOnly = true, { rejectWithValue }) => {
    try {
      const response = await itemApi.getAll(activeOnly);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const itemSlice = createSlice({
  name: 'items',
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItems.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default itemSlice.reducer;
