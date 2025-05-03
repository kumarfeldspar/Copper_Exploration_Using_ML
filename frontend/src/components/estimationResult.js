import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import Papa from "papaparse";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ScatterChart,
  Scatter,
  ResponsiveContainer,
} from "recharts";
import Wrapper from "../Wrappers/ParametersForm";
import { toggleTestMode } from "../features/estimationData/estimationDataSlice";
import "./EstimationResult.css";

const EstimationResult = () => {
  const dispatch = useDispatch();
  const { trainingPlot, testPlot, isTestMode, csvTestFile, csvTrainingFile } =
    useSelector((store) => store.estimationData);

  const plotUrl = isTestMode ? testPlot : trainingPlot;
  const csvUrl = isTestMode ? csvTestFile : csvTrainingFile;

  const [stats, setStats] = useState([]);
  const [chartGroups, setChartGroups] = useState({});
  const [varByDepth, setVarByDepth] = useState([]);
  const [selectedHole, setSelectedHole] = useState(null);

  useEffect(() => {
    if (!csvUrl) return;

    Papa.parse(csvUrl, {
      download: true,
      header: true,
      dynamicTyping: true,
      transformHeader: (header) => header.toLowerCase(),
      complete: ({ data }) => {
        // Stats computation...
        const allowed = ["x", "y", "z", "lithology_code", "grade"];
        const sample = data.find((r) => r && Object.keys(r).length);
        const numericCols = Object.keys(sample).filter(
          (c) => allowed.includes(c) && typeof sample[c] === "number"
        );

        const statsOut = numericCols.map((col) => {
          const vals = data
            .map((r) => r[col])
            .filter((v) => typeof v === "number" && !isNaN(v));

          const mean = vals.reduce((sum, v) => sum + v, 0) / (vals.length || 1);
          vals.sort((a, b) => a - b);
          const mid = Math.floor(vals.length / 2);
          const median =
            vals.length % 2 === 0
              ? (vals[mid - 1] + vals[mid]) / 2
              : vals[mid] || 0;

          const freq = {};
          let mode = null,
            maxFreq = 0;
          vals.forEach((v) => {
            freq[v] = (freq[v] || 0) + 1;
            if (freq[v] > maxFreq) {
              maxFreq = freq[v];
              mode = v;
            }
          });

          const variance =
            vals.reduce((sum, v) => sum + (v - mean) ** 2, 0) /
            (vals.length || 1);

          return {
            column: col,
            mean: mean.toFixed(3),
            median: median.toFixed(3),
            mode: mode != null ? mode.toFixed(3) : "N/A",
            variance: variance.toFixed(3),
          };
        });
        setStats(statsOut);

        // Group by hole
        const grouped = {};
        data.forEach((row) => {
          const hole = row.hole;
          const z = row.z;
          const grade = row.grade;
          if (
            hole != null &&
            typeof z === "number" &&
            typeof grade === "number"
          ) {
            if (!grouped[hole]) grouped[hole] = [];
            grouped[hole].push({ z, grade });
          }
        });
        Object.values(grouped).forEach((pts) => pts.sort((a, b) => a.z - b.z));
        setChartGroups(grouped);

        // Default to first hole
        const holes = Object.keys(grouped);
        if (holes.length && !selectedHole) {
          setSelectedHole(holes[0]);
        }

        // Variance by depth...
        const allGrades = data
          .map((r) => ({ z: r.z, grade: r.grade }))
          .filter(
            (p) => typeof p.z === "number" && typeof p.grade === "number"
          );
        const allZ = allGrades.map((p) => p.z);
        if (allZ.length) {
          const zMin = Math.min(...allZ);
          const zMax = Math.max(...allZ);
          const bins = 10;
          const width = (zMax - zMin) / bins;
          const varArr = [];

          for (let i = 0; i < bins; i++) {
            const start = zMin + i * width;
            const end = start + width;
            const slice = allGrades
              .filter((p) => p.z >= start && p.z < end)
              .map((p) => p.grade);
            if (slice.length) {
              const m = slice.reduce((s, v) => s + v, 0) / slice.length;
              const v =
                slice.reduce((s, v) => s + (v - m) ** 2, 0) / slice.length;
              varArr.push({
                z: +(start + width / 2).toFixed(2),
                variance: +v.toFixed(3),
              });
            }
          }
          setVarByDepth(varArr);
        }
      },
      error: (err) => console.error("CSV parse error:", err),
    });
  }, [csvUrl]);

  const downloadPlotFile = () => {
    const a = document.createElement("a");
    a.href = plotUrl;
    a.download = `${
      isTestMode ? "TestPlot" : "TrainingPlot"
    }_${Date.now()}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (!plotUrl && !csvUrl) return null;

  return (
    <Wrapper>
      <div className="form form-row form-container">
        <h3>{isTestMode ? "Test Plot" : "Training Plot"}</h3>

        <div className="plot-controls">
          <button
            type="button"
            onClick={() => dispatch(toggleTestMode())}
            className={`btn toggle-btn ${!isTestMode ? "active" : ""}`}>
            Training
          </button>
          <button
            type="button"
            onClick={() => dispatch(toggleTestMode())}
            className={`btn toggle-btn ${isTestMode ? "active" : ""}`}>
            Test
          </button>
        </div>

        <div className="plot-container">
          <img src={plotUrl} alt="Plot" className="resized-image" />
          <button onClick={downloadPlotFile} className="btn download-btn">
            Download
          </button>
        </div>

        <div className="stats-section">
          <h4>Statistical Summary</h4>
          <table className="stat-table">
            <thead>
              <tr>
                <th>Column</th>
                <th>Mean</th>
                <th>Median</th>
                <th>Mode</th>
                <th>Variance</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((s) => (
                <tr key={s.column}>
                  <td>{s.column}</td>
                  <td>{s.mean}</td>
                  <td>{s.median}</td>
                  <td>{s.mode}</td>
                  <td>{s.variance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Sidebar and hole-specific scatter
        <div className="sidebar-chart-container">
          <aside className="sidebar">
            <h4>Holes</h4>
            {Object.keys(chartGroups).map((holeId) => (
              <button
                key={holeId}
                className={`btn hole-btn ${
                  selectedHole === holeId ? "active" : ""
                }`}
                onClick={() => setSelectedHole(holeId)}>
                Hole {holeId}
              </button>
            ))}
          </aside> */}

          {/* <div className="chart-section">
            <h4>
              Grade vs. Depth (z)
              {selectedHole ? ` for Hole ${selectedHole}` : ""}
            </h4>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid />
                <XAxis dataKey="z" name="Depth (z)" type="number" />
                <YAxis dataKey="grade" name="Grade" type="number" />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                {selectedHole && (
                  <Scatter
                    name={`Hole ${selectedHole}`}
                    data={chartGroups[selectedHole]}
                    line
                  />
                )}
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div> */}

        {/* Variance vs Depth Line */}
        {varByDepth.length > 0 && (
          <div className="chart-section">
            <h4>Grade Variance vs. Depth (z)</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={varByDepth}
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid />
                <XAxis dataKey="z" name="Depth (z)" />
                <YAxis dataKey="variance" name="Variance" />
                <Tooltip />
                <Line type="monotone" dataKey="variance" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </Wrapper>
  );
};

export default EstimationResult;
