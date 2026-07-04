import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchSalesOrders = createAsyncThunk(
  'salesOrders/fetchSalesOrders',
  async () => {
    const response = await api.get('/salesorders');
    return response.data;
  }
);

export const fetchSalesOrderById = createAsyncThunk(
  'salesOrders/fetchSalesOrderById',
  async (id) => {
    const response = await api.get(`/salesorders/${id}`);
    return response.data;
  }
);

export const createSalesOrder = createAsyncThunk(
  'salesOrders/createSalesOrder',
  async (orderData) => {
    const response = await api.post('/salesorders', orderData);
    return response.data;
  }
);

export const updateSalesOrder = createAsyncThunk(
  'salesOrders/updateSalesOrder',
  async ({ id, orderData }) => {
    await api.put(`/salesorders/${id}`, orderData);
    return { id, ...orderData };
  }
);

const salesOrdersSlice = createSlice({
  name: 'salesOrders',
  initialState: {
    list: [],
    currentOrder: null,
    status: 'idle',
    error: null,
  },
  reducers: {
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSalesOrders.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchSalesOrders.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchSalesOrders.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(fetchSalesOrderById.fulfilled, (state, action) => {
        state.currentOrder = action.payload;
      })
      .addCase(createSalesOrder.fulfilled, (state, action) => {
        state.list.push(action.payload);
      });
  },
});

export const { clearCurrentOrder } = salesOrdersSlice.actions;
export default salesOrdersSlice.reducer;