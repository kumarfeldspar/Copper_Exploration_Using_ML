// // Purpose: Display the Training plot image in a React component.

// // Import the useSelector hook from the React-Redux library. This hook allows
// // you to extract data from the Redux store's state.
// import { useSelector } from "react-redux";

// // Import the Wrapper component, which is likely a styled container for the component's layout.
// import Wrapper from "../Wrappers/ParametersForm";

// // Define the EstimationResult functional component.
// const EstimationResult = () => {
//   // Use the useSelector hook to retrieve the trainingPlot data from the Redux store.
//   // The trainingPlot is expected to be part of the estimationData slice of the store's state.
//   const { trainingPlot } = useSelector((store) => store.estimationData);

//   // If trainingPlot is not available (i.e., it's undefined or null), return null.
//   // This prevents rendering the component until the data is available.
//   if (!trainingPlot) {
//     return null; // Image data not available yet
//   }

//   // If trainingPlot is available, render the component with the following structure.

//   const downloadPlotFile = () => {
//     const element = document.createElement("a");
//     element.href = trainingPlot;
//     element.download = "TrainingPlot" + Date.now() + ".jpg";
//     document.body.appendChild(element); // Required for this to work in FireFox
//     element.click();
// }
//   return (
//     <Wrapper>
//       {/* Main container for the form and the plot */}
//       <div className="form form-row form-container">
//         <h3>Training Plot</h3>
//         {/* Center the image within the form */}
//         <div className="training-plot">
//           {/* Display the training plot image using the src attribute to bind the trainingPlot data */}
//           <img
//             src={trainingPlot}
//             alt="Training Plot"
//             className="resized-image"
//           />

//         <div className="btnDiv">
//             <button
//               type="button"
//               className="btn"
//               onClick={downloadPlotFile}
//               value="download">
//               Download
//             </button>
//         </div>
//         </div>
//       </div>
//     </Wrapper>
//   );
// };

// // Export the EstimationResult component as the default export of the module.
// export default EstimationResult;
// import React, { useState } from "react";
// import { useSelector } from "react-redux";
// import Wrapper from "../Wrappers/ParametersForm";

// // The EstimationResult component displays either the training or test plot based on user interaction
// const EstimationResult = () => {
//   // Extract trainingPlot and testPlot from the Redux store's estimationData slice
//   const { trainingPlot, testPlot } = useSelector(
//     (store) => store.estimationData
//   );

//   // useState hook to manage which plot is currently displayed
//   const [showTestPlot, setShowTestPlot] = useState(false);

//   // If neither plot is available, don't render anything
//   if (!trainingPlot && !testPlot) {
//     return null; // No plots available yet
//   }

//   // Handlers to toggle between training and test plots
//   const handleShowTraining = () => setShowTestPlot(false);
//   const handleShowTest = () => setShowTestPlot(true);

//   // Determine which plot to display based on the current state
//   const currentPlot = showTestPlot ? testPlot : trainingPlot;
//   const plotTitle = showTestPlot ? "Test Plot" : "Training Plot";

//   // If the selected plot isn't available, don't render anything
//   if (!currentPlot) {
//     return null;
//   }

//   // Function to handle downloading the current plot
//   const downloadPlotFile = () => {
//     const element = document.createElement("a");
//     element.href = currentPlot;
//     element.download = `${plotTitle.replace(" ", "")}_${Date.now()}.jpg`;
//     document.body.appendChild(element); // Required for Firefox
//     element.click();
//     document.body.removeChild(element); // Clean up
//   };

//   return (
//     <Wrapper>
//       {/* Main container for the form and the plot */}
//       <div className="form form-row form-container">
//         {/* Title indicating which plot is being displayed */}
//         <h3>{plotTitle}</h3>

//         {/* Buttons to toggle between Training and Test plots */}
//         <div className="plot-controls" style={{ marginBottom: "20px" }}>
//           <button
//             type="button"
//             onClick={handleShowTraining}
//             className={`btn ${!showTestPlot ? "active" : ""}`}
//             style={{
//               marginRight: "10px",
//               padding: "10px 20px",
//               backgroundColor: !showTestPlot ? "#007BFF" : "#6c757d",
//               color: "#fff",
//               border: "none",
//               borderRadius: "4px",
//               cursor: "pointer",
//             }}>
//             Training
//           </button>
//           <button
//             type="button"
//             onClick={handleShowTest}
//             className={`btn ${showTestPlot ? "active" : ""}`}
//             style={{
//               padding: "10px 20px",
//               backgroundColor: showTestPlot ? "#007BFF" : "#6c757d",
//               color: "#fff",
//               border: "none",
//               borderRadius: "4px",
//               cursor: "pointer",
//             }}>
//             Test
//           </button>
//         </div>

