import React, { useEffect, useState } from "react";
import api from "../../api/axios";

const BossFinance = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFinance = async () => {
            try {
                setLoading(true);
                const response = await api.get("/projects");
                
                console.log("API RESPONSE:", response.data);

                let extractedData = [];
                const resData = response.data;

                if (Array.isArray(resData)) {
                    extractedData = resData;
                } else if (Array.isArray(resData?.data)) {
                    extractedData = resData.data;
                } else if (Array.isArray(resData?.data?.data)) {
                    extractedData = resData.data.data;
                } else if (Array.isArray(resData?.projects)) {
                    extractedData = resData.projects;
                }

                setProjects(extractedData);
            } catch (err) {
                console.error("Failed to load finance data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchFinance();
    }, []);

    if (loading) return <div className="p-5 text-center"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container-fluid py-4" style={{ backgroundColor: "#f8fafc", minHeight: "100vh" }}>
            <div className="d-flex justify-content-between align-items-end mb-5">
                <div>
                    <h2 className="fw-bolder mb-1 text-slate-900" style={{ letterSpacing: "-0.5px" }}>
                        Financial Overview
                    </h2>
                    <p className="text-muted fw-medium mb-0">High-level financial summary of all projects.</p>
                </div>
            </div>

            {projects.length === 0 ? (
                <div className="text-center text-muted mt-5">
                    <i className="fas fa-chart-pie fs-1 mb-3 opacity-25"></i>
                    <h5 className="fw-bold">No Financial Data</h5>
                    <p>Projects and finances will appear here once created.</p>
                </div>
            ) : (
                <div className="card border-0 shadow-sm" style={{ borderRadius: "20px", overflow: "hidden" }}>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="ps-4 py-3 text-muted">Project Name</th>
                                    <th className="py-3 text-muted">Total Budget</th>
                                    <th className="py-3 text-muted">Total Income</th>
                                    <th className="py-3 text-muted">Total Expense</th>
                                    <th className="pe-4 py-3 text-muted text-end">Balance</th>
                                </tr>
                            </thead>
                            <tbody>
                                {projects.map((project) => {
                                    const income = Number(project.total_income || 0);
                                    const expense = Number(project.total_expense || 0);
                                    const budget = Number(project.total_amount || project.budget || 0);
                                    const balance = budget - expense;

                                    return (
                                        <tr key={project.id}>
                                            <td className="ps-4 py-3">
                                                <div className="d-flex align-items-center gap-3">
                                                    <div className="bg-primary-subtle text-primary rounded-circle p-2 d-flex justify-content-center align-items-center" style={{ width: 40, height: 40 }}>
                                                        <i className="fas fa-folder"></i>
                                                    </div>
                                                    <div>
                                                        <h6 className="fw-bold mb-0 text-dark">{project.name || project.project_name}</h6>
                                                        <small className="text-muted">{project.code || project.project_code}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 fw-semibold">₹{budget.toLocaleString()}</td>
                                            <td className="py-3 text-success fw-semibold">₹{income.toLocaleString()}</td>
                                            <td className="py-3 text-danger fw-semibold">₹{expense.toLocaleString()}</td>
                                            <td className={`pe-4 py-3 text-end fw-bold ${balance >= 0 ? 'text-success' : 'text-danger'}`}>
                                                ₹{balance.toLocaleString()}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BossFinance;