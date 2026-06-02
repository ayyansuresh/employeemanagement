import { configureStore } from '@reduxjs/toolkit';
import toastReducer from './features/reducers/toastReducer';
import employeeReducer from './features/reducers/employeeReducer';

export const store = configureStore({
  reducer: {
    error: toastReducer,
    employee: employeeReducer,
  },
});

