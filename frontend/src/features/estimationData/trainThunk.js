import customFetch, { checkForUnauthorizedResponse } from "../../utils/axios";

export const trainThunk = async (trainingData) => {
    try {
        console.log("sending data = ", trainingData);
        const {data} = await customFetch.post('/train', trainingData, {
            responseType: 'blob'
        })
        const blob = new Blob([data]);
        const url = URL.createObjectURL(blob);
        return url;
    } catch (error) {
        return checkForUnauthorizedResponse(error.response.data.msg);
    }
}