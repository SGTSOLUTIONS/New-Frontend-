import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../api/axios";

const EmployeeProfileView = () => {
    const { id } = useParams();
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEmployee = async () => {
            try {
                const response = await api.get(`/admin/employees/${id}`);
                setEmployee(response.data?.data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchEmployee();
    }, [id]);

    if (loading) return <div className="p-5 text-center"><div className="spinner-border text-primary"></div></div>;
    if (!employee) return <div className="p-5 text-center text-danger">Employee not found.</div>;

    return (
        <div className="container-fluid py-4" style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
            
            <Link to="/boss/team" className="text-decoration-none text-muted mb-4 d-inline-block">
                <i className="fas fa-arrow-left me-2"></i> Back to Team Directory
            </Link>

            <div className="card border-0 shadow-sm rounded-4 p-5 max-w-800 mx-auto">
                <div className="d-flex align-items-center gap-4 border-bottom pb-4 mb-4">
                    <div className="bg-success text-white rounded-circle d-flex justify-content-center align-items-center fw-bold" style={{ width: "100px", height: "100px", fontSize: "40px" }}>
                        {employee.user?.name?.charAt(0) || "E"}
                    </div>
                    <div>
                        <h2 className="fw-bold mb-1">{employee.user?.name}</h2>
                        <p className="text-muted mb-2 fs-5">{employee.designation} • {employee.department}</p>
                        <span className="badge bg-success-subtle text-success px-3 py-2">
                            {employee.employment_status}
                        </span>
                    </div>
                </div>

                <h5 className="fw-bold mb-3">Contact Information</h5>
                <div className="row g-3 mb-4">
                    <div className="col-md-6">
                        <div className="bg-light p-3 rounded-3">
                            <small className="text-muted d-block">Email Address</small>
                            <strong>{employee.user?.email || "-"}</strong>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="bg-light p-3 rounded-3">
                            <small className="text-muted d-block">Phone Number</small>
                            <strong>{employee.user?.phone || "-"}</strong>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="bg-light p-3 rounded-3">
                            <small className="text-muted d-block">Joining Date</small>
                            <strong>{employee.joining_date || "-"}</strong>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="bg-light p-3 rounded-3">
                            <small className="text-muted d-block">Employee Code</small>
                            <strong>{employee.employee_code || "-"}</strong>
                        </div>
                    </div>
                </div>

                <h5 className="fw-bold mb-3">Bank & Statutory Details</h5>
                <div className="row g-3">
                    <div className="col-md-6">
                        <div className="bg-light p-3 rounded-3">
                            <small className="text-muted d-block">Bank Name</small>
                            <strong>{employee.bank_name || "Not provided"}</strong>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="bg-light p-3 rounded-3">
                            <small className="text-muted d-block">Account Number</small>
                            <strong>{employee.account_number || "Not provided"}</strong>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeProfileView;