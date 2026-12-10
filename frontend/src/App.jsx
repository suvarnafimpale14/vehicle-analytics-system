import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Car,
  Truck,
  Bus,
  Bike,
  Activity,
  RefreshCw,
  Gauge,
  History,
  Search,
  Download,
  Upload,
  FileVideo,
} from "lucide-react";
import "./App.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

const API_URL = "http://127.0.0.1:8000";
const RECORDS_PER_PAGE = 10;

function App() {
  const [page, setPage] = useState("dashboard");
  const [analytics, setAnalytics] = useState(null);
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Video upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploadError, setUploadError] = useState("");

  // Fetch dashboard analytics
  async function fetchAnalytics() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/analytics/summary`
      );

      if (!response.ok) {
        throw new Error("Analytics API failed");
      }

      const data = await response.json();
      setAnalytics(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Fetch vehicle detection history
  async function fetchHistory() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/history/?limit=500`
      );

      if (!response.ok) {
        throw new Error("History API failed");
      }

      const data = await response.json();
      setHistory(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Load APIs when application starts
  useEffect(() => {
    fetchAnalytics();
    fetchHistory();
  }, []);

  // Vehicle distribution
  const distribution = analytics?.vehicle_distribution || {};

  const vehicles = [
    { name: "Cars", key: "Car", icon: Car },
    { name: "Trucks", key: "Truck", icon: Truck },
    { name: "Buses", key: "Bus", icon: Bus },
    { name: "Motorcycles", key: "Motorcycle", icon: Bike },
  ];

  // Chart data
  const chartData = {
    labels: ["Cars", "Trucks", "Buses", "Motorcycles"],
    datasets: [
      {
        label: "Vehicles detected",
        data: [
          distribution.Car || 0,
          distribution.Truck || 0,
          distribution.Bus || 0,
          distribution.Motorcycle || 0,
        ],
        backgroundColor: [
          "#3b82f6",
          "#8b5cf6",
          "#f59e0b",
          "#10b981",
        ],
        borderRadius: 8,
      },
    ],
  };

  // Search vehicle history
  const filteredHistory = history.filter((item) =>
    item.vehicle_type
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(
    filteredHistory.length / RECORDS_PER_PAGE
  );

  const startIndex = (currentPage - 1) * RECORDS_PER_PAGE;

  const currentRecords = filteredHistory.slice(
    startIndex,
    startIndex + RECORDS_PER_PAGE
  );

  // Search handler
  function handleSearch(value) {
    setSearch(value);
    setCurrentPage(1);
  }

  // Refresh current page
  function handleRefresh() {
    if (page === "dashboard") {
      fetchAnalytics();
    } else if (page === "history") {
      fetchHistory();
    } else {
      fetchAnalytics();
      fetchHistory();
    }
  }

  // Upload a video and start vehicle detection
  async function handleVideoUpload(e) {
    e.preventDefault();

    if (!selectedFile) {
      setUploadError("Please select a video first.");
      return;
    }

    const allowedExtensions = [".mp4", ".avi", ".mov", ".mkv"];
    const fileExtension = selectedFile.name
      .substring(selectedFile.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(fileExtension)) {
      setUploadError(
        "Unsupported video format. Please select MP4, AVI, MOV or MKV."
      );
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      setUploading(true);
      setUploadError("");
      setUploadResult(null);

      const response = await fetch(
        `${API_URL}/api/videos/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Video upload and processing failed."
        );
      }

      setUploadResult(data);
      setSelectedFile(null);

      // Refresh analytics and history after successful detection.
      await Promise.all([
        fetchAnalytics(),
        fetchHistory(),
      ]);
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  }

  // Export vehicle history to CSV
  function exportToCSV() {
    if (filteredHistory.length === 0) {
      alert("No vehicle records available to export.");
      return;
    }

    const headers = [
      "Vehicle ID",
      "Vehicle Type",
      "Confidence",
      "Detection Date & Time",
    ];

    const rows = filteredHistory.map((item) => [
      item.id,
      item.vehicle_type,
      item.confidence !== null &&
      item.confidence !== undefined
        ? `${(item.confidence * 100).toFixed(1)}%`
        : "N/A",
      item.created_at
        ? new Date(item.created_at).toLocaleString()
        : "N/A",
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "vehicle_detection_history.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>🚘 VehicleAI</h2>

        <p className="menu-label">MAIN MENU</p>

        <button
          className={`menu-item ${
            page === "dashboard" ? "active" : ""
          }`}
          onClick={() => setPage("dashboard")}
        >
          <Activity size={19} />
          Dashboard
        </button>

        <button
          className={`menu-item ${
            page === "history" ? "active" : ""
          }`}
          onClick={() => {
            setPage("history");
            setCurrentPage(1);
          }}
        >
          <History size={19} />
          Detection History
        </button>

        <button
          className={`menu-item ${
            page === "upload" ? "active" : ""
          }`}
          onClick={() => {
            setPage("upload");
            setUploadError("");
          }}
        >
          <Upload size={19} />
          Video Upload
        </button>

        <div className="sidebar-bottom">
          Real-Time Vehicle Monitoring
          <span>Version 1.0.0</span>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">

        {/* Header */}
        <header className="topbar">
          <div>
            <h1>
              {page === "dashboard"
                ? "Vehicle Analytics Dashboard"
                : page === "history"
                ? "Detection History"
                : "Video Upload"}
            </h1>

            <p>
              Vehicle detection and monitoring system
            </p>
          </div>

          <button
            className="refresh-btn"
            onClick={handleRefresh}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        {/* Loading */}
        {loading && (
          <p className="message">Loading data...</p>
        )}

        {/* Error */}
        {error && (
          <div className="error-message">
            {error}
            <button onClick={handleRefresh}>
              Retry
            </button>
          </div>
        )}

        {/* Dashboard */}
        {!loading &&
          !error &&
          page === "dashboard" &&
          analytics && (
            <>
              <section className="summary-grid">

                <div className="summary-card total-card">
                  <div className="card-icon">
                    <Activity />
                  </div>

                  <p>Total Vehicles</p>

                  <h2>
                    {analytics.total_vehicles.toLocaleString()}
                  </h2>

                  <span>Recorded detections</span>
                </div>

                {vehicles.map((vehicle) => {
                  const Icon = vehicle.icon;

                  return (
                    <div
                      className="summary-card"
                      key={vehicle.key}
                    >
                      <div className="card-icon">
                        <Icon />
                      </div>

                      <p>{vehicle.name}</p>

                      <h2>
                        {(distribution[vehicle.key] || 0)
                          .toLocaleString()}
                      </h2>

                      <span>Detected vehicles</span>
                    </div>
                  );
                })}

              </section>

              {/* Charts */}
              <section className="chart-grid">

                <div className="chart-card">
                  <h3>Vehicle Distribution</h3>

                  <p>Detected vehicles by category</p>

                  <div className="chart-container">
                    <Bar
                      data={chartData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            display: false,
                          },
                        },
                      }}
                    />
                  </div>
                </div>

                <div className="chart-card">
                  <h3>Detection Overview</h3>

                  <p>Vehicle category percentage</p>

                  <div className="chart-container">
                    <Doughnut
                      data={chartData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                      }}
                    />
                  </div>
                </div>

              </section>

              {/* Average confidence */}
              <section className="confidence-card">
                <Gauge size={28} />

                <div>
                  <p>Average Detection Confidence</p>

                  <h2>
                    {(
                      analytics.average_confidence * 100
                    ).toFixed(1)}%
                  </h2>
                </div>
              </section>
            </>
          )}

        {/* Video Upload */}
        {page === "upload" && (
          <section className="history-card upload-card">
            <div className="upload-content">
              <FileVideo size={48} />

              <h2>Upload Traffic Video</h2>

              <p>
                Select a traffic video to detect cars, buses,
                trucks and motorcycles using YOLO.
              </p>

              <form onSubmit={handleVideoUpload}>
                <input
                  type="file"
                  accept=".mp4,.avi,.mov,.mkv,video/*"
                  onChange={(e) => {
                    setSelectedFile(
                      e.target.files?.[0] || null
                    );
                    setUploadResult(null);
                    setUploadError("");
                  }}
                />

                {selectedFile && (
                  <p className="selected-file">
                    Selected: {selectedFile.name}
                  </p>
                )}

                <button
                  type="submit"
                  className="export-btn"
                  disabled={!selectedFile || uploading}
                >
                  <Upload size={16} />
                  {uploading
                    ? "Processing video..."
                    : "Upload and Detect"}
                </button>
              </form>

              {uploading && (
                <p className="message">
                  Please wait. YOLO is processing your video.
                  Do not close or refresh this page.
                </p>
              )}

              {uploadError && (
                <p className="error-message">
                  {uploadError}
                </p>
              )}

              {uploadResult && (
                <div className="upload-result">
                  <h3>Video Processing Completed!</h3>

                  <p>
                    Frames Processed:{" "}
                    {uploadResult.frames_processed}
                  </p>

                  <p>
                    Vehicles Detected:{" "}
                    {uploadResult.total_detections}
                  </p>

                  <a
                    href={`${API_URL}${uploadResult.download_url}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Download size={16} />
                    Download Detected Video
                  </a>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Detection History */}
        {!loading &&
          !error &&
          page === "history" && (
            <section className="history-card">

              <div className="history-heading">

                <div>
                  <h3>Vehicle Detection Records</h3>

                  <p>
                    {filteredHistory.length} records found
                  </p>
                </div>

                {/* Search */}
                <div className="search-box">
                  <Search size={18} />

                  <input
                    type="text"
                    placeholder="Search vehicle type..."
                    value={search}
                    onChange={(e) =>
                      handleSearch(e.target.value)
                    }
                  />
                </div>

                {/* Export CSV */}
                <button
                  className="export-btn"
                  onClick={exportToCSV}
                >
                  <Download size={16} />
                  Export CSV
                </button>

              </div>

              {/* Table */}
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Vehicle Type</th>
                      <th>Confidence</th>
                      <th>Detection Date & Time</th>
                    </tr>
                  </thead>

                  <tbody>
                    {currentRecords.map((item) => (
                      <tr key={item.id}>
                        <td>#{item.id}</td>

                        <td>
                          <span className="vehicle-tag">
                            {item.vehicle_type}
                          </span>
                        </td>

                        <td>
                          {item.confidence !== null &&
                          item.confidence !== undefined
                            ? `${(
                                item.confidence * 100
                              ).toFixed(1)}%`
                            : "N/A"}
                        </td>

                        <td>
                          {item.created_at
                            ? new Date(
                                item.created_at
                              ).toLocaleString()
                            : "N/A"}
                        </td>
                      </tr>
                    ))}

                    {filteredHistory.length === 0 && (
                      <tr>
                        <td colSpan="4">
                          No vehicle records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="pagination">

                <button
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((previous) =>
                      Math.max(1, previous - 1)
                    )
                  }
                >
                  Previous
                </button>

                <span>
                  Page {totalPages === 0 ? 0 : currentPage} of{" "}
                  {totalPages}
                </span>

                <button
                  disabled={
                    totalPages === 0 ||
                    currentPage >= totalPages
                  }
                  onClick={() =>
                    setCurrentPage((previous) =>
                      Math.min(totalPages, previous + 1)
                    )
                  }
                >
                  Next
                </button>

              </div>

            </section>
          )}

      </main>
    </div>
  );
}

export default App;
