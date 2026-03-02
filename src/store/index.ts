import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import checkoutReducer from "./checkoutSlice";
import productReducer from "./productSlice";
import wompiReducer from "./wompiSlice";

const persistConfig = {
  key: "wompi_checkout",
  storage,
};

const persistedReducer = persistReducer<ReturnType<typeof checkoutReducer>>(
  persistConfig,
  checkoutReducer,
);

export const store = configureStore({
  reducer: {
    checkout: persistedReducer,
    products: productReducer,
    wompi: wompiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "persist/PERSIST",
          "persist/REHYDRATE",
          "persist/REGISTER",
        ],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
