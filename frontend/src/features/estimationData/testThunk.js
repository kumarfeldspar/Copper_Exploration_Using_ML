import customFetch, { checkForUnauthorizedResponse } from "../../utils/axios";

const parseCSV = (csvText) => {
  if (csvText.length === 0) {
    return;
  }
  const lines = csvText.split("\n");
  const headers = lines[0].split(",");
  const parsedData = [];

  for (let i = 1; i < lines.length; i++) {
    const currentLine = lines[i].split(",");

    if (currentLine.length === headers.length) {
      const row = {};
      for (let j = 0; j < headers.length; j++) {
        row[headers[j].trim()] = currentLine[j].trim();
      }
      parsedData.push(row);
    }
  }
  return parsedData;
};

async function getTextCSV(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const parsedData = parseCSV(e.target.result);
      return resolve(parsedData);
    };
    reader.onerror = (e) => {
      return reject(e)
    }
    reader.readAsText(blob);
  })
}

export const testThunk = async (testData) => {
  try {
    console.log('testing data: ', testData)
    const { data } = await customFetch.post('/test', testData, { responseType: 'blob' })
    const blob = new Blob([data]);
    return await getTextCSV(blob)
  } catch (error) {
    console.log("ttt = ", error);
    return checkForUnauthorizedResponse(error.response.data.msg);
  }
}