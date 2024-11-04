import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import FormRow from "./FormRow";
import Wrapper from "../Wrappers/ParametersForm";
import {
  handleChange,
  testData,
} from "../features/estimationData/estimationDataSlice";
import { toast } from "react-toastify";
import MultiSelectDropdown from "./multiselectDropdown";
import FormRowSelect from "./FormRowSelect";

const TestingForm = () => {
  const dispatch = useDispatch();

  const {
    model,
    selectedInputHeaders,
    selectedOutputHeaders,
    isTesting,
    rf_t1,
    rf_t2,
    rf_t3,
    rf_t4,
    rf_t5,
    rf_t6,
  } = useSelector((store) => store.estimationData);

  const [csvFile, setCSVFile] = useState(null);
  const [csvData, setCSVData] = useState("");
  const [headersList, setHeadersList] = useState([]);

  const modelList = ["GBMREG", "GBM_MODEL", "RandomForest"];

  const modelTestParameters = {
    RandomForest: [
      { name: "rf_t1", label: "t1", type: "number" },
      { name: "rf_t2", label: "t2", type: "number" },
      { name: "rf_t3", label: "t3", type: "number" },
      { name: "rf_t4", label: "t4", type: "number" },
      { name: "rf_t5", label: "t5", type: "number" },
      { name: "rf_t6", label: "t6", type: "number" },
    ],
    GBMREG: [],
    GBM_MODEL: [],
  };

  const handleInput = (e) => {
    const name = e.target.name;
    let value = e.target.value;

    if (name.startsWith("rf_t")) {
      value = parseFloat(value);
      if (isNaN(value)) {
        value = "";
      }
    }

    dispatch(handleChange({ name, value }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    setCSVFile(file);

    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const csvText = e.target.result;
        setCSVData(csvText);

        const lines = csvText.split("\n");
        const headers = lines[0].split(",").map((header) => header.trim());
        setHeadersList(headers);
      };
      reader.readAsText(file);
    }
  };

  const parseCSV = (csvText, type) => {
    if (csvText.length === 0) {
      toast.error("CSV file is empty.");
      return;
    }

    const lines = csvText.split("\n");
    const headers = lines[0].split(",");
    const parsedData = [];

    const startIndex = type === "Head" ? 1 : Math.max(1, lines.length - 11);
    const endIndex =
      type === "Head" ? Math.min(11, lines.length) : lines.length;

    for (let i = startIndex; i < endIndex; i++) {
      const currentLine = lines[i].split(",");

      if (currentLine.length === headers.length) {
        const row = {};
        for (let j = 0; j < headers.length; j++) {
          row[headers[j].trim()] = currentLine[j].trim();
        }
        parsedData.push(row);
      }
    }

    dispatch(handleChange({ name: "parsedData", value: parsedData }));
    toast.success(`Displayed ${type} of CSV file.`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !selectedInputHeaders.length ||
      !selectedOutputHeaders.length ||
      !csvFile ||
      !model
    ) {
      toast.error("Please enter all required fields.");
      return;
    }

    let modelTestParams = {};

    if (model === "RandomForest") {
      modelTestParams = {
        rf_t1,
        rf_t2,
        rf_t3,
        rf_t4,
        rf_t5,
        rf_t6,
      };

      for (let param in modelTestParams) {
        if (
          modelTestParams[param] === undefined ||
          modelTestParams[param] === "" ||
          isNaN(modelTestParams[param])
        ) {
          toast.error(`Please provide a valid value for ${param}.`);
          return;
        }
      }
    }

    const formData = new FormData();
    formData.append("model", model);
    formData.append("selectedInputHeaders", selectedInputHeaders.join(","));
    formData.append("selectedOutputHeaders", selectedOutputHeaders.join(","));
    formData.append("csvData", csvFile);

    for (let key in modelTestParams) {
      formData.append(key, modelTestParams[key]);
    }

    dispatch(testData(formData))
      .unwrap()
      .then((fileUrls) => {
        console.log(fileUrls);

        // Iterate over each file in the fileUrls object
        Object.entries(fileUrls).forEach(([filename, fileUrl]) => {
          // Create an anchor element for each file
          const link = document.createElement("a");
          link.href = fileUrl;
          link.setAttribute("download", filename); // Set the filename for the download
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link); // Remove the link element after triggering download
        });

        toast.success("Testing completed successfully.");
      })
      .catch((error) => {
        toast.error(`Testing failed: ${error.result}`);
      });
  };

  return (
    <Wrapper>
      <form className="form form-row">
        <h3>Testing Data</h3>
        <FormRow
          name="CSV File"
          type="file"
          handleChange={handleFileChange}
          acceptFormat=".csv"
        />

        <div className="btn-container">
          {csvFile && (
            <>
              <button
                type="button"
                className="btn"
                onClick={() => parseCSV(csvData, "Head")}>
                Display Head
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => parseCSV(csvData, "Tail")}>
                Display Tail
              </button>
            </>
          )}
        </div>

        <div className="form-center">
          <MultiSelectDropdown
            name="Input Parameters"
            options={headersList}
            targetList="selectedInputHeaders"
            onChange={(targetList, headers) =>
              dispatch(handleChange({ name: targetList, value: headers }))
            }
          />

          <MultiSelectDropdown
            name="Output Parameters"
            options={headersList}
            targetList="selectedOutputHeaders"
            onChange={(targetList, headers) =>
              dispatch(handleChange({ name: targetList, value: headers }))
            }
          />

          <FormRowSelect
            labelText="Select Model"
            name="model"
            value={model}
            list={modelList}
            handleChange={handleInput}
          />

          {modelTestParameters[model].map((param) => (
            <FormRow
              key={param.name}
              type={param.type}
              name={param.name}
              labelText={param.label}
              value={eval(param.name)}
              handleChange={handleInput}
            />
          ))}
        </div>

        <button type="submit" className="btn btn-block" onClick={handleSubmit}>
          {isTesting ? "Testing..." : "Test"}
        </button>
      </form>
    </Wrapper>
  );
};

export default TestingForm;
