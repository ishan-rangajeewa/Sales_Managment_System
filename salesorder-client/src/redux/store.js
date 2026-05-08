import { configureStore } from "@reduxjs/toolkit";
import clientReducer from "./clientSlice";
import itemReducer from "./itemSlice";
import salesOrderReducer from "./salesOrderSlice";

export const store = configureStore({
  reducer: {
    clients: clientReducer,
    items: itemReducer,
    salesOrders: salesOrderReducer,
  },
});