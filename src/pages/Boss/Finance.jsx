import React, { useEffect, useState } from "react";
import api from "../../api/axios";

const BossFinance = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchFinance = async () => {
            try {
                setLoading(true);
                // Fetch all projects
                const response = await api.get("/projects");
                
                // Bulletproof data extraction
                let extractedData = [];
                if (Array.isArray(response.data)) {
                    extractedData = response.data;
                } else if (Array.isArray(response.data?.data)) {
                    extractedData = response.data.data;
                } else if (Array.isArray(response.data?.data?.data)) {
                    extractedData = response.data.data.data;
                }

                // Calculate totals for each project (if not already provided by API)
                const projectsWithTotals = extractedData.map((project) => {
                    // If your API already returns total_income and total_expense, use them.
                    // Otherwise, default to 0 (you can expand this to fetch incomes/expenses separately if needed)
                    return {
                        ...project,
                        total_income: Number(project.total_income || 0),
                        total_expense: Number(project.total_expense || 0),
                        total_amount: Number(project.total_amount || project.budget || 0),
                    };
                });

                setProjects(projectsWithTotals);
            } catch (err) {
                console.error("Failed to load finance data", err);
                setError("Unable to load financial data.");
            } finally {
                setLoading(false);
            }
        };
        fetchFinance();
    }, []);

    if (loading) {
        return (
            <div className="p-5 text-center" style={{ minHeight: "80vh" }}>
                <div className="spinner-border text-primary"></div>
                <p className="mt-3 text-muted fw-medium">Loading financial data...</p>
            </div>
        );
    }

    return (
        <div className="container-fluid py-4" style={{ backgroundColor: "#f8fafc", minHeight: "100vh" }}>
            
            {/* Header */}
            <div className="d-flex justify-content-between align-items-end mb-5">
                <div>
                    <h2 className="fw-bolder mb-1 text-slate-900" style={{ letterSpacing: "-0.5px" }}>
                        Financial Overview
                    </h2>
                    <p className="text-muted fw-medium mb-0">High-level financial summary of all projects.</p>
                </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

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
                                    const income = project.total_income;
                                    const expense = project.total_expense;
                                    const budget = project.total_amount;
                                    
                                    // Balance = Budget - Expense (or Income - Expense depending on your logic)
                                    const balance = budget - expense; 

                                    return (
                                        <tr key={project.id}>
                                            <td className="ps-4 py-3">
                                                <div className="d-flex align-items-center gap-3">
                                                    <div className="bg-primary-subtle text-primary rounded-circle p-2 d-flex justify-content-center align-items-center" style={{ width: 40, height: 40 }}>
                                                        <i className="fas fa-folder"></i>
                                                    </div>
                                                    <div>
                                                        <h6 className="fw-bold mb-0 text-dark">{project.name}</h6>
                                                        <small className="text-muted">{project.code}</small>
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