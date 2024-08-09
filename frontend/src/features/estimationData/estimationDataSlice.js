import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { testThunk } from './testThunk';
import { trainThunk } from './trainThunk';
import { toast } from 'react-toastify';
const initialState = {
    t1 : 1,
    t2 : 2,
    t3 : 3,
    t4 : 4,
    t5 : 5,
    t6 : 6,
    n_estimators : 30,
    max_depth : 30,
    loss : 'quantile',
    learning_rate : 0.5,
    criterion : 'friedman_mse',
    parsedData: [],
    isTraining: false,
    isTesting: false,
    selectedInputHeaders : [],
    selectedOutputHeaders : [],
    trainingPlot : null
}

export const testData = createAsyncThunk('estimationData/test',testThunk);
export const trainData = createAsyncThunk('estimationData/train',trainThunk);

const estimationDataSlice = createSlice({
    name: 'estimationData',
    initialState,
    reducers: {
        handleChange: (state, {payload: {name,value}}) => {
            state[name] = value;
          },
    },
    extraReducers: (builder) => {
        builder
        .addCase(testData.fulfilled, (state, {payload}) => {
            state.isTesting = false
            console.log("payload = ",payload)
            state.parsedData = payload
        })
        .addCase(testData.rejected, (state,{payload}) => {
            state.isTesting = false
            console.log(payload)
            toast.error("Server Error.")
        })
        .addCase(testData.pending, (state, {payload}) => {
            state.isTesting = true
            console.log(payload)
        })
        .addCase(trainData.pending, (state) => {
            state.isTraining = true
        })
        .addCase(trainData.fulfilled, (state, {payload}) => {
            state.isTraining = false
            console.log(payload)
            state.trainingPlot = payload
        })
        .addCase(trainData.rejected, (state,{payload}) => {
            state.isTraining = false
            console.log(payload)
            toast.error("Please Enter Correct Parameters.")
        })
    }
})

export default estimationDataSlice.reducer 
export const {handleChange} = estimationDataSlice.actions