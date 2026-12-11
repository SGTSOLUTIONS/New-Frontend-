import React, { useEffect, useState } from "react";
import api from "../../api/axios";

const BossProjects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                setLoading(true);
                const response = await api.get("/projects");
                
                // Note: Your controller returns { success: true, projects: [...] }
                let extractedData = [];
                const resData = response.data;

                if (Array.isArray(resData)) {
                    extractedData = resData;
                } else if (Array.isArray(resData?.data)) {
                    extractedData = resData.data;
                } else if (Array.isArray(resData?.projects)) {
                    extractedData = resData.projects; // <--- THIS MATCHES YOUR CONTROLLER
                }

                setProjects(extractedData);
            } catch (err) {
                console.error("Failed to load projects", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    if (loading) return <div className="p-5 text-center"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container-fluid py-4" style={{ backgroundColor: "#f8fafc", minHeight: "100vh" }}>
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

            {projects.length === 0 ? (
                <div className="text-center text-muted mt-5">
                    <i className="fas fa-folder-open fs-1 mb-3 opacity-25"></i>
                    <h5 className="fw-bold">No projects found.</h5>
                </div>
            ) : (
                <div className="row g-4">
                    {projects.map((project, index) => {
                        // 1. Get Budget
                        const budget = Number(project.total_amount || project.budget || 0);
                        
                        // 2. Read the exact column name from your Laravel Controller
                        const progressValue = project.work_completed_percentage;
                        
                        // 3. Fallback ONLY if the percentage is null
                        const income = Number(project.total_income || 0);
                        const fallbackProgress = budget > 0 ? Math.min(Math.round((income / budget) * 100), 100) : 0;
                        
                        const calculatedProgress = (progressValue !== undefined && progressValue !== null && progressValue !== "") 
                            ? Number(progressValue) 
                            : fallbackProgress;

                        return (
                            <div className="col-md-6 col-lg-4" key={project.id}>
                                <div 
                                    className="card border-0 h-100"
                                    style={{ borderRadius: "20px", boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}
                                >
                                    <div className="card-body p-4">
                                        
                                        <div className="d-flex justify-content-between align-items-start mb-3">
                                            <div className="boss-icon-wrapper icon-bg-blue">
                                                <i className="fas fa-folder-open"></i>
                                            </div>
                                            <span className={`badge ${project.status === 'completed' ? 'bg-success' : project.status === 'pending' ? 'bg-warning text-dark' : 'bg-primary'} px-3 py-2 rounded-pill`}>
                                                {project.status || "Active"}
                                            </span>
                                        </div>

                                        <h5 className="fw-bold mb-1 text-dark">{project.project_name || "Untitled Project"}</h5>
                                        <p className="text-muted small mb-3">Code: {project.project_code || "N/A"}</p>

                                        <div className="bg-light rounded-3 p-3 mb-4">
                                            <div className="d-flex justify-content-between mb-2">
                                                <span className="text-muted small">Client</span>
                                                <span className="fw-medium text-dark small">{project.client_name || "N/A"}</span>
                                            </div>
                                            <div className="d-flex justify-content-between mb-2">
                                                <span className="text-muted small">Budget</span>
                                                <span className="fw-medium text-dark small">₹{budget.toLocaleString('en-IN')}</span>
                                            </div>
                                            <div className="d-flex justify-content-between">
                                                <span className="text-muted small">Location</span>
                                                <span className="fw-medium text-dark small">{project.location || "N/A"}</span>
                                            </div>
                                        </div>

                                        <div className="d-flex align-items-center justify-content-between mb-1">
                                            <span className="text-muted small fw-bold">Progress</span>
                                            <span className="fw-bold text-primary small">{calculatedProgress}%</span>
                                        </div>
                                        <div className="progress" style={{ height: "6px", borderRadius: "10px" }}>
                                            <div 
                                                className="progress-bar bg-primary" 
                                                style={{ width: `${calculatedProgress}%`, borderRadius: "10px" }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default BossProjects;