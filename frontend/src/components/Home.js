import React from "react";
import CSVDataTable from './CSVDataTable';
import { useSelector } from "react-redux";
import NavBar from "./NavBar";
import TestingForm from "./testingForm";
import TrainingForm from "./trainingForm";
import EstimationResult from "./estimationResult";
const Home = () => {
  const { parsedData } = useSelector((store) => store.estimationData)
  return (
    <div>
      <NavBar />
      <div className="form-containe">
        <TrainingForm />
        <TestingForm />

      </div>
      <EstimationResult />
      <CSVDataTable data={parsedData} />
    </div>
  );
}

export default Home