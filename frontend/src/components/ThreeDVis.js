import React, { useState, useEffect, useMemo } from "react";
import Plot from "react-plotly.js";
import convexhull from "convex-hull";
import { useSelector } from "react-redux";

// ----- Helper Functions -----
const isZeroVector = (v, epsilon = 1e-6) =>
  v.every((val) => Math.abs(val) < epsilon);

const crossProduct = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const normalize = (v) => {
  const mag = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  return v.map((x) => x / (mag || 1));
};

const dot = (a, b) => a.reduce((s, ai, i) => s + ai * b[i], 0);

const areCollinear = (points) => {
  if (points.length < 3) return true;
  const A = points[0];
  const B = points[1];
  const AB = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
  for (let i = 2; i < points.length; i++) {
    const P = points[i];
    const AP = [P[0] - A[0], P[1] - A[1], P[2] - A[2]];
    const cp = crossProduct(AP, AB);
    if (!isZeroVector(cp)) return false;
  }
  return true;
};

function processCluster(points) {
  if (points.length < 4) return { points: [], faces: [] };
  try {
    const hull = convexhull(points);
    const hullIndices = [...new Set(hull.flat())];
    const hullVertices = hullIndices.map((i) => points[i]);
    const indexMap = new Map();
    hullIndices.forEach((originalIdx, newIdx) =>
      indexMap.set(originalIdx, newIdx)
    );
    const remappedHull = hull.map(([i, j, k]) => [
      indexMap.get(i),
      indexMap.get(j),
      indexMap.get(k),
    ]);
    return { points: hullVertices, faces: remappedHull };
  } catch (e) {
    console.error("Error computing convex hull:", e);
    return { points: [], faces: [] };
  }
}

// const colors = ["#FF5555", "#55FF55", "#5555FF"];

// const colors = [
//   "#FF5555", // Red
//   "#55FF55", // Green
//   "#5555FF", // Blue
//   "#FFAA00", // Orange
//   "#AA00FF", // Purple
//   "#00AAAA", // Teal
//   "#FF00AA", // Pink
//   "#AAAA00", // Olive
//   "#00AAFF", // Sky Blue
//   "#AA5500", // Brown
//   "#555555", // Gray
// ];

const colors = [
  "#FF6B6B", // Bright Red
  "#6BCB77", // Mint Green
  "#4D96FF", // Sky Blue
  "#FFD93D", // Soft Yellow
  "#FF6F91", // Pinkish
  "#6A4C93", // Purple
  "#38B6FF", // Light Blue
  "#FF9F1C", // Orange
  "#9DFF00", // Lime
  "#F15BB5", // Rose
  "#00F5D4", // Aqua
];



