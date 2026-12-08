import React, { useState, useRef, useEffect } from "react";
import Toast from "../components/Toast";
import Sidebar from "../components/Sidebar";
import * as bootstrap from "bootstrap";
import {
  getAllSchedules,
  getBatchStudyMaterials,
  uploadBatchStudyMaterial,
  deleteBatchStudyMaterial,
  downloadStudyMaterial,

} from "../api/scheduleApi";
function StudyMaterials() {
  const [materials, setMaterials] = useState([]);

  const [selectedBatch, setSelectedBatch] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const fileInputRef = useRef(null);

  const [batches, setBatches] = useState([]);
  const [materialsLoading, setMaterialsLoading] = useState(false);
  const [materialsError, setMaterialsError] = useState("");

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const data = await getAllSchedules();
        const batchList = data.batches?.data || [];

        setBatches(batchList);

        if (batchList.length > 0) {
          setSelectedBatch(String(batchList[0].id));
        }
      } catch (err) {
        console.error("Batches error:", err);
      }
    };

    fetchBatches();
  }, []);

  useEffect(() => {
    if (!selectedBatch) return;

    const fetchMaterials = async () => {
      try {
        setMaterialsLoading(true);
        setMaterialsError("");

        const data = await getBatchStudyMaterials(selectedBatch);

        console.log("Batch Study Materials API:", data);
        setMaterials(data.materials || data.data || []);
      } catch (err) {
        console.error("Study Materials API error:", err);
        setMaterialsError(
          err.response?.data?.message || "Unable to load study materials.",
        );
      } finally {
        setMaterialsLoading(false);
      }
    };

    fetchMaterials();
  }, [selectedBatch]);

  async function deleteMaterial(id) {
    try {
      // Call DELETE API
      await deleteBatchStudyMaterial(selectedBatch, id);

      // Refresh materials after deletion
      const data = await getBatchStudyMaterials(selectedBatch);
      setMaterials(data.materials || data.data || []);

      setToastMessage("File deleted successfully.");
      setShowToast(true);
    } catch (err) {
      console.error("Delete error:", err);
      alert(err.response?.data?.message || "Unable to delete material.");
    }
  }

  async function downloadMaterial(materialId, title) {
    try {
      const blob = await downloadStudyMaterial(materialId);

      // Create downloadable file
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = title || "study-material";
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      setToastMessage("Document downloaded successfully.");
      setShowToast(true);
    } catch (err) {
      console.error("Download error:", err);
      alert(err.response?.data?.message || "Unable to download material.");
    }
  }
  async function uploadMaterial() {
    if (!selectedBatch) {
      alert("Please select a batch.");
      return;
    }

    if (!selectedFile) {
      alert("Please choose a file.");
      return;
    }

    try {
      // Call POST Upload API
      await uploadBatchStudyMaterial(
        selectedBatch,
        selectedFile.name,
        selectedFile,
      );

      // Refresh materials from GET API
      const data = await getBatchStudyMaterials(selectedBatch);
      setMaterials(data.materials || data.data || []);

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      const modal = bootstrap.Modal.getInstance(
        document.getElementById("uploadMaterialModal"),
      );

      if (modal) {
        modal.hide();
      }

      setToastMessage("Material uploaded successfully.");
      setShowToast(true);
    } catch (err) {
      console.error("Upload error:", err);
      alert(err.response?.data?.message || "Unable to upload material.");
    }
  }
  return (
    <>
      <div className="container-fluid">
        <div className="row">
          <Sidebar />

          <div className="col-md-10 col-lg-10 ms-auto px-0 main-content">
            <nav className="navbar navbar-expand navbar-light navbar-top px-4 py-2">
              <div className="container-fluid">
                <button
                  className="btn d-md-none me-2 p-1 border-0"
                  type="button"
                  data-bs-toggle="offcanvas"
                  data-bs-target="#sidebarOffcanvas"
                  style={{ color: "#1e293b", fontSize: "1.2rem" }}
                >
                  <i className="bi bi-list"></i>
                </button>

                <span className="navbar-text ms-0 fw-semibold fs-5 text-dark">
                  Course Study Materials & Documents
                </span>

                <ul className="navbar-nav ms-auto align-items-center gap-2">
                  <button
                    className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                    data-bs-toggle="modal"
                    data-bs-target="#uploadMaterialModal"
                  >
                    <i className="bi bi-upload"></i> Upload Material
                  </button>
                </ul>
              </div>
            </nav>

            <div className="content-wrapper">
              {materialsLoading && <div className="alert alert-info">Loading study materials...</div>}
              {materialsError && <div className="alert alert-danger" role="alert">{materialsError}</div>}
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
                  <h6 className="m-0 fw-bold text-dark fs-6">
                    Uploaded Curriculum Assets
                  </h6>
                </div>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th className="ps-4">Document Title</th>
                        <th>Batch</th>
                        <th>File Size</th>
                        <th>Upload Date</th>
                        <th className="pe-4 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody id="materials-tbody">
                      {!materialsLoading && !materialsError && materials.length === 0 && (
                        <tr><td colSpan="5" className="text-center text-muted py-4">No study materials found for this batch.</td></tr>
                      )}
                      {materials.map((material) => (
                        <tr key={material.id}>
                          <td className="ps-4">
                            <div className="d-flex align-items-center gap-2">
                              <i
                                className={`bi ${material.icon} fs-4 ${material.iconColor}`}
                              ></i>

                              <div>
                                <div className="fw-bold text-dark">
                                  {material.title}
                                </div>

                                <small className="text-muted">
                                  {material.type}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className={`badge ${material.badge}`}>
                              {material.batch}
                            </span>
                          </td>

                          <td>{material.size}</td>

                          <td>{material.date}</td>

                          <td className="pe-4 text-end">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() =>downloadMaterial(material.id, material.title)}
                            >
                              <i className="bi bi-download"></i> Download
                            </button>

                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => deleteMaterial(material.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className="modal fade"
        id="uploadMaterialModal"
        tabIndex="-1"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div
              className="modal-header"
              style={{ backgroundColor: "#050978", color: "#fff" }}
            >
              <h5 className="modal-title">Upload Study Material</h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                data-bs-dismiss="modal"
              ></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label
                  htmlFor="mat_batch"
                  className="form-label fw-semibold text-muted small"
                >
                  Target Batch
                </label>
                <select
                  className="form-select"
                  id="mat_batch"
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                >
                  <option value="">Select Batch</option>
                  {batches.map((batch) => (
                    <option key={batch.id} value={String(batch.id)}>
                      {batch.batch_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label
                  htmlFor="mat_file"
                  className="form-label fw-semibold text-muted small"
                >
                  Select File (PDF, Zip, Doc)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  id="mat_file"
                  className="form-control"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                data-bs-dismiss="modal"
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={uploadMaterial}
              >
                Upload File
              </button>
            </div>
          </div>
        </div>
      </div>
      <Toast
        show={showToast}
        message={toastMessage}
        onClose={() => setShowToast(false)}
      />
    </>
  );
}

export default StudyMaterials;
