import React, { useEffect, useState } from "react";
import api from "../../api/axios";

import "../../assets/css/employee-salary.css";

const EmployeeSalary = () => {
    const currentYear = new Date().getFullYear();

    const [selectedYear, setSelectedYear] = useState(String(currentYear));

    const [salary, setSalary] = useState({
        basic_salary: 0,
        hra: 0,
        conveyance_allowance: 0,
        medical_allowance: 0,
        other_allowances: 0,
        pf_deduction: 0,
        esi_deduction: 0,
        professional_tax: 0,
        lop: 0, 
        other_deductions: 0,
        gross_salary: 0,
        total_deductions: 0,
        net_salary: 0,
    });

    const [salaryHistory, setSalaryHistory] = useState([]);
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ADDED: State for the Modal
    const [selectedRevision, setSelectedRevision] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        fetchSalary();
    }, [selectedYear]);

    const fetchSalary = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/employee/salary", {
                params: {
                    year: selectedYear,
                },
            });

            const data = response.data?.data || response.data;

            setEmployee(data.employee || null);

            setSalary((prev) => ({
                ...prev,
                ...(data.salary || {}),
            }));

            // API history contains salary revisions, not payment transactions.
            setSalaryHistory(data.history || data.salary_history || []);

        } catch (err) {
            console.error("Salary fetch error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load salary information."
            );

            setSalaryHistory([]);
            setEmployee(null);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(Number(amount || 0));
    };

    const years = Array.from(
        { length: 5 },
        (_, index) => currentYear - index
    );

    const earnings = [
        { label: "Basic Salary", value: salary.basic_salary },
        { label: "House Rent Allowance (HRA)", value: salary.hra },
        { label: "Conveyance Allowance", value: salary.conveyance_allowance },
        { label: "Medical Allowance", value: salary.medical_allowance },
        { label: "Other Allowances", value: salary.other_allowances },
    ];

    const deductions = [
        { label: "Provident Fund (PF)", value: salary.pf_deduction },
        { label: "Employee State Insurance (ESI)", value: salary.esi_deduction },
        { label: "Professional Tax", value: salary.professional_tax },
        { label: "Loss of Pay (LOP)", value: salary.lop, isRed: true }, 
        { label: "Other Deductions", value: salary.other_deductions },
    ];

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="employee-salary-page">

            {/* Page Heading */}
            <div className="employee-page-heading">
                <div>
                    <h4>Salary Details</h4>
                    <p>View your salary structure and payment history</p>
                </div>

                <button
                    className="btn btn-outline-success btn-sm"
                    onClick={fetchSalary}
                    disabled={loading}
                >
                    <i className="fas fa-sync-alt me-2"></i>
                    Refresh
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="alert alert-warning">
                    <i className="fas fa-circle-exclamation me-2"></i>
                    {error}
                </div>
            )}

            {/* Year Filter */}
            <div className="salary-filter-card">
                <div>
                    <label htmlFor="salaryYear">Select Financial Year / Calendar Year</label>

                    <select
                        id="salaryYear"
                        className="form-select"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                    >
                        {years.map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Employee Information */}
            {!loading && employee && (
                <div className="salary-employee-card">
                    <div className="salary-employee-heading">
                        <div className="salary-employee-avatar">
                            <i className="fas fa-user"></i>
                        </div>
                        <div>
                            <h5>{employee.name || "Employee"}</h5>
                            <p>{employee.employee_code || "Employee ID not available"}</p>
                        </div>
                    </div>
                    <div className="salary-employee-details">
                        <div><span>Employee Name</span><strong>{employee.name || "-"}</strong></div>
                        <div><span>Employee ID</span><strong>{employee.employee_code || "-"}</strong></div>
                        <div><span>Designation</span><strong>{employee.designation || "-"}</strong></div>
                        <div><span>Department</span><strong>{employee.department || "-"}</strong></div>
                        <div><span>Email</span><strong>{employee.email || "-"}</strong></div>
                        <div><span>Employment Status</span><strong className="text-capitalize">{employee.employment_status || "-"}</strong></div>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="salary-loading">
                    <div className="spinner-border text-success"></div>
                    <p>Loading salary information...</p>
                </div>
            ) : (
                <>
                    {/* Net Salary Overview */}
                    <div className="salary-highlight-card">
                        <div>
                            <span>Monthly Net Salary</span>
                            <h2>{formatCurrency(salary.net_salary)}</h2>
                            <small>
                                <i className="fas fa-wallet me-2"></i>
                                Take-home salary after deductions
                            </small>
                        </div>

                        <div className="salary-highlight-icon">
                            <i className="fas fa-indian-rupee-sign"></i>
                        </div>
                    </div>

                    {/* Salary Summary */}
                    <div className="row g-3 salary-summary-row">

                        <div className="col-md-6">
                            <div className="salary-summary-card">
                                <div className="salary-summary-icon earnings">
                                    <i className="fas fa-arrow-trend-up"></i>
                                </div>

                                <div>
                                    <span>Gross Salary</span>
                                    <h3>{formatCurrency(salary.gross_salary)}</h3>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-6">
                            <div className="salary-summary-card">
                                <div className="salary-summary-icon deductions">
                                    <i className="fas fa-arrow-trend-down"></i>
                                </div>

                                <div>
                                    <span>Total Deductions</span>
                                    <h3>{formatCurrency(salary.total_deductions)}</h3>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Salary Breakdown */}
                    <div className="row g-3">

                        {/* Earnings */}
                        <div className="col-lg-6">
                            <div className="salary-breakdown-card">
                                <div className="salary-section-heading">
                                    <div>
                                        <h5>
                                            <i className="fas fa-plus-circle me-2"></i>
                                            Earnings
                                        </h5>
                                        <p>Monthly salary components</p>
                                    </div>
                                </div>

                                <div className="salary-component-list">
                                    {earnings.map((item) => (
                                        <div className="salary-component-item" key={item.label}>
                                            <span>{item.label}</span>
                                            <strong>{formatCurrency(item.value)}</strong>
                                        </div>
                                    ))}
                                </div>

                                <div className="salary-component-total earnings-total">
                                    <span>Gross Salary</span>
                                    <strong>{formatCurrency(salary.gross_salary)}</strong>
                                </div>
                            </div>
                        </div>

                        {/* Deductions */}
                        <div className="col-lg-6">
                            <div className="salary-breakdown-card">
                                <div className="salary-section-heading">
                                    <div>
                                        <h5>
                                            <i className="fas fa-minus-circle me-2"></i>
                                            Deductions
                                        </h5>
                                        <p>Monthly statutory and other deductions</p>
                                    </div>
                                </div>

                                <div className="salary-component-list">
                                    {deductions.map((item) => (
                                        <div className="salary-component-item" key={item.label}>
                                            <span className={item.isRed ? "text-danger fw-bold" : ""}>
                                                {item.label}
                                            </span>
                                            <strong className={item.isRed ? "text-danger" : ""}>
                                                {formatCurrency(item.value)}
                                            </strong>
                                        </div>
                                    ))}
                                </div>

                                <div className="salary-component-total deductions-total">
                                    <span>Total Deductions</span>
                                    <strong>{formatCurrency(salary.total_deductions)}</strong>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Net Salary Calculation */}
                    <div className="salary-calculation-card">
                        <div>
                            <span>Gross Salary</span>
                            <strong>{formatCurrency(salary.gross_salary)}</strong>
                        </div>

                        <div className="calculation-minus">
                            <i className="fas fa-minus"></i>
                        </div>

                        <div>
                            <span>Total Deductions</span>
                            <strong>{formatCurrency(salary.total_deductions)}</strong>
                        </div>

                        <div className="calculation-equals">
                            <i className="fas fa-equals"></i>
                        </div>

                        <div className="calculation-net">
                            <span>Net Salary</span>
                            <strong>{formatCurrency(salary.net_salary)}</strong>
                        </div>
                    </div>

                    {/* Salary History */}
                    <div className="salary-history-card">
                        <div className="salary-section-heading">
                            <div>
                                <h5>
                                    <i className="fas fa-clock-rotate-left me-2"></i>
                                    Salary Revision History
                                </h5>
                                <p>Your salary structure and revision records</p>
                            </div>

                            <span className="salary-history-count">
                                {salaryHistory.length} Records
                            </span>
                        </div>

                        {salaryHistory.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table salary-history-table mb-0">
                                    <thead>
                                        <tr>
                                            <th>Effective From</th>
                                            <th>Effective To</th>
                                            <th>Basic Salary</th>
                                            <th>Gross Salary</th>
                                            <th>Deductions</th>
                                            <th>Net Salary</th>
                                            <th className="text-center">Actions</th> {/* ADDED */}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {salaryHistory.map((record, index) => {
                                            // Calculate deductions manually just in case API doesn't send the total
                                            const historyDeductions = 
                                                Number(record.pf_deduction || record.pf || 0) + 
                                                Number(record.esi_deduction || record.esi || 0) + 
                                                Number(record.professional_tax || 0) + 
                                                Number(record.lop || 0) + 
                                                Number(record.other_deductions || 0);

                                            return (
                                                <tr key={record.id || index}>
                                                    <td>
                                                        <strong>{formatDate(record.effective_from)}</strong>
                                                    </td>
                                                    <td>{record.effective_to ? formatDate(record.effective_to) : "Currently applicable"}</td>
                                                    <td>{formatCurrency(record.basic_salary)}</td>
                                                    <td>{formatCurrency(record.gross_salary)}</td>
                                                    <td>{formatCurrency(record.total_deductions || historyDeductions)}</td>
                                                    <td className="salary-net-value">{formatCurrency(record.net_salary)}</td>
                                                    
                                                    {/* ADDED DETAILS BUTTON */}
                                                    <td className="text-center">
                                                        <button 
                                                            type="button" 
                                                            className="btn btn-sm btn-outline-primary"
                                                            onClick={() => {
                                                                setSelectedRevision(record);
                                                                setShowModal(true);
                                                            }}
                                                        >
                                                            Details
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="salary-empty">
                                <i className="fas fa-file-invoice-dollar"></i>
                                <h6>No Salary Records</h6>
                                <p>No salary revision records are available.</p>
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* ==========================================
                DETAILS MODAL
            ========================================== */}
            {showModal && selectedRevision && (
                <div 
                    className="modal fade show d-block" 
                    style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }} 
                    tabIndex="-1"
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <div className="modal-header bg-light border-0">
                                <h5 className="modal-title fw-bold">
                                    Salary Breakdown: {formatDate(selectedRevision.effective_from)}
                                </h5>
                                <button 
                                    type="button" 
                                    className="btn-close" 
                                    onClick={() => setShowModal(false)}
                                ></button>
                            </div>
                            
                            <div className="modal-body p-4">
                                <div className="row g-4">
                                    {/* Earnings Column */}
                                    <div className="col-md-6">
                                        <h6 className="text-success fw-bold mb-3 border-bottom pb-2">Earnings</h6>
                                        
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Basic Salary</span>
                                            <strong>{formatCurrency(selectedRevision.basic_salary)}</strong>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">HRA</span>
                                            <strong>{formatCurrency(selectedRevision.hra)}</strong>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Conveyance Allowance</span>
                                            <strong>{formatCurrency(selectedRevision.conveyance_allowance)}</strong>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Medical Allowance</span>
                                            <strong>{formatCurrency(selectedRevision.medical_allowance)}</strong>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Other Allowances</span>
                                            <strong>{formatCurrency(selectedRevision.other_allowances)}</strong>
                                        </div>
                                        
                                        <hr />
                                        <div className="d-flex justify-content-between text-success fw-bold fs-6">
                                            <span>Gross Total</span>
                                            <span>{formatCurrency(selectedRevision.gross_salary)}</span>
                                        </div>
                                    </div>

                                    {/* Deductions Column */}
                                    <div className="col-md-6">
                                        <h6 className="text-danger fw-bold mb-3 border-bottom pb-2">Deductions</h6>
                                        
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Provident Fund (PF)</span>
                                            <strong>{formatCurrency(selectedRevision.pf_deduction || selectedRevision.pf)}</strong>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">ESI</span>
                                            <strong>{formatCurrency(selectedRevision.esi_deduction || selectedRevision.esi)}</strong>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Professional Tax</span>
                                            <strong>{formatCurrency(selectedRevision.professional_tax)}</strong>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2 text-danger">
                                            <span>Loss of Pay (LOP)</span>
                                            <strong>{formatCurrency(selectedRevision.lop)}</strong>
                                        </div>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Other Deductions</span>
                                            <strong>{formatCurrency(selectedRevision.other_deductions)}</strong>
                                        </div>
                                        
                                        <hr />
                                        <div className="d-flex justify-content-between text-danger fw-bold fs-6">
                                            <span>Total Deductions</span>
                                            <span>
                                                {formatCurrency(
                                                    Number(selectedRevision.pf_deduction || selectedRevision.pf || 0) + 
                                                    Number(selectedRevision.esi_deduction || selectedRevision.esi || 0) + 
                                                    Number(selectedRevision.professional_tax || 0) + 
                                                    Number(selectedRevision.lop || 0) + 
                                                    Number(selectedRevision.other_deductions || 0)
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Net Salary Summary */}
                                <div className="alert alert-success mt-4 mb-0 d-flex justify-content-between align-items-center border-0 shadow-sm">
                                    <span className="fw-bold fs-6">Net Monthly Salary</span>
                                    <span className="fw-bold fs-4">{formatCurrency(selectedRevision.net_salary)}</span>
                                </div>
                            </div>
                            
                            <div className="modal-footer border-0 bg-light">
                                <button 
                                    type="button" 
                                    className="btn btn-secondary px-4" 
                                    onClick={() => setShowModal(false)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default EmployeeSalary;