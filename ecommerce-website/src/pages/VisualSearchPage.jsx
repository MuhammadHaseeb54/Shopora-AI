import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { CartContext } from "./_CartContext";
import { TRENDING_SEARCHES } from "../utils/aiEngine";

const VisualSearchPage = () => {
  const { backendStatus } = useContext(CartContext);
  const navigate = useNavigate();

  const [previewUrl, setPreviewUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [serverResponse, setServerResponse] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please choose an image file (JPG, PNG, or WebP).");
      return;
    }
    setErrorMsg("");
    setServerResponse(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setIsAnalyzing(true);
    setErrorMsg("");

    try {
      const res = await api.visualSearch(selectedFile);
      setServerResponse(res);
    } catch (err) {
      setErrorMsg(
        err.message ||
          "Could not reach /visual-search on the FastAPI backend. Start the backend server or use text search below."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="home-page">
      <div className="page-header-bar">
        <div>
          <span className="demo-account-pill">
            ✦ Visual Search Architecture • Backend-Ready (CLIP / ViT Contract)
          </span>
          <h1 className="page-heading">Visual Product Search</h1>
          <p className="page-subheading">
            Upload a product photo to test the visual search upload & validation
            pipeline.
          </p>
        </div>
        <Link to="/search" className="nav-icon-btn">
          ← Text Search
        </Link>
      </div>

      <div className="visual-search-grid">
        <div className="visual-upload-card">
          <label className="visual-dropzone">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              hidden
            />
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Uploaded preview"
                className="visual-preview-img"
              />
            ) : (
              <div className="dropzone-placeholder">
                <div className="empty-icon">📷</div>
                <strong>Click to upload a product image</strong>
                <span>Supports PNG, JPG, or WebP</span>
              </div>
            )}
          </label>

          <div className="visual-upload-actions">
            <button
              type="button"
              className="btn-primary full-width"
              disabled={!selectedFile || isAnalyzing}
              onClick={handleAnalyze}
            >
              {isAnalyzing ? "Sending to /visual-search..." : "Analyze Image"}
            </button>
          </div>
        </div>

        <div className="visual-status-card">
          <h2>Pipeline Status & Architecture</h2>
          <div className="pipeline-steps-list">
            <div className="pipeline-step-row done">
              <span>1. Image Upload & Type Validation</span>
              <strong>Active</strong>
            </div>
            <div className="pipeline-step-row done">
              <span>2. FastAPI Multipart Endpoint (`POST /visual-search`)</span>
              <strong>{backendStatus.online ? "Online" : "Offline"}</strong>
            </div>
            <div className="pipeline-step-row pending">
              <span>3. Image Embedding Model (OpenCLIP / ViT-B-32)</span>
              <strong>Not Installed</strong>
            </div>
            <div className="pipeline-step-row pending">
              <span>4. Product Image Vector Index (FAISS)</span>
              <strong>Awaiting Embeddings</strong>
            </div>
          </div>

          {errorMsg && <div className="status-alert error">{errorMsg}</div>}

          {serverResponse && (
            <div className="status-alert info">
              <strong>
                Backend Response ({serverResponse.filename},{" "}
                {serverResponse.size_kb} KB):
              </strong>
              <p>{serverResponse.message}</p>
            </div>
          )}

          <div className="visual-fallback-box">
            <h3>Find Products Right Now via Semantic Search</h3>
            <p>
              While image embeddings aren’t enabled on this local machine, jump
              straight into our instant catalog search:
            </p>
            <div className="search-chip-bar">
              {TRENDING_SEARCHES.slice(0, 6).map((term) => (
                <button
                  key={term}
                  type="button"
                  className="search-term-chip trending"
                  onClick={() => navigate(`/search?q=${encodeURIComponent(term)}`)}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisualSearchPage;
