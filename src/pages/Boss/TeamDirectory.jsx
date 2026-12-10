import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";

const TeamDirectory = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                const response = await api.get("/admin/employees", { params: { per_page: 100 } });
                const records = Array.isArray(response.data?.data) 
                    ? response.data.data 
                    : response.data?.data?.data || [];
                setEmployees(records);
            } catch (err) {
                console.error("Failed to load team members", err);
                setError("Unable to load team directory.");
            } finally {
                setLoading(false);
            }
        };
        fetchEmployees();
    }, []);

    // Helper to generate a random pastel color based on the employee's name
    const getAvatarColor = (name) => {
        const colors = [
            "#3b82f6", // Blue
            "#10b981", // Green
            "#8b5cf6", // Purple
            "#f59e0b", // Orange
            "#ef4444", // Red
            "#06b6d4", // Cyan
            "#ec4899", // Pink
        ];
        if (!name) return colors[0];
        const charCode = name.charCodeAt(0);
        return colors[charCode % colors.length];
    };

    if (loading) {
        return (
            <div className="p-5 text-center" style={{ minHeight: "80vh" }}>
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-3 text-muted fw-medium">Loading team directory...</p>
            </div>
        );
    }

    if (error) {
        return <div className="alert alert-danger m-4">{error}</div>;
    }

    return (
        <div className="container-fluid py-4" style={{ backgroundColor: "#f8fafc", minHeight: "100vh" }}>
            
            {/* Header */}
            <div className="d-flex justify-content-between align-items-end mb-5">
                <div>
                    <h2 className="fw-bolder mb-1 text-slate-900" style={{ letterSpacing: "-0.5px" }}>
                        Team Directory
                    </h2>
                    <p className="text-muted fw-medium mb-0">
                        Meet the people behind SGT Solutions.
                    </p>
                </div>
                <div className="text-muted fw-bold">
                    Total Members: <span className="text-primary">{employees.length}</span>
                </div>
            </div>

            {employees.length === 0 ? (
                <div className="text-center text-muted mt-5">
                    <i className="fas fa-users fs-1 mb-3 opacity-25"></i>
                    <h5 className="fw-bold">No employees found.</h5>
                </div>
            ) : (
                <div className="row g-4">
                    {employees.map((emp, index) => {
                        const initials = emp.user?.name?.charAt(0).toUpperCase() || "E";
                        const avatarColor = getAvatarColor(emp.user?.name);

                        return (
                            <div className="col-md-6 col-lg-4" key={emp.id}>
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
                                        
                                        {/* Top Row: Avatar & Name */}
                                        <div className="d-flex align-items-center gap-3 mb-4">
                                            <div 
                                                className="text-white rounded-circle d-flex justify-content-center align-items-center fw-bold shadow-sm" 
                                                style={{ 
                                                    width: "65px", 
                                                    height: "65px", 
                                                    fontSize: "26px", 
                                                    flexShrink: 0,
                                                    backgroundColor: avatarColor
                                                }}
                                            >
                                                {initials}
                                            </div>
                                            <div>
                                                <h5 className="fw-bold mb-1 text-dark">{emp.user?.name || "Employee"}</h5>
                                                <span className={`badge ${emp.employment_status === 'active' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'} px-3 py-2 rounded-pill`}>
                                                    {emp.employment_status || "Active"}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Middle: Details */}
                                        <div className="mt-3 bg-light rounded-3 p-3 mb-4">
                                            <div className="d-flex align-items-center mb-2">
                                                <i className="fas fa-briefcase text-muted me-3" style={{ width: "16px" }}></i>
                                                <span className="text-dark fw-medium" style={{ fontSize: "0.9rem" }}>{emp.designation || "Not Assigned"}</span>
                                            </div>
                                            <div className="d-flex align-items-center mb-2">
                                                <i className="fas fa-building text-muted me-3" style={{ width: "16px" }}></i>
                                                <span className="text-dark fw-medium" style={{ fontSize: "0.9rem" }}>{emp.department || "Not Assigned"}</span>
                                            </div>
                                            <div className="d-flex align-items-center">
                                                <i className="fas fa-id-badge text-muted me-3" style={{ width: "16px" }}></i>
                                                <span className="text-dark fw-medium" style={{ fontSize: "0.9rem" }}>{emp.employee_code || "N/A"}</span>
                                            </div>
                                        </div>

                                        {/* Bottom: Button */}
                                        <Link 
                                            to={`/boss/employee/${emp.id}`} 
                                            className="btn btn-outline-dark w-100 rounded-pill fw-semibold py-2"
                                        >
                                            View Full Profile <i className="fas fa-arrow-right ms-1" style={{ fontSize: "12px" }}></i>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Custom Animation CSS */}
            <style>
                {`
                    @keyframes slideUp {
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }
                    .hover-lift {
                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    }
                    .hover-lift:hover {
                        transform: translateY(-8px) !important;
                        box-shadow: 0 15px 30px rgba(0,0,0,0.08) !important;
                        border-color: #e2e8f0 !important;
                    }
                `}
            </style>
        </div>
    );
};

export default TeamDirectory;