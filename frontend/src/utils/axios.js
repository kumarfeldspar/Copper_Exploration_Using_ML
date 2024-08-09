import axios from "axios";

const customFetch = axios.create({
    baseURL: 'http://127.0.0.1:8001'
})

export const checkForUnauthorizedResponse = (error, thunkAPI) => {
    return thunkAPI.rejectWithValue(error.response.data.msg);
  };

export default customFetch;