// ----- Main Component -----
const ThreeDVis = () => {
  // Get CSV files and test mode flag from Redux store.
  const { csvFile, csvTrainingFile, csvTestFile, isTestMode } = useSelector(
    (store) => store.estimationData
  );
  const activeCsvFile = isTestMode ? csvTestFile : csvTrainingFile;

  // Main state variables.
  const [currentZ, setCurrentZ] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [hullData, setHullData] = useState([]);
  const [globalHullData, setGlobalHullData] = useState(null);
  const [xRange, setXRange] = useState([-10, 10]);
  const [yRange, setYRange] = useState([-10, 10]);
  const [zRange, setZRange] = useState([-10, 10]);
  const [modalOpenZ, setModalOpenZ] = useState(false);
  const [modalOpenX, setModalOpenX] = useState(false);
  const [modalOpenY, setModalOpenY] = useState(false);
  const [slicePoints, setSlicePoints] = useState([]);
  const [sliceZ, setSliceZ] = useState(currentZ);
  const [sliceX, setSliceX] = useState(currentX);
  const [sliceY, setSliceY] = useState(currentY);
  const [camera, setCamera] = useState({ eye: { x: 1.5, y: 1.5, z: 1.5 } });
  const [hasSlicedZ, setHasSlicedZ] = useState(false);
  const [hasSlicedX, setHasSlicedX] = useState(false);
  const [hasSlicedY, setHasSlicedY] = useState(false);


  // State for detailed view modal (sidebar double-click)
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedHole, setSelectedHole] = useState(null);

  // ----- CSV Processing -----
  useEffect(() => {
    if (!activeCsvFile) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const csvText = e.target.result;
      const lines = csvText.split("\n").filter((line) => line.trim() !== "");
      if (lines.length < 2) {
        console.log("CSV has insufficient data.");
        return;
      }
      const headers = lines[0].split(",").map((h) => h.trim());
      const holeidIdx = headers.indexOf("holeid");
      const xIdx = headers.indexOf("X");
      const yIdx = headers.indexOf("Y");
      const zIdx = headers.indexOf("Z");
      const gradex = headers.indexOf("GRADE");
      if (holeidIdx === -1 || xIdx === -1 || yIdx === -1 || zIdx === -1) {
        console.log("Required headers missing:", {
          holeidIdx,
          xIdx,
          yIdx,
          zIdx,
          gradex,
        });
        return;
      }
      const clustersObj = {};
      for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(",").map((item) => item.trim());
        if (row.length !== headers.length) continue;
        const holeid = row[holeidIdx];
        const x = parseFloat(row[xIdx]);
        const y = parseFloat(row[yIdx]);
        const z = parseFloat(row[zIdx]);
        const grade = parseFloat(row[gradex]);
        if (isNaN(x) || isNaN(y) || isNaN(z)) continue;
        if (!clustersObj[holeid]) clustersObj[holeid] = [];
        clustersObj[holeid].push([x, y, z, grade]);
      }
      console.log("Parsed clusters:", clustersObj);
      Object.entries(clustersObj).forEach(([holeid, points]) => {
        console.log(
          `Hole ${holeid}: ${
            areCollinear(points) ? "collinear" : "not collinear"
          }`
        );
      });
      const clusterKeys = Object.keys(clustersObj);
      const individualHulls = clusterKeys.map((holeid, idx) => {
        const clusterPoints = clustersObj[holeid];
        const processed = processCluster(clusterPoints);
        const color = colors[idx % colors.length];
        return {
          originalPoints: clusterPoints,
          ...processed,
          color,
          name: holeid,
          showPointsOnly:processed.points.length === 0,
        };
      });
      const allGlobalPoints = clusterKeys.flatMap((key) => clustersObj[key]);
      const globalProcessed = processCluster(allGlobalPoints);
      if (isTestMode) {
        setHullData(individualHulls);
        setGlobalHullData({
          ...globalProcessed,
          color: "#AAAAAA",
          opacity: 0.3,
        });
      } else {
        // const limitedHulls = individualHulls.slice(
        //   0,
        //   Math.ceil(individualHulls.length / 2)
        // );
        // setHullData(limitedHulls);
        setHullData(individualHulls);
        setGlobalHullData({
          ...globalProcessed,
          color: "#ffcf70",
          opacity: 0.5,
        });
      }
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity,
        minZ = Infinity,
        maxZ = -Infinity;
      allGlobalPoints.forEach((p) => {
        minX = Math.min(minX, p[0]);
        maxX = Math.max(maxX, p[0]);
        minY = Math.min(minY, p[1]);
        maxY = Math.max(maxY, p[1]);
        minZ = Math.min(minZ, p[2]);
        maxZ = Math.max(maxZ, p[2]);
      });
      setXRange([minX - 1, maxX + 1]);
      setYRange([minY - 1, maxY + 1]);
      setZRange([minZ - 1, maxZ + 1]);
      setCurrentZ((minZ + maxZ) / 2);
      setSliceZ((minZ + maxZ) / 2);
      setCurrentX((minX + maxX) / 2);
      setSliceX((minX + maxX) / 2);
      setCurrentY((minY + maxY) / 2);
      setSliceY((minY + maxY) / 2);
    };
    reader.readAsText(activeCsvFile);
  }, [activeCsvFile, isTestMode]);

  // ----- Slicing by Z Plane -----
  // Slice the model at a given Z value.
  const handleSliceZ = (zVal) => {
    const targetZ =
      zVal !== undefined && !isNaN(zVal)
        ? zVal
        : isNaN(sliceZ)
        ? currentZ
        : sliceZ;
    let sliced = [];
    hullData.forEach((cluster) => {
      cluster.originalPoints.forEach((p) => {
        if (Math.abs(p[2] - targetZ) < 1) {
          sliced.push({
            x: p[0],
            y: p[1],
            cluster: cluster.name,
            color: cluster.color,
          });
        }
      });
    });
    console.log(`Slicing at Z = ${targetZ}, found ${sliced.length} points`);
    setSlicePoints(sliced);
  };

  const handleSliceX = (xVal) => {
    const targetX =
      xVal !== undefined && !isNaN(xVal)
        ? xVal
        : isNaN(sliceX)
        ? currentX
        : sliceX;
    let sliced = [];
    hullData.forEach((cluster) => {
      cluster.originalPoints.forEach((p) => {
        if (Math.abs(p[0] - targetX) < 1) {
          sliced.push({
            z: p[2],
            y: p[1],
            cluster: cluster.name,
            color: cluster.color,
          });
        }
      });
    });
    console.log(`Slicing at X = ${targetX}, found ${sliced.length} points`);
    setSlicePoints(sliced);
  };

  const handleSliceY = (yVal) => {
    const targetY =
      yVal !== undefined && !isNaN(yVal)
        ? yVal
        : isNaN(sliceY)
        ? currentY
        : sliceY;
    let sliced = [];
    hullData.forEach((cluster) => {
      cluster.originalPoints.forEach((p) => {
        if (Math.abs(p[2] - targetY) < 1) {
          sliced.push({
            x: p[0],
            z: p[2],
            cluster: cluster.name,
            color: cluster.color,
          });
        }
      });
    });
    console.log(`Slicing at Y = ${targetY}, found ${sliced.length} points`);
    setSlicePoints(sliced);
  };

  // Compute axis ranges for a set of points.
  const getDetailRanges = (points) => {
    if (points.length === 0) return { x: [-1, 1], y: [-1, 1], z: [-1, 1] };
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const zs = points.map((p) => p[2]);
    return {
      x: [Math.min(...xs) - 1, Math.max(...xs) + 1],
      y: [Math.min(...ys) - 1, Math.max(...ys) + 1],
      z: [Math.min(...zs) - 1, Math.max(...zs) + 1],
    };
  };

  // ----- 3D Plot Traces -----
  const traces = useMemo(() => {
    // Helper: create a mesh trace from a hull.
    const createMeshTrace = (
      hull,
      color,
      name,
      opacity,
      showBelowOnly = true
    ) => {
      if (!hull?.points?.length || !hull?.faces?.length) return null;
      const filteredFaces = showBelowOnly
        ? hull.faces.filter(
            ([i, j, k]) =>
              hull.points[i][2] <= currentZ &&
              hull.points[j][2] <= currentZ &&
              hull.points[k][2] <= currentZ
          )
        : hull.faces;
      return {
        type: "mesh3d",
        x: hull.points.map((p) => p[0]),
        y: hull.points.map((p) => p[1]),
        z: hull.points.map((p) => p[2]),
        i: filteredFaces.map((f) => f[0]),
        j: filteredFaces.map((f) => f[1]),
        k: filteredFaces.map((f) => f[2]),
        color,
        opacity,
        name,
        flatshading: true,
      };
    };

    // Mesh traces for each cluster.
    const meshTraces = hullData.map((hull) =>
      createMeshTrace(hull, hull.color, hull.name + " hull", 0.7)
    );
    // Scatter traces for points.
    const scatterTraces = hullData.map((hull) => ({
      type: "scatter3d",
      mode: "markers",
      x: hull.originalPoints.map((p) => p[0]),
      y: hull.originalPoints.map((p) => p[1]),
      z: hull.originalPoints.map((p) => p[2]),
      marker: {
        size: 3,
        color: hull.color,
        opacity: 0.8,
        line: { width: 0 },
      },
      hovertemplate:
        "Hole: " +
        hull.name +
        "<br>X: %{x}<br>Y: %{y}<br>Z: %{z}<extra></extra>",
      name: `${hull.name} points`,
    }));
    // Global hull trace.
    const globalTrace = createMeshTrace(
      globalHullData,
      globalHullData?.color,
      "Global Hull",
      globalHullData?.opacity,
      false
    );
    return [...meshTraces, globalTrace, ...scatterTraces].filter(Boolean);
  }, [hullData, globalHullData, currentZ]);

  // ----- Sidebar for Detailed View -----
  const handleSideNameDoubleClick = (holeid) => {
    const selected = hullData.find((h) => h.name === holeid);
    if (selected) {
      setSelectedHole(selected);
      setDetailModalOpen(true);
    }
  };

  // ----- Overlay Style -----
  const overlayStyle = {
    position: "absolute",
    bottom: "10px",
    left: "10px",
    backgroundColor: "rgba(0,0,0,0.7)",
    color: "#fff",
    padding: "10px",
    borderRadius: "4px",
    zIndex: 10,
  };

  return (
    <div style={{ display: "flex" , backgroundColor: "black"}}>
      {/* Sidebar */}
      <div
        style={{
          marginTop: "150px",
          width: "200px",
          padding: "10px",
          backgroundColor: "#333",
          color: "#fff",
        }}>
        <h4>Holes</h4>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {hullData.map((hull) => (
            <li
              key={hull.name}
              style={{
                padding: "5px",
                cursor: "pointer",
                borderBottom: "1px solid #555",
              }}
              onDoubleClick={() => handleSideNameDoubleClick(hull.name)}
              title="Double-click to view details">
              {hull.name}
            </li>
          ))}
        </ul>
      </div>

      {/* Main 3D Plot */}
      <div style={{ flexGrow: 1, position: "relative", padding: "10px" , backgroundColor: "black"}}>
        <h3 style={{ color: "#fff" }}>
          {isTestMode ? "Test Visualization" : "Training Visualization"}
        </h3>
        <div style={{ margin: "20px 0" }}>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() =>{ 
                setSlicePoints([]);
                setHasSlicedZ(false);
                setHasSlicedX(false);
                setHasSlicedY(false);
                setModalOpenX(true);
                }}
              style={{
                padding: "8px 12px",
                cursor: "pointer",
              }}
            >
              Show Slice Options for X-Axis
            </button>

            <button
              onClick={() => {
                setSlicePoints([]);
                setHasSlicedZ(false);
                setHasSlicedX(false);
                setHasSlicedY(false);
                setModalOpenY(true);
                }}
              style={{
                padding: "8px 12px",
                cursor: "pointer",
              }}
            >
              Show Slice Options for Y-Axis
            </button>

            <button
              onClick={() => {
                setSlicePoints([]);
                setHasSlicedZ(false);
                setHasSlicedX(false);
                setHasSlicedY(false);
                setModalOpenZ(true);
                }}
              style={{
                padding: "8px 12px",
                cursor: "pointer",
              }}
            >
              Show Slice Options for Z-Axis
            </button>
          </div>
        </div>

        <Plot
          data={traces}
          onRelayout={(eventData) => {
            if (eventData["scene.camera"]) {
              setCamera(eventData["scene.camera"]);
            }
          }}
          layout={{
            title: `3D Clusters from CSV Data (${
              isTestMode ? "Test" : "Training"
            })`,
            margin: { l: 0, r: 0, b: 0, t: 30 },
            scene: {
              aspectmode: "manual",
              aspectratio: { x: 1.5, y: 1, z: 2 },
              xaxis: {
                title: "X",
                range: xRange,
                gridcolor: "#444",
                zerolinecolor: "#444",
              },
              yaxis: {
                title: "Y",
                range: yRange,
                gridcolor: "#444",
                zerolinecolor: "#444",
              },
              zaxis: {
                title: "Z",
                range: zRange,
                gridcolor: "#444",
                zerolinecolor: "#444",
              },
              camera: camera,
              bgcolor: "#111",
            },
            paper_bgcolor: "#222",
            font: { color: "#fff" },
            uirevision: "fixed",
          }}
          config={{ responsive: true, displaylogo: false }}
          style={{ width: "100%", height: "80vh" }}
          useResizeHandler={true}
        />
        {/* <div style={overlayStyle}>
          <div>Use the slider to adjust Z.</div>
        </div> */}
      </div>

      {/* Slice Modal */}
      {modalOpenZ && (
        <div style={modalStyle}>
          <div style={modalContentStyle}>
            <button
              style={closeButtonStyle}
              onClick={() => setModalOpenZ(false)}>
              Close
            </button>
            <h4 style={{ color: "#fff" }}>Slice Options</h4>
            <div style={{ marginBottom: "10px", color: "#fff" }}>
            <label
            style={{ display: "block", marginBottom: "10px", color: "#fff" }}>
            Z-axis Cutting Plane: {currentZ.toFixed(2)}
            <input
              type="range"
              min={zRange[0]}
              max={zRange[1]}
              step={(zRange[1] - zRange[0]) / 100}
              value={currentZ}
              onChange={(e) =>
              {
                const newZ = parseFloat(e.target.value);
                console.log("e :: ", newZ);
                setCurrentZ(newZ);
                setSliceZ(newZ);
                // setHasSliced(false);
                handleSliceZ(sliceZ);
                setHasSlicedZ(true);
              }
              }
              style={{ width: "100%", marginTop: "10px" }}
            />
            <div style={{ textAlign: "center", margin: "0 0 10px", fontWeight: "bold" }}>
          OR
        </div>
          </label>
              <label>
                Enter Z coordinate:{" "}
                <input
                  type="number"
                  value={sliceZ}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setSliceZ(isNaN(val) ? currentZ : val);
                    setCurrentZ(isNaN(val) ? sliceZ : val);
                    // setHasSliced(false);
                    handleSliceZ(sliceZ);
                setHasSlicedZ(true);
                  }}
                  style={{ marginLeft: "10px", padding: "5px" }}
                />
              </label>
            </div>
            {/* <button
              onClick={() => {
                handleSliceZ(sliceZ);
                setHasSlicedZ(true);
                setHasSlicedX(false);
                setHasSlicedY(false);
              }}
              style={{
                marginTop: "10px",
                marginBottom: "10px",
                padding: "8px 12px",
                cursor: "pointer",
              }}>
              Cut
            </button> */}
            <p style={{ color: "#fff" }}>
            {hasSlicedZ
          ? `Slicing at Z = ${sliceZ.toFixed(2)}, Found ${slicePoints.length} points`
          : ``}
            </p>
            {hasSlicedZ ?? slicePoints.length > 0 ? (
              <Plot
                data={[
                  {
                    type: "scatter",
                    mode: "markers",
                    x: slicePoints.map((pt) => pt.x),
                    y: slicePoints.map((pt) => pt.y),
                    marker: {
                      size: 6,
                      color: slicePoints.map((pt) => pt.color),
                    },
                    text: slicePoints.map((pt) => pt.cluster),
                  },
                ]}
                layout={{
                  title: `Points on Plane Z = ${sliceZ.toFixed(2)}`,
                  xaxis: { title: "X" },
                  yaxis: { title: "Y" },
                  paper_bgcolor: "#222",
                  plot_bgcolor: "#111",
                  font: { color: "#fff" },
                }}
                style={{ width: "100%", height: "400px" }}
                config={{ responsive: true, displaylogo: false }}
              />
            ) : (
              <p style={{ color: "#fff" }}>{hasSlicedZ ? `No points found on this plane.` : ``}</p>
            )}
          </div>
        </div>
      )}

      {modalOpenX && (
        <div style={modalStyle}>
          <div style={modalContentStyle}>
            <button
              style={closeButtonStyle}
              onClick={() => setModalOpenX(false)}>
              Close
            </button>
            <h4 style={{ color: "#fff" }}>Slice Options</h4>
            <div style={{ marginBottom: "10px", color: "#fff" }}>
            <label
            style={{ display: "block", marginBottom: "10px", color: "#fff" }}>
            X-axis Cutting Plane: {currentX.toFixed(2)}
            <input
              type="range"
              min={xRange[0]}
              max={xRange[1]}
              step={(xRange[1] - xRange[0]) / 100}
              value={currentX}
              onChange={(e) =>
              {
                const newX = parseFloat(e.target.value);
                console.log("e :: ", newX);
                setCurrentX(newX);
                setSliceX(newX);
                // setHasSliced(false);
                handleSliceX(sliceX);
                setHasSlicedX(true);
              }
              }
              style={{ width: "100%", marginTop: "10px" }}
            />
            <div style={{ textAlign: "center", margin: "0 0 10px", fontWeight: "bold" }}>
          OR
        </div>
          </label>
              <label>
                Enter X coordinate:{" "}
                <input
                  type="number"
                  value={sliceX}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setSliceX(isNaN(val) ? currentX : val);
                    setCurrentX(isNaN(val) ? sliceX : val);
                    // setHasSliced(false);
                    handleSliceX(sliceX);
                    
                setHasSlicedX(true);
                  }}
                  style={{ marginLeft: "10px", padding: "5px" }}
                />
              </label>
            </div>
            {/* <button
              onClick={() => {
                handleSliceX(sliceX);
                setHasSlicedX(true);
                setHasSlicedZ(false);
                setHasSlicedY(false);
              }}
              style={{
                marginTop: "10px",
                marginBottom: "10px",
                padding: "8px 12px",
                cursor: "pointer",
              }}>
              Cut
            </button> */}
            <p style={{ color: "#fff" }}>
            {hasSlicedX
          ? `Slicing at X = ${sliceX.toFixed(2)}, Found ${slicePoints.length} points`
          : `Press 'Cut' to see Cross-Section of the plane.`}
            </p>
            {hasSlicedX ?? slicePoints.length > 0 ? (
              <Plot
                data={[
                  {
                    type: "scatter",
                    mode: "markers",
                    x: slicePoints.map((pt) => pt.y),
                    y: slicePoints.map((pt) => pt.z),
                    marker: {
                      size: 6,
                      color: slicePoints.map((pt) => pt.color),
                    },
                    text: slicePoints.map((pt) => pt.cluster),
                  },
                ]}
                layout={{
                  title: `Points on Plane X = ${sliceX.toFixed(2)}`,
                  xaxis: { title: "Y" },
                  yaxis: { title: "Z" },
                  paper_bgcolor: "#222",
                  plot_bgcolor: "#111",
                  font: { color: "#fff" },
                }}
                style={{ width: "100%", height: "400px" }}
                config={{ responsive: true, displaylogo: false }}
              />
            ) : (
              <p style={{ color: "#fff" }}>{hasSlicedX ? `No points found on this plane.` : ``}</p>
            )}
          </div>
        </div>
      )}

      {modalOpenY && (
        <div style={modalStyle}>
          <div style={modalContentStyle}>
            <button
              style={closeButtonStyle}
              onClick={() => setModalOpenY(false)}>
              Close
            </button>
            <h4 style={{ color: "#fff" }}>Slice Options</h4>
            <div style={{ marginBottom: "10px", color: "#fff" }}>
            <label
            style={{ display: "block", marginBottom: "10px", color: "#fff" }}>
            Y-axis Cutting Plane: {currentY.toFixed(2)}
            <input
              type="range"
              min={yRange[0]}
              max={yRange[1]}
              step={(yRange[1] - yRange[0]) / 100}
              value={currentY}
              onChange={(e) =>
              {
                const newY = parseFloat(e.target.value);
                console.log("e :: ", newY);
                setCurrentY(newY);
                setSliceY(newY);
                // setHasSliced(false);
                handleSliceY(sliceY);
                setHasSlicedY(true);
              }
              }
              style={{ width: "100%", marginTop: "10px" }}
            />
            <div style={{ textAlign: "center", margin: "0 0 10px", fontWeight: "bold" }}>
          OR
        </div>
          </label>
              <label>
                Enter Y coordinate:{" "}
                <input
                  type="number"
                  value={sliceY}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setSliceY(isNaN(val) ? currentY : val);
                    setCurrentY(isNaN(val) ? sliceY : val);
                    // setHasSliced(false);
                    handleSliceY(sliceY);
                    setHasSlicedY(true);
                  }}
                  style={{ marginLeft: "10px", padding: "5px" }}
                />
              </label>
            </div>
            {/* <button
              onClick={() => {
                handleSliceY(sliceY);
                setHasSlicedY(true);
                setHasSlicedX(false);
                setHasSlicedZ(false);
              }}
              style={{
                marginTop: "10px",
                marginBottom: "10px",
                padding: "8px 12px",
                cursor: "pointer",
              }}>
              Cut
            </button> */}
            <p style={{ color: "#fff" }}>
            {hasSlicedY
          ? `Slicing at Y = ${sliceY.toFixed(2)}, Found ${slicePoints.length} points`
          : `Press 'Cut' to see Cross-Section of the plane.`}
            </p>
            {hasSlicedY ?? slicePoints.length > 0 ? (
              <Plot
                data={[
                  {
                    type: "scatter",
                    mode: "markers",
                    x: slicePoints.map((pt) => pt.x),
                    y: slicePoints.map((pt) => pt.z),
                    marker: {
                      size: 6,
                      color: slicePoints.map((pt) => pt.color),
                    },
                    text: slicePoints.map((pt) => pt.cluster),
                  },
                ]}
                layout={{
                  title: `Points on Plane Y = ${sliceY.toFixed(2)}`,
                  xaxis: { title: "X" },
                  yaxis: { title: "Z" },
                  paper_bgcolor: "#222",
                  plot_bgcolor: "#111",
                  font: { color: "#fff" },
                }}
                style={{ width: "100%", height: "400px" }}
                config={{ responsive: true, displaylogo: false }}
              />
            ) : (
              <p style={{ color: "#fff" }}>{hasSlicedY ? `No points found on this plane.` : ``}</p>
            )}
          </div>
        </div>
      )}

      {/* Detailed View Modal for a selected hole */}
      {detailModalOpen && selectedHole && (
        <div style={modalStyle}>
          <div style={{ ...modalContentStyle, width: "90%", height: "90%" }}>
            <button
              style={closeButtonStyle}
              onClick={() => setDetailModalOpen(false)}>
              Close
            </button>
            <h3 style={{ color: "#fff" }}>
              Detailed View: {selectedHole.name}
            </h3>
            <Plot
              data={[
                {
                  type: "scatter3d",
                  mode: "markers",
                  x: selectedHole.originalPoints.map((p) => p[0]),
                  y: selectedHole.originalPoints.map((p) => p[1]),
                  z: selectedHole.originalPoints.map((p) => p[2]),
                  marker: {
                    size: 3,
                    // color: selectedHole.color,
                    color: selectedHole.originalPoints.map((p) => p[3]),
                    // opacity: 0.8,
                    colorscale: "Viridis", // Try also: "Jet", "Hot", "Portland", etc.
                    colorbar: {
                      title: "Grade",
                      thickness: 10,
                      len: 0.5,
                    },
                    cmin: Math.min(...selectedHole.originalPoints.map((p) => p[3])),
                    cmax: Math.max(...selectedHole.originalPoints.map((p) => p[3])),
                    opacity: 0.8,
                  },
                  name: "Points",
                },
                ...(selectedHole.points &&
                selectedHole.points.length > 0 &&
                selectedHole.faces &&
                selectedHole.faces.length > 0
                  ? [
                      {
                        type: "mesh3d",
                        x: selectedHole.points.map((p) => p[0]),
                        y: selectedHole.points.map((p) => p[1]),
                        z: selectedHole.points.map((p) => p[2]),
                        i: selectedHole.faces.map((f) => f[0]),
                        j: selectedHole.faces.map((f) => f[1]),
                        k: selectedHole.faces.map((f) => f[2]),
                        color: selectedHole.color,
                        opacity: 0.5,
                        name: "Convex Hull",
                        flatshading: true,
                      },
                    ]
                  : []),
              ]}
              layout={{
                title: `Hole ${selectedHole.name} Detailed View`,
                margin: { l: 0, r: 0, b: 0, t: 30 },
                scene: {
                  aspectmode: "manual",
                  aspectratio: { x: 1, y: 1, z: 1 },
                  xaxis: {
                    range: getDetailRanges(selectedHole.originalPoints).x,
                  },
                  yaxis: {
                    range: getDetailRanges(selectedHole.originalPoints).y,
                  },
                  zaxis: {
                    range: getDetailRanges(selectedHole.originalPoints).z,
                  },
                  bgcolor: "#111",
                },
                paper_bgcolor: "#222",
                font: { color: "#fff" },
                uirevision: "fixed",
                autosize: true,
              }}
              style={{ width: "100%", height: "100%" }}
              config={{ responsive: true, displaylogo: false }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// ----- Modal Style Constants -----
const modalStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  backgroundColor: "rgba(0,0,0,0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
};

const modalContentStyle = {
  backgroundColor: "#222",
  padding: "20px",
  borderRadius: "8px",
  width: "80%",
  maxWidth: "600px",
  overflowY: "auto",
  position: "relative",
};

const closeButtonStyle = {
  position: "absolute",
  top: "20px",
  right: "10px",
  backgroundColor: "#555",
  color: "#fff",
  border: "none",
  padding: "5px 10px",
  cursor: "pointer",
};

export default ThreeDVis;
