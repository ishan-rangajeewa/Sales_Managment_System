import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import salesOrderApi from '../api/salesOrderApi';

export const fetchSalesOrders = createAsyncThunk(
  'salesOrders/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await salesOrderApi.getAll();
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const fetchSalesOrderById = createAsyncThunk(
  'salesOrders/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await salesOrderApi.getById(id);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const createSalesOrder = createAsyncThunk(
  'salesOrders/create',
  async (data, { rejectWithValue }) => {
    try {
      const response = await salesOrderApi.create(data);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const updateSalesOrder = createAsyncThunk(
  'salesOrders/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await salesOrderApi.update(id, data);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const deleteSalesOrder = createAsyncThunk(
  'salesOrders/delete',
  async (id, { rejectWithValue }) => {
    try {
      await salesOrderApi.delete(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const salesOrderSlice = createSlice({
  name: 'salesOrders',
  initialState: {
    list: [],
    current: null,
    loading: false,
    saving: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearCurrent: (state) => {
      state.current = null;
    },
    clearMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchSalesOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchSalesOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch by ID
      .addCase(fetchSalesOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchSalesOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create
      .addCase(createSalesOrder.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createSalesOrder.fulfilled, (state, action) => {
        state.saving = false;
        state.list.push(action.payload);
        state.current = action.payload;
        state.successMessage = 'Sales order created successfully!';
      })
      .addCase(createSalesOrder.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      // Update
      .addCase(updateSalesOrder.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateSalesOrder.fulfilled, (state, action) => {
        state.saving = false;
        const idx = state.list.findIndex(
          (o) => o.orderId === action.payload.orderId
        );
        if (idx !== -1) state.list[idx] = action.payload;
        state.current = action.payload;
        state.successMessage = 'Sales order updated successfully!';
      })
      .addCase(updateSalesOrder.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      // Delete
      .addCase(deleteSalesOrder.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteSalesOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.filter((o) => o.orderId !== action.payload);
        state.successMessage = 'Sales order deleted successfully!';
      })
      .addCase(deleteSalesOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrent, clearMessages } = salesOrderSlice.actions;
export default salesOrderSlice.reducer;
