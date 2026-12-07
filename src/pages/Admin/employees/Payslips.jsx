import React, { useEffect, useState } from "react";
import api from "../../../api/axios";

const months = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December",
];

const buildInitialForm = () => ({
    employee_id: "",
    month: String(new Date().getMonth() + 1),
    year: String(new Date().getFullYear()),

    working_days: "",
    lop_days: "0",

    gross_salary: "",
    deductions: "",
    net_salary: "",

    bank_name: "",
    account_number: "",

    paid_date: "",
    status: "pending",
});

const Payslips = () => {
    const [employees, setEmployees] = useState([]);
    const [payslips, setPayslips] = useState([]);
    const [form, setForm] = useState(buildInitialForm);
    const [year, setYear] = useState(String(new Date().getFullYear()));

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // ======================================================
    // LOAD EMPLOYEES
    // ======================================================

    const loadEmployees = async () => {
        try {
            const response = await api.get("/admin/employees", {
                params: { per_page: 100 },
            });

            const result = response.data?.data;

            setEmployees(
                Array.isArray(result)
                    ? result
                    : result?.data || []
            );
        } catch (err) {
            setError("Unable to load employee list.");
        }
    };

    // ======================================================
    // LOAD PAYSLIPS
    // ======================================================

    const loadPayslips = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/admin/payslips", {
                params: { year },
            });

            const result = response.data?.data;

            setPayslips(
                Array.isArray(result) ? result : result?.data || []
            );
        } catch (err) {
            setPayslips([]);
            setError(
                err.response?.data?.message ||
                "Unable to load payslips."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEmployees();
        loadPayslips();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [year]);

    // ======================================================
    // EMPLOYEE LOOKUP HELPER
    // ======================================================

    const findEmployee = (employeeId) =>
        employees.find(
            (emp) => String(emp.id) === String(employeeId)
        );

    // ======================================================
    // CALCULATIONS
    // ======================================================

    const calcLopAmount = (gross, workingDays, lopDays) => {
        const g = Number(gross) || 0;
        const wd = Number(workingDays) || 0;
        const ld = Number(lopDays) || 0;

        if (wd <= 0) return 0;

        return (g / wd) * ld;
    };

    const calcTotalDeductions = (deductions, lopAmount) =>
        (Number(deductions) || 0) + lopAmount;

    const calcNetSalary = (
        gross,
        deductions,
        workingDays,
        lopDays
    ) => {
        const g = Number(gross) || 0;
        const lopAmount = calcLopAmount(g, workingDays, lopDays);
        const total = calcTotalDeductions(deductions, lopAmount);

        return Math.max(0, g - total);
    };

    const recalcNet = (updated) => {
        updated.net_salary = calcNetSalary(
            updated.gross_salary,
            updated.deductions,
            updated.working_days,
            updated.lop_days
        ).toFixed(2);

        return updated;
    };

    // ======================================================
    // HANDLE CHANGE
    // ======================================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => {
            const updated = {
                ...previous,
                [name]: value,
            };

            if (name === "employee_id") {
                const emp = findEmployee(value);
                updated.bank_name = emp?.bank_name || "";
                updated.account_number = emp?.account_number || "";
            }

            if (name === "status" && value === "paid" && !updated.paid_date) {
                const today = new Date().toISOString().slice(0, 10);
                updated.paid_date = today;
            }

            if (
                [
                    "gross_salary",
                    "deductions",
                    "working_days",
                    "lop_days",
                ].includes(name)
            ) {
                recalcNet(updated);
            }

            return updated;
        });
    };

    // ======================================================
    // SUBMIT (GENERATE PDF)
    // ======================================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            // We send JSON now, not FormData
            const payload = {
                employee_id: form.employee_id,
                month: form.month,
                year: form.year,
                working_days: form.working_days || 0,
                lop_days: form.lop_days || 0,
                gross_salary: form.gross_salary || 0,
                deductions: form.deductions || 0,
                paid_date: form.paid_date || null,
                status: form.status || "pending",
            };

            // Call our new generate endpoint
            await api.post("/admin/payslips/generate", payload);

            setSuccess("Payslip generated successfully.");

            setForm(buildInitialForm());
            e.target.reset();

            setYear(form.year);
            await loadPayslips();
        } catch (err) {
            const validationErrors = err.response?.data?.errors;

            setError(
                validationErrors
                    ? Object.values(validationErrors).flat().join(" ")
                    : err.response?.data?.message ||
                      "Unable to generate payslip."
            );
        } finally {
            setSaving(false);
        }
    };

    // ======================================================
    // DOWNLOAD PDF (NEW)
    // ======================================================

    const handleDownload = async (payslipId, empName, monthStr, yearStr) => {
        try {
            setError("");
            // Request the PDF as a blob
            const response = await api.get(`/admin/payslips/${payslipId}/download`, {
                responseType: "blob", 
            });

            // Create a URL for the blob
            const blob = new Blob([response.data], { type: "application/pdf" });
            const url = window.URL.createObjectURL(blob);

            // Create a temporary link to trigger the download
            const link = document.createElement("a");
            link.href = url;
            
            // Set the filename
            const safeName = empName.replace(/\s+/g, '-');
            link.setAttribute("download", `Payslip-${safeName}-${yearStr}-${monthStr}.pdf`);
            
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

        } catch (err) {
            console.error(err);
            setError("Failed to download the PDF. Please try again.");
        }
    };

    // ======================================================
    // DELETE
    // ======================================================

    const handleDelete = async (id) => {
        if (
            !window.confirm(
                "Are you sure you want to delete this payslip?"
            )
        ) {
            return;
        }

        setError("");
        setSuccess("");

        try {
            await api.delete(`/admin/payslips/${id}`);
            setSuccess("Payslip deleted successfully.");
            await loadPayslips();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete payslip."
            );
        }
    };

    // ======================================================
    // HELPERS
    // ======================================================

    const employeeName = (payslip) =>
        payslip.employee?.user?.name ||
        payslip.employee?.name ||
        "Employee";

    const monthName = (month) =>
        months[Number(month) - 1] || "-";

    const formatCurrency = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2,
        })}`;

    const formatDate = (date) => {
        if (!date) return "—";

        const parsed = new Date(date);
        if (Number.isNaN(parsed.getTime())) return "—";

        return parsed.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const statusClass = (status) => {
        if (status === "paid") return "bg-success-subtle text-success";
        if (status === "generated") return "bg-primary-subtle text-primary";
        if (status === "pending") return "bg-warning-subtle text-warning";
        return "bg-light text-dark";
    };

    const selectedEmployee = findEmployee(form.employee_id);

    const lopAmountPreview = calcLopAmount(
        form.gross_salary,
        form.working_days,
        form.lop_days
    );

    const totalDeductionsPreview = calcTotalDeductions(
        form.deductions,
        lopAmountPreview
    );

    // ======================================================
    // UI
    // ======================================================

    return (
        <div className="container-fluid py-3">
            {/* HEADER */}
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="fw-bold mb-1">Employee Payslips</h4>
                    <p className="text-muted mb-0">
                        Generate and manage monthly employee payslips.
                    </p>
                </div>

                <select
                    className="form-select mt-3 mt-md-0"
                    style={{ width: "140px" }}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                >
                    {[2024, 2025, 2026, 2027, 2028].map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>
            </div>

            {/* ALERTS */}
            {error && (
                <div className="alert alert-danger alert-dismissible">
                    <i className="fas fa-exclamation-circle me-2"></i>
                    {error}
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setError("")}
                    />
                </div>
            )}

            {success && (
                <div className="alert alert-success alert-dismissible">
                    <i className="fas fa-check-circle me-2"></i>
                    {success}
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setSuccess("")}
                    />
                </div>
            )}

            {/* ==========================================
                FORM
            ========================================== */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-white py-3">
                    <h6 className="fw-bold mb-0">Generate New Payslip</h6>
                </div>

                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            {/* EMPLOYEE */}
                            <div className="col-md-6">
                                <label className="form-label">Employee *</label>
                                <select
                                    name="employee_id"
                                    className="form-select"
                                    value={form.employee_id}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Employee</option>
                                    {employees.map((employee) => {
                                        const hasStatutory =
                                            employee.uan_number ||
                                            employee.esi_number;

                                        return (
                                            <option
                                                key={employee.id}
                                                value={employee.id}
                                            >
                                                {employee.user?.name || employee.name}
                                                {" - "}
                                                {employee.employee_code}
                                                {hasStatutory ? "  •  PF/ESI" : ""}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            {/* MONTH */}
                            <div className="col-md-3">
                                <label className="form-label">Month *</label>
                                <select
                                    name="month"
                                    className="form-select"
                                    value={form.month}
                                    onChange={handleChange}
                                    required
                                >
                                    {months.map((month, index) => (
                                        <option key={month} value={index + 1}>
                                            {month}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* YEAR */}
                            <div className="col-md-3">
                                <label className="form-label">Year *</label>
                                <input
                                    type="number"
                                    name="year"
                                    className="form-control"
                                    min="2000"
                                    max="2100"
                                    value={form.year}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* WORKING DAYS */}
                            <div className="col-md-4">
                                <label className="form-label">Working Days *</label>
                                <input
                                    type="number"
                                    name="working_days"
                                    className="form-control"
                                    min="1"
                                    max="31"
                                    step="1"
                                    value={form.working_days}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* LOP DAYS */}
                            <div className="col-md-4">
                                <label className="form-label">LOP Days</label>
                                <input
                                    type="number"
                                    name="lop_days"
                                    className="form-control"
                                    min="0"
                                    max="31"
                                    step="0.5"
                                    value={form.lop_days}
                                    onChange={handleChange}
                                />
                                <small className="text-muted">
                                    Loss of Pay days (supports 0.5)
                                </small>
                            </div>

                            {/* STATUS */}
                            <div className="col-md-4">
                                <label className="form-label">Status</label>
                                <select
                                    name="status"
                                    className="form-select"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option value="pending">Pending</option>
                                    <option value="generated">Generated</option>
                                    <option value="paid">Paid</option>
                                </select>
                            </div>

                            {/* GROSS */}
                            <div className="col-md-4">
                                <label className="form-label">
                                    Gross Salary *
                                </label>
                                <input
                                    type="number"
                                    name="gross_salary"
                                    className="form-control"
                                    min="0"
                                    step="0.01"
                                    value={form.gross_salary}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* DEDUCTIONS */}
                            <div className="col-md-4">
                                <label className="form-label">
                                    Other Deductions
                                </label>
                                <input
                                    type="number"
                                    name="deductions"
                                    className="form-control"
                                    min="0"
                                    step="0.01"
                                    value={form.deductions}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* NET */}
                            <div className="col-md-4">
                                <label className="form-label">Net Salary</label>
                                <input
                                    type="number"
                                    name="net_salary"
                                    className="form-control"
                                    value={form.net_salary}
                                    readOnly
                                />
                            </div>

                            {/* PREVIEW HINT */}
                            {(form.gross_salary || form.deductions || form.lop_days) && (
                                <div className="col-12">
                                    <div className="alert alert-light border small mb-0">
                                        <div>
                                            <strong>Preview:</strong>{" "}
                                            {formatCurrency(form.gross_salary || 0)}{" "}
                                            −{" "}
                                            {formatCurrency(form.deductions || 0)}{" "}
                                            (deductions) −{" "}
                                            {formatCurrency(lopAmountPreview)}{" "}
                                            (LOP) ={" "}
                                            <strong>
                                                {formatCurrency(form.net_salary || 0)}
                                            </strong>
                                        </div>
                                        <div className="text-muted mt-1">
                                            Total Deductions (incl. LOP):{" "}
                                            {formatCurrency(totalDeductionsPreview)}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* BANK NAME — READ ONLY */}
                            <div className="col-md-4">
                                <label className="form-label d-flex align-items-center gap-1">
                                    Bank Name
                                    <i className="bi bi-lock-fill text-muted" style={{ fontSize: "12px" }}></i>
                                </label>
                                <input
                                    type="text"
                                    className="form-control bg-light"
                                    value={
                                        form.bank_name ||
                                        (selectedEmployee
                                            ? "Not provided"
                                            : "")
                                    }
                                    readOnly
                                    placeholder="Auto-filled from employee"
                                />
                                <small className="text-muted">
                                    Edit on employee page
                                </small>
                            </div>

                            {/* ACCOUNT — READ ONLY */}
                            <div className="col-md-4">
                                <label className="form-label d-flex align-items-center gap-1">
                                    Account Number
                                    <i className="bi bi-lock-fill text-muted" style={{ fontSize: "12px" }}></i>
                                </label>
                                <input
                                    type="text"
                                    className="form-control bg-light"
                                    value={
                                        form.account_number ||
                                        (selectedEmployee
                                            ? "Not provided"
                                            : "")
                                    }
                                    readOnly
                                    placeholder="Auto-filled from employee"
                                />
                                <small className="text-muted">
                                    Edit on employee page
                                </small>
                            </div>

                            {/* PAID DATE */}
                            <div className="col-md-4">
                                <label className="form-label">Paid Date</label>
                                <input
                                    type="date"
                                    name="paid_date"
                                    className="form-control"
                                    value={form.paid_date}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* SUBMIT (GENERATE) */}
                            <div className="col-12 mt-4">
                                <button
                                    type="submit"
                                    className="btn btn-success"
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Generating PDF...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-file-pdf me-2"></i>
                                            Generate Payslip
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            {/* ==========================================
                RECORDS TABLE
            ========================================== */}
            <div className="card border-0 shadow-sm">
                <div className="card-header bg-white py-3">
                    <h6 className="fw-bold mb-0">
                        Payslip Records - {year}
                    </h6>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                            <tr>
                                <th className="ps-3">#</th>
                                <th>Employee</th>
                                <th>Month</th>
                                <th>Year</th>
                                <th>Working<br />Days</th>
                                <th>LOP<br />Days</th>
                                <th>Gross Salary</th>
                                <th>Deductions</th>
                                <th>Net Salary</th>
                                <th>Paid Date</th>
                                <th>Status</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="12" className="text-center py-4">
                                        <div className="spinner-border text-success"></div>
                                        <div className="text-muted mt-2">
                                            Loading payslips...
                                        </div>
                                    </td>
                                </tr>
                            ) : payslips.length === 0 ? (
                                <tr>
                                    <td colSpan="12" className="text-center text-muted py-4">
                                        No payslips found for {year}.
                                    </td>
                                </tr>
                            ) : (
                                payslips.map((payslip, index) => (
                                    <tr key={payslip.id}>
                                        <td className="ps-3">{index + 1}</td>
                                        <td className="fw-semibold">
                                            {employeeName(payslip)}
                                        </td>
                                        <td>{monthName(payslip.month)}</td>
                                        <td>{payslip.year}</td>
                                        <td>
                                            {payslip.working_days ?? "—"}
                                        </td>
                                        <td>
                                            {payslip.lop_days ?? "—"}
                                        </td>
                                        <td>
                                            {formatCurrency(payslip.gross_salary)}
                                        </td>
                                        <td>
                                            {formatCurrency(payslip.deductions)}
                                        </td>
                                        <td className="fw-semibold">
                                            {formatCurrency(payslip.net_salary)}
                                        </td>
                                        <td>
                                            {formatDate(payslip.paid_date)}
                                        </td>
                                        <td>
                                            <span
                                                className={`badge rounded-pill px-3 py-2 ${statusClass(
                                                    payslip.status || "pending"
                                                )}`}
                                            >
                                                {payslip.status
                                                    ? payslip.status.charAt(0).toUpperCase() +
                                                      payslip.status.slice(1)
                                                    : "Pending"}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <div className="d-flex justify-content-center gap-2">
                                                
                                                {/* UPDATE: Button now calls the download function */}
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    title="Download Payslip"
                                                    onClick={() => handleDownload(
                                                        payslip.id, 
                                                        employeeName(payslip), 
                                                        monthName(payslip.month), 
                                                        payslip.year
                                                    )}
                                                >
                                                    <i className="fas fa-download"></i>
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-danger"
                                                    title="Delete Payslip"
                                                    onClick={() => handleDelete(payslip.id)}
                                                >
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Payslips;