// src/features/estimationData/testThunk.js

import customFetch, { checkForUnauthorizedResponse } from "../../utils/axios";

// Asynchronous thunk function for handling the testing process
export const testThunk = async (testData, thunkAPI) => {
  try {
    // Log the testing data being sent to the server for debugging
    console.log("Sending testing data:", testData);

    // Send a POST request to the '/test' endpoint with the testing data
    // The response is expected to be in 'blob' format, typically used for binary data like files
    const { data } = await customFetch.post("/test", testData, {
      responseType: "blob", // Specify that the response is a binary large object (blob)
    });

    console.log("Received testing response:", data);

    // Create a new Blob object from the response data
    const blob = new Blob([data]);

    // Generate a URL for the Blob, which can be used to download or display the file
    const url = URL.createObjectURL(blob);

    // Return the URL so it can be used by the calling function/component
    return url;
  } catch (error) {
    // Log the error for debugging
    console.error("Testing failed:", error);

    // Handle unauthorized responses and other errors
    return checkForUnauthorizedResponse(error.response.data.msg);
  }
};
