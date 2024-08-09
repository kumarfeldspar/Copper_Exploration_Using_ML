import { configureStore } from "@reduxjs/toolkit";
import estimationDataSlice from "./features/estimationData/estimationDataSlice";

export const store = configureStore({
    reducer: {
        estimationData: estimationDataSlice
    }
})