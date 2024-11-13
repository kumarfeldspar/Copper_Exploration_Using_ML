// src/features/estimationData/estimationDataSlice.js

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { testThunk } from "./testThunk"; // Import the test thunk for testing data
import { trainThunk } from "./trainThunk"; // Import the train thunk for training data
import { toast } from "react-toastify"; // Import toast for displaying notifications

// Define the initial state for the estimation data slice
const initialState = {
  // Common parameters
  model: "GBMREG", // Default selected model
  selectedInputHeaders: [], // Array to store selected input headers
  selectedOutputHeaders: [], // Array to store selected output headers
  parsedData: [], // Array to store the parsed CSV data (if needed)
  isTraining: false, // Flag to indicate if training is in progress
  isTesting: false, // Flag to indicate if testing is in progress
  trainingPlot: null, // Variable to store the training plot or result (URL)

  // GBM Parameters (if applicable)
  gbm_n_estimators: 30, // Number of estimators for GBM
  gbm_max_depth: 30, // Maximum depth for GBM
  gbm_loss: "quantile", // Loss function for GBM
  gbm_learning_rate: 0.5, // Learning rate for GBM
  gbm_criterion: "friedman_mse", // Criterion for GBM

  // GBM_MODEL Parameters
  gbm_model_n_estimators: 50, // Number of estimators for GBM_MODEL
  gbm_model_max_depth: 25, // Maximum depth for GBM_MODEL
  gbm_model_loss: "huber", // Loss function for GBM_MODEL
  gbm_model_learning_rate: 0.3, // Learning rate for GBM_MODEL
  gbm_model_criterion: "friedman_mse", // Criterion for GBM_MODEL

  // GBMREG Parameters
  gbmreg_n_estimators: 100, // Number of estimators for GBMREG
  gbmreg_max_depth: 10, // Maximum depth for GBMREG
  gbmreg_loss: "absolute_error", // Loss function for GBMREG
  gbmreg_learning_rate: 0.3, // Learning rate for GBMREG
  gbmreg_criterion: "friedman_mse", // Criterion for GBMREG

  // Random Forest Specific Parameters
  rf_n_estimators: 20, // Number of estimators for Random Forest
  rf_criterion: "squared_error",
  rf_max_depth: 20, // Maximum depth for Random Forest (null means nodes are expanded until all leaves are pure)
  rf_max_features: "sqrt", // Max features for Random Forest
  rf_bootstrap: true, // Bootstrap samples when building trees
  rf_min_samples_leaf: 1, // Minimum number of samples required to be at a leaf node
  rf_min_samples_split: 2, // Minimum number of samples required to split an internal node

  // Random Forest Testing Parameters
  rf_t1: "", // Parameter t1 for Random Forest testing
  rf_t2: "", // Parameter t2 for Random Forest testing
  rf_t3: "", // Parameter t3 for Random Forest testing
  rf_t4: "", // Parameter t4 for Random Forest testing
  rf_t5: "", // Parameter t5 for Random Forest testing
  rf_t6: "", // Parameter t6 for Random Forest testing
};

// Define async thunks for testing and training data
export const testData = createAsyncThunk("estimationData/test", testThunk);
export const trainData = createAsyncThunk("estimationData/train", trainThunk);

// Create a slice for estimation data with reducers and extra reducers
const estimationDataSlice = createSlice({
  name: "estimationData", // Name of the slice
  initialState, // Initial state defined above
  reducers: {
    // A reducer to handle changes in form input fields
    handleChange: (state, { payload: { name, value } }) => {
      state[name] = value; // Update the state with the new value for the corresponding field
    },
  },
  extraReducers: (builder) => {
    // Handle the async actions for testing data
    builder
      .addCase(testData.pending, (state) => {
        state.isTesting = true; // Set isTesting flag to true when testing is in progress
      })
      .addCase(testData.fulfilled, (state, { payload }) => {
        state.isTesting = false; // Set isTesting flag to false when testing is complete
        // print payload
        const pngFileKey = Object.keys(payload).find((key) =>
          key.endsWith(".png")
        );
        if (pngFileKey) {
          state.testPlot = payload[pngFileKey];
        }
      })
      .addCase(testData.rejected, (state, { payload }) => {
        state.isTesting = false; // Set isTesting flag to false if testing fails
        toast.error("Testing failed. Please try again."); // Display an error toast notification
      })
      // Handle the async actions for training data
      .addCase(trainData.pending, (state) => {
        state.isTraining = true; // Set isTraining flag to true when training is in progress
      })
      .addCase(trainData.fulfilled, (state, { payload }) => {
        state.isTraining = false; // Set isTraining flag to false when training is complete
        state.trainingPlot = payload; // Update trainingPlot with the blob URL
        // Optionally, handle the plot URL in the frontend as needed
      })
      .addCase(trainData.rejected, (state, { payload }) => {
        state.isTraining = false; // Set isTraining flag to false if training fails
        console.error(payload); // Log the error payload for debugging
        toast.error("Training failed. Please check your parameters."); // Display an error toast notification
      });
  },
});

export default estimationDataSlice.reducer; // Export the reducer function from the slice
export const { handleChange } = estimationDataSlice.actions; // Export the handleChange action from the slice
