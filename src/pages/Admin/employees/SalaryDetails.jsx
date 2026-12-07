import React, { useEffect, useState } from "react";
import api from "../../../api/axios";

const currency = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const SalaryDetails = () => {
    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState("");
    const [employee, setEmployee] = useState(null);
    const [salaries, setSalaries] = useState([]);

    const [loadingEmployees, setLoadingEmployees] = useState(true);
    const [loadingSalary, setLoadingSalary] = useState(false);
    const [error, setError] = useState("");

    const initialSalaryForm = {
        basic_salary: "",
        hra: "",
        allowances: "",
        pf: "",
        esi: "",
        professional_tax: "",
        lop: "",
        other_deductions: "",
        effective_from: new Date().toLocaleDateString("en-CA"),
        effective_to: "",
    };

    const [showSalaryForm, setShowSalaryForm] = useState(false);
    const [editingSalaryId, setEditingSalaryId] = useState(null);
    const [showEndSalaryForm, setShowEndSalaryForm] = useState(false);
    const [endingSalaryId, setEndingSalaryId] = useState(null);
    const [endSalaryDate, setEndSalaryDate] = useState("");
    const [savingEndSalary, setSavingEndSalary] = useState(false);
    const [savingSalary, setSavingSalary] = useState(false);
    const [salaryForm, setSalaryForm] = useState(initialSalaryForm);
    const [salaryErrors, setSalaryErrors] = useState({});

    // ==========================================
    // LOAD EMPLOYEES
    // ==========================================

    const loadEmployees = async () => {
        setLoadingEmployees(true);
        setError("");

        try {
            const response = await api.get("/admin/employees", {
                params: { per_page: 100 },
            });

            const result = response.data?.data;

            const records = Array.isArray(result)
                ? result
                : result?.data || [];

            setEmployees(records);

            if (records.length > 0) {
                setSelectedEmployee(String(records[0].id));
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load employees."
            );
        } finally {
            setLoadingEmployees(false);
        }
    };

    useEffect(() => {
        loadEmployees();
    }, []);

    // ==========================================
    // LOAD SELECTED EMPLOYEE SALARY
    // ==========================================

    const loadSalaryDetails = async (employeeId) => {
        if (!employeeId) {
            setEmployee(null);
            setSalaries([]);
            return;
        }

        setLoadingSalary(true);
        setError("");

        try {
            const response = await api.get(
                `/admin/employees/${employeeId}/salary`
            );

            const result = response.data?.data;

            setEmployee(result || null);

            const salaryRecords = Array.isArray(result?.salaries)
                ? result.salaries
                : [];

            setSalaries(
                salaryRecords.sort((a, b) =>
                    String(b.effective_from || "").localeCompare(
                        String(a.effective_from || "")
                    )
                )
            );
        } catch (err) {
            setEmployee(null);
            setSalaries([]);

            setError(
                err.response?.data?.message ||
                "Unable to load salary details."
            );
        } finally {
            setLoadingSalary(false);
        }
    };

    useEffect(() => {
        if (selectedEmployee) {
            loadSalaryDetails(selectedEmployee);
        }
    }, [selectedEmployee]);

    // ==========================================
    // CURRENT SALARY
    // ==========================================

    const currentSalary =
        salaries.find((salary) => {
            const today = new Date().toISOString().slice(0, 10);

            return (
                salary.effective_from <= today &&
                (!salary.effective_to || salary.effective_to >= today)
            );
        }) || salaries[0] || null;

    const totalDeductions = currentSalary
        ? Number(currentSalary.pf || 0) +
          Number(currentSalary.esi || 0) +
          Number(currentSalary.professional_tax || 0) +
          Number(currentSalary.lop || 0) +
          Number(currentSalary.other_deductions || 0)
        : 0;

    // ==========================================
    // DATE FORMAT
    // ==========================================

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(`${date}`.slice(0, 10) + "T00:00:00")
            .toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
            });
    };

    // ==========================================
    // ADD / REVISE SALARY
    // ==========================================

    const handleSalarySubmit = async (e) => {
        e.preventDefault();

        if (!selectedEmployee) {
            setError("Please select an employee.");
            return;
        }

        setSavingSalary(true);
        setError("");
        setSalaryErrors({});

        try {
            if (editingSalaryId) {
                await api.put(
                    `/admin/employees/${selectedEmployee}/salary/${editingSalaryId}`,
                    {
                        basic_salary: salaryForm.basic_salary,
                        hra: salaryForm.hra,
                        allowances: salaryForm.allowances,
                        pf: salaryForm.pf,
                        esi: salaryForm.esi,
                        professional_tax: salaryForm.professional_tax,
                        lop: salaryForm.lop,
                        other_deductions: salaryForm.other_deductions,
                        effective_from: salaryForm.effective_from,
                        effective_to: salaryForm.effective_to || null,
                    }
                );
            } else {
                await api.post(
                    `/admin/employees/${selectedEmployee}/salary`,
                    salaryForm
                );
            }

            setShowSalaryForm(false);
            setEditingSalaryId(null);
            setSalaryForm(initialSalaryForm);
            await loadSalaryDetails(selectedEmployee);

            window.alert(
                editingSalaryId
                    ? "Salary record updated successfully."
                    : "Salary details saved successfully."
            );
        } catch (err) {
            if (err.response?.status === 422) {
                setSalaryErrors(err.response.data?.errors || {});
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to save salary details."
                );
            }
        } finally {
            setSavingSalary(false);
        }
    };

    const handleEditSalary = (salary) => {
        setEditingSalaryId(salary.id);
        setSalaryForm({
            basic_salary: salary.basic_salary ?? "0",
            hra: salary.hra ?? "0",
            allowances: salary.allowances ?? "0",
            pf: salary.pf ?? "0",
            esi: salary.esi ?? "0",
            professional_tax: salary.professional_tax ?? "0",
            lop: salary.lop ?? "0",
            other_deductions: salary.other_deductions ?? "0",
            effective_from: String(salary.effective_from || "").slice(0, 10),
            effective_to: salary.effective_to
                ? String(salary.effective_to).slice(0, 10)
                : "",
        });
        setSalaryErrors({});
        setShowSalaryForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const openEndSalaryForm = (salary) => {
        setEndingSalaryId(salary.id);
        setEndSalaryDate(
            salary.effective_to
                ? String(salary.effective_to).slice(0, 10)
                : new Date().toLocaleDateString("en-CA")
        );
        setShowEndSalaryForm(true);
        setError("");
    };

    const handleEndSalary = async (e) => {
        e.preventDefault();

        if (!endingSalaryId || !selectedEmployee || !endSalaryDate) {
            return;
        }

        setSavingEndSalary(true);
        setError("");

        try {
            await api.patch(
                `/admin/employees/${selectedEmployee}/salary/${endingSalaryId}/end`,
                { effective_to: endSalaryDate }
            );

            setShowEndSalaryForm(false);
            setEndingSalaryId(null);
            setEndSalaryDate("");
            await loadSalaryDetails(selectedEmployee);
            window.alert("Salary period ended successfully.");
        } catch (err) {
            if (err.response?.status === 422) {
                const errors = err.response.data?.errors || {};
                setError(
                    errors.effective_to?.[0] ||
                    err.response.data?.message ||
                    "Unable to end salary period."
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to end salary period."
                );
            }
        } finally {
            setSavingEndSalary(false);
        }
    };

    const closeSalaryForm = () => {
        setShowSalaryForm(false);
        setEditingSalaryId(null);
        setSalaryForm(initialSalaryForm);
        setSalaryErrors({});
    };

    const updateSalaryField = (name, value) => {
        setSalaryForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setSalaryErrors((previous) => ({
            ...previous,
            [name]: undefined,
        }));
    };

    return (
        <div className="container-fluid py-3">

            {/* PAGE HEADER */}

            <div className="mb-4">
                <h4 className="fw-bold mb-1">Employee Salary Details</h4>
                <p className="text-muted mb-0">
                    View employee salary structure and salary history.
                </p>
            </div>

            {/* ERROR */}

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

            {/* EMPLOYEE SELECTION */}

            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <div className="row align-items-end g-3">

                        <div className="col-md-6">
                            <label className="form-label fw-semibold">
                                Select Employee
                            </label>

                            <select
                                className="form-select"
                                value={selectedEmployee}
                                onChange={(e) =>
                                    setSelectedEmployee(e.target.value)
                                }
                                disabled={loadingEmployees}
                            >
                                <option value="">
                                    {loadingEmployees
                                        ? "Loading employees..."
                                        : "Select Employee"}
                                </option>

                                {employees.map((item) => (
                                    <option
                                        key={item.id}
                                        value={item.id}
                                    >
                                        {item.user?.name || item.name}
                                        {" - "}
                                        {item.employee_code}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-6 d-flex gap-2 flex-wrap">
                            <button
                                type="button"
                                className="btn btn-outline-success"
                                disabled={!selectedEmployee || loadingSalary}
                                onClick={() =>
                                    loadSalaryDetails(selectedEmployee)
                                }
                            >
                                <i className="fas fa-sync-alt me-2"></i>
                                Refresh Salary
                            </button>

                            <button
                                type="button"
                                className="btn btn-success"
                                disabled={!selectedEmployee || loadingSalary}
                                onClick={() => {
                                    setEditingSalaryId(null);
                                    setSalaryForm({
                                        ...initialSalaryForm,
                                        effective_from: new Date().toLocaleDateString("en-CA"),
                                    });
                                    setSalaryErrors({});
                                    setShowSalaryForm(true);
                                }}
                            >
                                <i className="fas fa-plus me-2"></i>
                                Add / Revise Salary
                            </button>
                        </div>

                    </div>
                </div>
            </div>

            {loadingSalary ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-success"></div>
                    <p className="text-muted mt-2">
                        Loading salary details...
                    </p>
                </div>
            ) : !employee ? (
                <div className="card border-0 shadow-sm">
                    <div className="card-body text-center py-5 text-muted">
                        Select an employee to view salary details.
                    </div>
                </div>
            ) : (
                <>
                    {/* EMPLOYEE INFORMATION */}

                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            <div className="row g-3">
                                <div className="col-md-4">
                                    <small className="text-muted">
                                        Employee Name
                                    </small>
                                    <h6 className="fw-bold mb-0">
                                        {employee.user?.name || "-"}
                                    </h6>
                                </div>

                                <div className="col-md-4">
                                    <small className="text-muted">
                                        Employee Code
                                    </small>
                                    <h6 className="fw-bold mb-0">
                                        {employee.employee_code || "-"}
                                    </h6>
                                </div>

                                <div className="col-md-4">
                                    <small className="text-muted">
                                        Department
                                    </small>
                                    <h6 className="fw-bold mb-0">
                                        {employee.department || "-"}
                                    </h6>
                                </div>

                                <div className="col-md-4">
                                    <small className="text-muted">
                                        Designation
                                    </small>
                                    <h6 className="fw-bold mb-0">
                                        {employee.designation || "-"}
                                    </h6>
                                </div>

                                <div className="col-md-4">
                                    <small className="text-muted">
                                        Email
                                    </small>
                                    <h6 className="fw-bold mb-0">
                                        {employee.user?.email || "-"}
                                    </h6>
                                </div>

                                <div className="col-md-4">
                                    <small className="text-muted">
                                        Employment Status
                                    </small>
                                    <h6 className="fw-bold mb-0">
                                        {employee.employment_status || "-"}
                                    </h6>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ADD / REVISE SALARY FORM */}

                    {showSalaryForm && (
                        <div className="card border-0 shadow-sm mb-4">
                            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                                <h6 className="fw-bold mb-0">
                                    {editingSalaryId ? "Edit Salary Record" : "Add / Revise Employee Salary"}
                                </h6>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={closeSalaryForm}
                                    disabled={savingSalary}
                                    aria-label="Close"
                                ></button>
                            </div>

                            <form onSubmit={handleSalarySubmit}>
                                <div className="card-body">
                                    <div className="alert alert-info">
                                        {editingSalaryId
                                            ? "You can edit both effective dates. The previous salary period will be adjusted automatically when the start date changes. The next salary period cannot overlap."
                                            : "The previous salary record will automatically close one day before this salary's effective date."}
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label fw-semibold">
                                            Effective From <span className="text-danger">*</span>
                                        </label>

                                        <input
                                            type="date"
                                            className={`form-control ${
                                                salaryErrors.effective_from ? "is-invalid" : ""
                                            }`}
                                            value={salaryForm.effective_from}
                                            onChange={(e) =>
                                                updateSalaryField("effective_from", e.target.value)
                                            }
                                            required
                                        />

                                        {salaryErrors.effective_from && (
                                            <div className="invalid-feedback">
                                                {salaryErrors.effective_from[0]}
                                            </div>
                                        )}
                                    </div>

                                    {editingSalaryId && (
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold">
                                                Effective To
                                            </label>

                                            <input
                                                type="date"
                                                className={`form-control ${
                                                    salaryErrors.effective_to ? "is-invalid" : ""
                                                }`}
                                                value={salaryForm.effective_to || ""}
                                                min={salaryForm.effective_from || undefined}
                                                onChange={(e) =>
                                                    updateSalaryField("effective_to", e.target.value)
                                                }
                                            />

                                            <small className="text-muted">
                                                Leave blank if this salary period has no end date.
                                            </small>

                                            {salaryErrors.effective_to && (
                                                <div className="invalid-feedback">
                                                    {salaryErrors.effective_to[0]}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <h6 className="fw-bold text-success mb-3">
                                        Earnings
                                    </h6>

                                    <div className="row g-3">
                                        {[
                                            ["basic_salary", "Basic Salary"],
                                            ["hra", "HRA"],
                                            ["allowances", "Allowances"],
                                        ].map(([name, label]) => (
                                            <div className="col-md-4" key={name}>
                                                <label className="form-label fw-semibold">
                                                    {label}
                                                </label>

                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    className={`form-control ${
                                                        salaryErrors[name] ? "is-invalid" : ""
                                                    }`}
                                                    value={salaryForm[name]}
                                                    onChange={(e) =>
                                                        updateSalaryField(name, e.target.value)
                                                    }
                                                    required
                                                />

                                                {salaryErrors[name] && (
                                                    <div className="invalid-feedback">
                                                        {salaryErrors[name][0]}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    <hr />

                                    <h6 className="fw-bold text-danger mb-3">
                                        Deductions
                                    </h6>

                                    <div className="row g-3">
                                        {[
                                            ["pf", "Provident Fund (PF)"],
                                            ["esi", "ESI"],
                                            ["professional_tax", "Professional Tax"],
                                            ["lop", "Loss of Pay (LOP)"],
                                            ["other_deductions", "Other Deductions"],
                                        ].map(([name, label]) => (
                                            <div className="col-md-3" key={name}>
                                                <label className="form-label fw-semibold">
                                                    {label}
                                                </label>

                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    className={`form-control ${
                                                        salaryErrors[name] ? "is-invalid" : ""
                                                    }`}
                                                    value={salaryForm[name]}
                                                    onChange={(e) =>
                                                        updateSalaryField(name, e.target.value)
                                                    }
                                                    required
                                                />

                                                {salaryErrors[name] && (
                                                    <div className="invalid-feedback">
                                                        {salaryErrors[name][0]}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="card-footer bg-white d-flex justify-content-end gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-light"
                                        onClick={closeSalaryForm}
                                        disabled={savingSalary}
                                    >
                                        <i className="fas fa-times me-2"></i>
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-success"
                                        disabled={savingSalary}
                                    >
                                        {savingSalary ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <i className="fas fa-save me-2"></i>
                                                {editingSalaryId ? "Update Salary" : "Save Salary"}
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* CURRENT SALARY SUMMARY */}

                    {currentSalary ? (
                        <>
                            <div className="row g-3 mb-4">

                                <div className="col-md-4">
                                    <div className="card border-0 shadow-sm h-100">
                                        <div className="card-body">
                                            <span className="text-muted">
                                                Gross Salary
                                            </span>
                                            <h4 className="fw-bold text-success mt-2">
                                                {currency(currentSalary.gross_salary)}
                                            </h4>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-4">
                                    <div className="card border-0 shadow-sm h-100">
                                        <div className="card-body">
                                            <span className="text-muted">
                                                Total Deductions
                                            </span>
                                            <h4 className="fw-bold text-danger mt-2">
                                                {currency(totalDeductions)}
                                            </h4>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-4">
                                    <div className="card border-0 shadow-sm h-100">
                                        <div className="card-body">
                                            <span className="text-muted">
                                                Net Salary
                                            </span>
                                            <h4 className="fw-bold text-primary mt-2">
                                                {currency(currentSalary.net_salary)}
                                            </h4>
                                        </div>
                                    </div>
                                </div>

                            </div>

                            {/* SALARY BREAKDOWN */}

                            <div className="card border-0 shadow-sm mb-4">
                                <div className="card-header bg-white py-3">
                                    <h6 className="fw-bold mb-0">
                                        Salary Breakdown
                                    </h6>
                                </div>

                                <div className="card-body">
                                    <div className="row g-3">

                                        <div className="col-md-6">
                                            <h6 className="text-success mb-3">
                                                Earnings
                                            </h6>

                                            <table className="table table-sm">
                                                <tbody>
                                                    <tr>
                                                        <td>Basic Salary</td>
                                                        <td className="text-end fw-semibold">
                                                            {currency(currentSalary.basic_salary)}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td>HRA</td>
                                                        <td className="text-end fw-semibold">
                                                            {currency(currentSalary.hra)}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td>Allowances</td>
                                                        <td className="text-end fw-semibold">
                                                            {currency(currentSalary.allowances)}
                                                        </td>
                                                    </tr>
                                                    <tr className="table-light">
                                                        <th>Gross Salary</th>
                                                        <th className="text-end">
                                                            {currency(currentSalary.gross_salary)}
                                                        </th>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>

                                        <div className="col-md-6">
                                            <h6 className="text-danger mb-3">
                                                Deductions
                                            </h6>

                                            <table className="table table-sm">
                                                <tbody>
                                                    <tr>
                                                        <td>Provident Fund (PF)</td>
                                                        <td className="text-end fw-semibold">
                                                            {currency(currentSalary.pf)}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td>ESI</td>
                                                        <td className="text-end fw-semibold">
                                                            {currency(currentSalary.esi)}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td>Professional Tax</td>
                                                        <td className="text-end fw-semibold">
                                                            {currency(currentSalary.professional_tax)}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td className="text-danger fw-semibold">Loss of Pay (LOP)</td>
                                                        <td className="text-end fw-semibold text-danger">
                                                            {currency(currentSalary.lop)}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td>Other Deductions</td>
                                                        <td className="text-end fw-semibold">
                                                            {currency(currentSalary.other_deductions)}
                                                        </td>
                                                    </tr>
                                                    <tr className="table-light">
                                                        <th>Total Deductions</th>
                                                        <th className="text-end">
                                                            {currency(totalDeductions)}
                                                        </th>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>

                                    </div>

                                    <div className="border-top pt-3 mt-2 d-flex justify-content-between">
                                        <strong>Net Salary</strong>
                                        <strong className="text-success fs-5">
                                            {currency(currentSalary.net_salary)}
                                        </strong>
                                    </div>

                                    <p className="text-muted small mb-0 mt-3">
                                        Effective from: {formatDate(currentSalary.effective_from)}
                                        {" | "}
                                        Effective to: {formatDate(currentSalary.effective_to)}
                                    </p>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="alert alert-info">
                            No salary record is available for this employee.
                        </div>
                    )}

                    {/* END SALARY FORM */}

                    {showEndSalaryForm && (
                        <div className="card border-0 shadow-sm mb-4">
                            <div className="card-header bg-white">
                                <h6 className="fw-bold mb-0">End Salary Period</h6>
                            </div>

                            <form onSubmit={handleEndSalary}>
                                <div className="card-body">
                                    <label className="form-label fw-semibold">
                                        Last Effective Date
                                    </label>

                                    <input
                                        type="date"
                                        className="form-control"
                                        value={endSalaryDate}
                                        onChange={(e) => setEndSalaryDate(e.target.value)}
                                        required
                                    />

                                    <small className="text-muted">
                                        This records the last date this salary applies. It does not delete the salary history.
                                    </small>
                                </div>

                                <div className="card-footer bg-white d-flex justify-content-end gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-light"
                                        onClick={() => setShowEndSalaryForm(false)}
                                        disabled={savingEndSalary}
                                    >
                                        <i className="fas fa-times me-2"></i>
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-warning"
                                        disabled={savingEndSalary || !endSalaryDate}
                                    >
                                        {savingEndSalary ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <i className="fas fa-calendar-times me-2"></i>
                                                Confirm End Salary
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* SALARY HISTORY */}

                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-white py-3">
                            <h6 className="fw-bold mb-0">
                                Salary History
                            </h6>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th className="ps-3">#</th>
                                        <th>Effective From</th>
                                        <th>Effective To</th>
                                        <th>Basic Salary</th>
                                        <th>Gross Salary</th>
                                        <th>Deductions</th>
                                        <th>Net Salary</th>
                                        <th className="text-center">Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {salaries.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="8"
                                                className="text-center text-muted py-4"
                                            >
                                                No salary history found.
                                            </td>
                                        </tr>
                                    ) : (
                                        salaries.map((salary, index) => {
                                            const deductions =
                                                Number(salary.pf || 0) +
                                                Number(salary.esi || 0) +
                                                Number(salary.professional_tax || 0) +
                                                Number(salary.lop || 0) +
                                                Number(salary.other_deductions || 0);

                                            return (
                                                <tr key={salary.id}>
                                                    <td className="ps-3">
                                                        {index + 1}
                                                    </td>
                                                    <td>
                                                        {formatDate(salary.effective_from)}
                                                    </td>
                                                    <td>
                                                        {formatDate(salary.effective_to)}
                                                    </td>
                                                    <td>
                                                        {currency(salary.basic_salary)}
                                                    </td>
                                                    <td>
                                                        {currency(salary.gross_salary)}
                                                    </td>
                                                    <td>
                                                        {currency(deductions)}
                                                    </td>
                                                    <td className="fw-semibold text-success">
                                                        {currency(salary.net_salary)}
                                                    </td>
                                                    <td className="text-center">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-primary"
                                                            onClick={() => handleEditSalary(salary)}
                                                            disabled={savingSalary}
                                                            title="Edit salary record"
                                                        >
                                                            <i className="fas fa-edit me-1"></i>
                                                            Edit
                                                        </button>

                                                        {!salary.effective_to && (
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-warning ms-1"
                                                                onClick={() => openEndSalaryForm(salary)}
                                                                disabled={savingEndSalary}
                                                                title="End salary period"
                                                            >
                                                                <i className="fas fa-calendar-times me-1"></i>
                                                                End Salary
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default SalaryDetails;