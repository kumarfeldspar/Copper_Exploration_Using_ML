import React, { useState, useEffect, useMemo } from "react";
import Plot from "react-plotly.js";
import convexhull from "convex-hull";
import { useSelector } from "react-redux";

// Helper functions for collinearity check
const isZeroVector = (v, epsilon = 1e-6) =>
  v.every((val) => Math.abs(val) < epsilon);

const crossProduct = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const areCollinear = (points) => {
  if (points.length < 3) return true;
  const A = points[0];
  const B = points[1];
  const AB = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
  for (let i = 2; i < points.length; i++) {
    const P = points[i];
    const AP = [P[0] - A[0], P[1] - A[1], P[2] - A[2]];
    const cross = crossProduct(AP, AB);
    if (!isZeroVector(cross)) return false;
  }
  return true;
};

// Process points to compute convex hull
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

const colors = ["#FF5555", "#55FF55", "#5555FF"];

const ThreeDVis = () => {
  const { csvFile, csvTrainingFile, csvTestFile, isTestMode } = useSelector(
    (store) => store.estimationData
  );
  const activeCsvFile = isTestMode ? csvTestFile : csvTrainingFile;

  const [currentZ, setCurrentZ] = useState(0);
  const [hullData, setHullData] = useState([]);
  const [globalHullData, setGlobalHullData] = useState(null);
  const [xRange, setXRange] = useState([-10, 10]);
  const [yRange, setYRange] = useState([-10, 10]);
  const [zRange, setZRange] = useState([-10, 10]);
  const [modalOpen, setModalOpen] = useState(false);
  const [slicePoints, setSlicePoints] = useState([]);
  const [sliceZ, setSliceZ] = useState(currentZ);
  const [hoveredZ, setHoveredZ] = useState(null);
  const [camera, setCamera] = useState({ eye: { x: 1.5, y: 1.5, z: 1.5 } });

  useEffect(() => {
    if (csvTrainingFile) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target.result;
        const rows = text.split("\n").filter((line) => line.trim() !== "");
        console.log("Number of rows in csvTrainingFile:", rows.length);
      };
      reader.readAsText(csvTrainingFile);
    }
    if (csvTestFile) {
      const reader2 = new FileReader();
      reader2.onload = (e) => {
        const text = e.target.result;
        const rows = text.split("\n").filter((line) => line.trim() !== "");
        console.log("Number of rows in csvTestFile:", rows.length);
      };
      reader2.readAsText(csvTestFile);
    }
  }, [csvTrainingFile, csvTestFile]);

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
      if (holeidIdx === -1 || xIdx === -1 || yIdx === -1 || zIdx === -1) {
        console.log("Required headers missing:", {
          holeidIdx,
          xIdx,
          yIdx,
          zIdx,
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
        if (isNaN(x) || isNaN(y) || isNaN(z)) continue;
        if (!clustersObj[holeid]) clustersObj[holeid] = [];
        clustersObj[holeid].push([x, y, z]);
      }
      console.log("Parsed clusters:", clustersObj);
      Object.entries(clustersObj).forEach(([holeid, points]) => {
        if (areCollinear(points)) {
          console.log(`Points for holeid ${holeid} are collinear.`);
        } else {
          console.log(`Points for holeid ${holeid} are not collinear.`);
        }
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
        const limitedHulls = individualHulls.slice(
          0,
          Math.ceil(individualHulls.length / 2)
        );
        setHullData(limitedHulls);
        setGlobalHullData({
          ...globalProcessed,
          color: "#FFAA00",
          opacity: 0.5,
        });
      }
      let minX = Infinity,
        maxX = -Infinity;
      let minY = Infinity,
        maxY = -Infinity;
      let minZ = Infinity,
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
      setSliceZ((minZ + maxZ) / 2); // Initialize sliceZ consistently
    };
    reader.readAsText(activeCsvFile);
  }, [activeCsvFile, isTestMode]);

  const traces = useMemo(() => {
    const createTrace = (hull, color, name, opacity, showBelowOnly = true) => {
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
    const meshTraces = hullData.map((hull) =>
      createTrace(hull, hull.color, hull.name + " hull", 0.7)
    );
    const scatterTraces = hullData.map((hull) => ({
      type: "scatter3d",
      mode: "markers",
      x: hull.originalPoints.map((p) => p[0]),
      y: hull.originalPoints.map((p) => p[1]),
      z: hull.originalPoints.map((p) => p[2]),
      marker: { size: 3, color: hull.color, opacity: 0.8 },
      name: hull.name + " points",
    }));
    const globalTrace = createTrace(
      globalHullData,
      globalHullData?.color,
      "Global Hull",
      globalHullData?.opacity,
      false
    );
    return [...meshTraces, ...scatterTraces, globalTrace].filter(Boolean);
  }, [hullData, globalHullData, currentZ]);

  const hoveredPlaneTrace =
    hoveredZ !== null
      ? {
          type: "surface",
          x: [
            [xRange[0], xRange[1]],
            [xRange[0], xRange[1]],
          ],
          y: [
            [yRange[0], yRange[0]],
            [yRange[1], yRange[1]],
          ],
          z: [
            [hoveredZ, hoveredZ],
            [hoveredZ, hoveredZ],
          ],
          showscale: false,
          opacity: 0.4,
          colorscale: [
            [0, "#FF00FF"],
            [1, "#FF00FF"],
          ],
          name: "Hovered Z Plane",
        }
      : null;

  const tolerance = 1; // Increased tolerance for better matching

  const handleSlice = (zVal) => {
    const targetZ =
      zVal !== undefined && !isNaN(zVal)
        ? zVal
        : isNaN(sliceZ)
        ? currentZ
        : sliceZ;
    let sliced = [];
    hullData.forEach((cluster) => {
      cluster.originalPoints.forEach((p) => {
        if (Math.abs(p[2] - targetZ) < tolerance) {
          sliced.push({
            x: p[0],
            y: p[1],
            cluster: cluster.name,
            color: cluster.color,
          });
        }
      });
    });
    console.log(`Slicing at Z = ${targetZ}, found ${sliced.length} points`); // Debug log
    setSlicePoints(sliced);
  };

  const handleHover = (eventData) => {
    if (eventData && eventData.points && eventData.points.length > 0) {
      const zVal = eventData.points[0].z;
      setHoveredZ(zVal);
    }
  };

  const handleUnhover = () => {
    setHoveredZ(null);
  };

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
    position: "relative",
  };

  const closeButtonStyle = {
    position: "absolute",
    top: "10px",
    right: "10px",
    backgroundColor: "#555",
    color: "#fff",
    border: "none",
    padding: "5px 10px",
    cursor: "pointer",
  };

  return (
    <div style={{ width: "100%", padding: "20px" }}>
      <h3>{isTestMode ? "Test Visualization" : "Training Visualization"}</h3>
      <div style={{ margin: "20px 0" }}>
        <label style={{ display: "block", marginBottom: "10px" }}>
          Z-axis Cutting Plane: {currentZ.toFixed(2)}
          <input
            type="range"
            min={zRange[0]}
            max={zRange[1]}
            step={(zRange[1] - zRange[0]) / 100}
            value={currentZ}
            onChange={(e) => setCurrentZ(parseFloat(e.target.value))}
            style={{ width: "100%", marginTop: "10px" }}
          />
        </label>
        <button
          onClick={() => {
            setSliceZ(currentZ);
            handleSlice(currentZ);
            setModalOpen(true);
          }}
          style={{ margin: "10px 0", padding: "8px 12px", cursor: "pointer" }}>
          Show Slice Options for Z = {currentZ.toFixed(2)}
        </button>
      </div>
      <div style={{ position: "relative" }}>
        <Plot
          data={[...traces, hoveredPlaneTrace].filter(Boolean)}
          onHover={handleHover}
          onUnhover={handleUnhover}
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
        <div style={overlayStyle}>
          <div>
            Hovered Z: {hoveredZ !== null ? hoveredZ.toFixed(2) : "N/A"}
          </div>
        </div>
      </div>
      {modalOpen && (
        <div style={modalStyle}>
          <div style={modalContentStyle}>
            <button
              style={closeButtonStyle}
              onClick={() => setModalOpen(false)}>
              Close
            </button>
            <h4 style={{ color: "#fff" }}>Slice Options</h4>
            <div style={{ marginBottom: "10px", color: "#fff" }}>
              <label>
                Enter Z coordinate:{" "}
                <input
                  type="number"
                  value={sliceZ}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setSliceZ(isNaN(val) ? currentZ : val); // Default to currentZ if NaN
                  }}
                  style={{ marginLeft: "10px", padding: "5px" }}
                />
              </label>
            </div>
            <button
              onClick={() => {
                handleSlice(sliceZ); // Explicitly pass sliceZ
              }}
              style={{
                marginBottom: "10px",
                padding: "8px 12px",
                cursor: "pointer",
              }}>
              Cut
            </button>
            <p style={{ color: "#fff" }}>
              Slicing at Z = {sliceZ.toFixed(2)}, Found {slicePoints.length}{" "}
              points
            </p>
            {slicePoints.length > 0 ? (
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
              <p style={{ color: "#fff" }}>No points found on this plane.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThreeDVis;