//         {/* Container for the plot image and download button */}
//         <div className="plot-container" style={{ textAlign: "center" }}>
//           {/* Display the selected plot */}
//           <img
//             src={currentPlot}
//             alt={plotTitle}
//             className="resized-image"
//             style={{ maxWidth: "100%", height: "auto", marginBottom: "20px" }}
//           />

//           {/* Download button for the current plot */}
//           <div className="btnDiv">
//             <button
//               type="button"
//               className="btn"
//               onClick={downloadPlotFile}
//               style={{
//                 padding: "10px 20px",
//                 backgroundColor: "#28a745",
//                 color: "#fff",
//                 border: "none",
//                 borderRadius: "4px",
//                 cursor: "pointer",
//               }}>
//               Download
//             </button>
//           </div>
//         </div>
//       </div>
//     </Wrapper>
//   );
// };

// export default EstimationResult;

import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import Wrapper from "../Wrappers/ParametersForm";
// import { use } from "bcrypt/promises";

// The EstimationResult component displays either the training or test plot based on user interaction
const EstimationResult = () => {
  // Extract trainingPlot and testPlot from the Redux store's estimationData slice
  const { trainingPlot, testPlot } = useSelector(
    (store) => store.estimationData
  );

  // State to manage which plot is currently displayed
  const [showTestPlot, setShowTestPlot] = useState(false);

  // State to hold the current plot URL based on selection
  const [currentPlot, setCurrentPlot] = useState(trainingPlot);

  useEffect(() => {
    if (showTestPlot && testPlot) {
      setCurrentPlot(testPlot);
    } else {
      setCurrentPlot(trainingPlot);
    }
  }, [showTestPlot, trainingPlot, testPlot]);

  // Effect to update `currentPlot` based on `showTestPlot` and plot availability
  useEffect(() => {
    if (showTestPlot && testPlot) {
      setCurrentPlot(testPlot);
    } else {
      setCurrentPlot(trainingPlot);
    }
  }, [showTestPlot, trainingPlot, testPlot]);

  // Handlers to toggle between training and test plots
  const handleShowTraining = () => setShowTestPlot(false);
  const handleShowTest = () => setShowTestPlot(true);

  // Function to handle downloading the current plot
  const downloadPlotFile = () => {
    const element = document.createElement("a");
    element.href = currentPlot;
    element.download = `${
      showTestPlot ? "TestPlot" : "TrainingPlot"
    }_${Date.now()}.jpg`;
    document.body.appendChild(element); // Required for Firefox
    element.click();
    document.body.removeChild(element); // Clean up
  };

  // Prevent rendering if no plot is available
  if (!currentPlot) return null;

  return (
    <Wrapper>
      {/* Main container for the form and the plot */}
      <div className="form form-row form-container">
        {/* Title indicating which plot is being displayed */}
        <h3>{showTestPlot ? "Test Plot" : "Training Plot"}</h3>

        {/* Buttons to toggle between Training and Test plots */}
        <div className="plot-controls" style={{ marginBottom: "20px" }}>
          <button
            type="button"
            onClick={handleShowTraining}
            className={`btn ${!showTestPlot ? "active" : ""}`}
            style={{
              marginRight: "10px",
              padding: "10px 20px",
              backgroundColor: !showTestPlot ? "#007BFF" : "#6c757d",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}>
            Training
          </button>
          <button
            type="button"
            onClick={handleShowTest}
            className={`btn ${showTestPlot ? "active" : ""}`}
            style={{
              padding: "10px 20px",
              backgroundColor: showTestPlot ? "#007BFF" : "#6c757d",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}>
            Test
          </button>
        </div>

        {/* Container for the plot image and download button */}
        <div className="plot-container" style={{ textAlign: "center" }}>
          {/* Display the selected plot */}
          <img
            src={currentPlot}
            alt={showTestPlot ? "Test Plot" : "Training Plot"}
            className="resized-image"
            style={{ maxWidth: "100%", height: "auto", marginBottom: "20px" }}
          />

          {/* Download button for the current plot */}
          <div className="btnDiv">
            <button
              type="button"
              className="btn"
              onClick={downloadPlotFile}
              style={{
                padding: "10px 20px",
                backgroundColor: "#28a745",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}>
              Download
            </button>
          </div>
        </div>
      </div>
    </Wrapper>
  );
};

export default EstimationResult;

