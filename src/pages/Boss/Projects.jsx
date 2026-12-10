import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";

const BossProjects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                setLoading(true);
                const response = await api.get("/projects");
                
                // Bulletproof data extraction
                let extractedData = [];
                if (Array.isArray(response.data)) {
                    extractedData = response.data;
                } else if (Array.isArray(response.data?.data)) {
                    extractedData = response.data.data;
                } else if (Array.isArray(response.data?.data?.data)) {
                    extractedData = response.data.data.data; // Paginated format
                }

                setProjects(extractedData);
            } catch (err) {
                console.error("Failed to load projects", err);
                setError(err.response?.data?.message || "Unable to load project portfolio.");
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    if (loading) {
        return (
            <div className="p-5 text-center" style={{ minHeight: "80vh" }}>
                <div className="spinner-border text-primary"></div>
                <p className="mt-3 text-muted fw-medium">Loading project portfolio...</p>
            </div>
        );
    }

    return (
        <div className="container-fluid py-4" style={{ backgroundColor: "#f8fafc", minHeight: "100vh" }}>
            
            {/* Header */}
            <div className="d-flex justify-content-between align-items-end mb-5">
                <div>
                    <h2 className="fw-bolder mb-1 text-slate-900" style={{ letterSpacing: "-0.5px" }}>
                        Project Portfolio
                    </h2>
                    <p className="text-muted fw-medium mb-0">Overview of all company projects.</p>
                </div>
                <div className="text-muted fw-bold">
                    Total Projects: <span className="text-primary">{projects.length}</span>
                </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {projects.length === 0 ? (
                <div className="text-center text-muted mt-5">
                    <i className="fas fa-folder-open fs-1 mb-3 opacity-25"></i>
                    <h5 className="fw-bold">No projects found.</h5>
                    <p>Projects added by the Admin will appear here.</p>
                </div>
            ) : (
                <div className="row g-4">
                    {projects.map((project, index) => (
                        <div className="col-md-6 col-lg-4" key={project.id}>
                            <div 
                                className="card border-0 h-100 hover-lift"
                                style={{ 
                                    borderRadius: "20px",
                                    boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
                                    animation: `slideUp 0.4s ease forwards`,
                                    animationDelay: `${index * 0.05}s`,
                                    opacity: 0,
                                    transform: "translateY(20px)"
                                }}
                            >
                                <div className="card-body p-4">
                                    
                                    {/* Top Row */}
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div className="boss-icon-wrapper icon-bg-blue">
                                            <i className="fas fa-folder-open"></i>
                                        </div>
                                        <span className={`badge ${project.status === 'completed' ? 'bg-success' : project.status === 'pending' ? 'bg-warning text-dark' : 'bg-primary'} px-3 py-2 rounded-pill`}>
                                            {project.status || "Active"}
                                        </span>
                                    </div>

                                    {/* Title & Code */}
                                    <h5 className="fw-bold mb-1 text-dark">{project.name || "Untitled Project"}</h5>
                                    <p className="text-muted small mb-3">Code: {project.code || "N/A"}</p>

                                    {/* Details Box */}
                                    <div className="bg-light rounded-3 p-3 mb-4">
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted small">Client</span>
                                            <span className="fw-medium text-dark small">{project.client || "N/A"}</span>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted small">Budget</span>
                                            <span className="fw-medium text-dark small">₹{Number(project.total_amount || project.budget || 0).toLocaleString()}</span>
                                        </div>
                                        <div className="d-flex justify-content-between">
                                            <span className="text-muted small">Location</span>
                                            <span className="fw-medium text-dark small">{project.location || "N/A"}</span>
                                        </div>
                                    </div>

                                    {/* Progress */}
                                    <div className="d-flex align-items-center justify-content-between mb-1">
                                        <span className="text-muted small fw-bold">Progress</span>
                                        <span className="fw-bold text-primary small">{project.progress || 0}%</span>
                                    </div>
                                    <div className="progress" style={{ height: "6px", borderRadius: "10px" }}>
                                        <div className="progress-bar bg-primary" style={{ width: `${project.progress || 0}%`, borderRadius: "10px" }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style>{`
                @keyframes slideUp { 
                    to { opacity: 1; transform: translateY(0); } 
                }
                .hover-lift {
                    transition: transform 0.2s ease, box-shadow 0.2s ease;
                }
                .hover-lift:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 10px 25px rgba(0,0,0,0.08) !important;
                }
            `}</style>
        </div>
    );
};

export default BossProjects;