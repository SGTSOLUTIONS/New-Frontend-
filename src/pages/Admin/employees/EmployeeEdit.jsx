import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../../api/axios";

const EmployeeEdit = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        employee_code: "",
        date_of_birth: "",
        gender: "",
        department: "",
        designation: "",
        joining_date: "",
        employment_status: "active",
        emergency_contact: "",
        emergency_contact_name: "",
        emergency_contact_relationship: "",
        permanent_address: "",
        uan_number: "",
        esi_number: "",
        bank_name: "",
        account_number: "",
    });

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const fetchEmployee = useCallback(async () => {
        setLoading(true);
        setErrorMessage("");
        try {
            const response = await api.get(`/admin/employees/${id}`);
            const employee = response.data?.data;
            if (!employee) throw new Error("Employee information not found.");

            setForm({
                name: employee.user?.name || "",
                email: employee.user?.email || "",
                phone: employee.user?.phone || "",
                address: employee.user?.address || "",
                employee_code: employee.employee_code || "",
                date_of_birth: employee.date_of_birth ? employee.date_of_birth.substring(0, 10) : "",
                gender: employee.gender || "",
                department: employee.department || "",
                designation: employee.designation || "",
                joining_date: employee.joining_date ? employee.joining_date.substring(0, 10) : "",
                employment_status: employee.employment_status || "active",
                emergency_contact: employee.emergency_contact || "",
                emergency_contact_name: employee.emergency_contact_name || "",
                emergency_contact_relationship: employee.emergency_contact_relationship || "",
                permanent_address: employee.permanent_address || "",
                uan_number: employee.uan_number || "",
                esi_number: employee.esi_number || "",
                bank_name: employee.bank_name || "",
                account_number: employee.account_number || "",
            });
        } catch (error) {
            setErrorMessage(error.response?.data?.message || error.message || "Unable to load employee details.");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchEmployee();
    }, [fetchEmployee]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
        setMessage("");
        setErrorMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setErrors({});
        setMessage("");
        setErrorMessage("");

        if (password && password !== confirmPassword) {
            setErrorMessage("Passwords do not match.");
            setSaving(false);
            return;
        }

        if (password && password.length < 8) {
            setErrorMessage("Password must be at least 8 characters.");
            setSaving(false);
            return;
        }

        try {
            const payload = { ...form };
            if (password.trim() !== "") {
                payload.password = password;
            }

            const response = await api.put(`/admin/employees/${id}`, payload);

            if (response.data?.success) {
                setMessage(response.data.message || "Employee updated successfully.");
                setPassword("");
                setConfirmPassword("");
                await fetchEmployee();
            }
        } catch (error) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors || {});
            }
            setErrorMessage(error.response?.data?.message || "Unable to update employee. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const fieldError = (field) => errors[field]?.[0] || "";

    if (loading) {
        return (
            <div className="container-fluid py-5 text-center">
                <div className="spinner-border text-success"></div>
                <p className="text-muted mt-3">Loading employee information...</p>
            </div>
        );
    }

    if (errorMessage && !form.name && !form.email) {
        return (
            <div className="container-fluid py-4">
                <div className="alert alert-danger">{errorMessage}</div>
                <button className="btn btn-secondary" onClick={() => navigate("/dashboard/employees")}>
                    Back to Employees
                </button>
            </div>
        );
    }

    return (
        <div className="container-fluid py-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
                <div>
                    <h3 className="fw-bold mb-1">Edit Employee</h3>
                    <p className="text-muted mb-0">Update employee profile and employment information.</p>
                </div>
                <button type="button" className="btn btn-outline-secondary" onClick={() => navigate("/dashboard/employees")}>
                    <i className="fas fa-arrow-left me-2"></i> Back
                </button>
            </div>

            {message && (
                <div className="alert alert-success alert-dismissible fade show">
                    <i className="fas fa-check-circle me-2"></i>{message}
                    <button type="button" className="btn-close" onClick={() => setMessage("")}></button>
                </div>
            )}

            {errorMessage && (
                <div className="alert alert-danger">
                    <i className="fas fa-exclamation-circle me-2"></i>{errorMessage}
                </div>
            )}

            <form onSubmit={handleSubmit}>

                {/* PERSONAL INFORMATION */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-white py-3">
                        <h5 className="fw-bold mb-0"><i className="fas fa-user me-2 text-success"></i> Personal Information</h5>
                    </div>
                    <div className="card-body p-4">
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label">Full Name *</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-user text-muted"></i></span>
                                    <input type="text" name="name" className={`form-control ${fieldError("name") ? "is-invalid" : ""}`} value={form.name} onChange={handleChange} required />
                                    <div className="invalid-feedback">{fieldError("name")}</div>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Email Address *</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-envelope text-muted"></i></span>
                                    <input type="email" name="email" className={`form-control ${fieldError("email") ? "is-invalid" : ""}`} value={form.email} onChange={handleChange} required />
                                    <div className="invalid-feedback">{fieldError("email")}</div>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Phone Number</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-phone text-muted"></i></span>
                                    <input type="tel" name="phone" className="form-control" value={form.phone} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Date of Birth</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-calendar text-muted"></i></span>
                                    <input type="date" name="date_of_birth" className={`form-control ${fieldError("date_of_birth") ? "is-invalid" : ""}`} value={form.date_of_birth} onChange={handleChange} />
                                    <div className="invalid-feedback">{fieldError("date_of_birth")}</div>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Gender</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-venus-mars text-muted"></i></span>
                                    <select name="gender" className="form-select" value={form.gender} onChange={handleChange}>
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Address</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-map-marker-alt text-muted"></i></span>
                                    <input type="text" name="address" className="form-control" value={form.address} onChange={handleChange} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* EMPLOYMENT INFORMATION */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-white py-3">
                        <h5 className="fw-bold mb-0"><i className="fas fa-briefcase me-2 text-success"></i> Employment Information</h5>
                    </div>
                    <div className="card-body p-4">
                        <div className="row g-3">
                            <div className="col-md-4">
                                <label className="form-label">Employee Code</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-id-badge text-muted"></i></span>
                                    <input type="text" name="employee_code" className="form-control" value={form.employee_code} disabled />
                                </div>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">Department</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-building text-muted"></i></span>
                                    <input type="text" name="department" className="form-control" value={form.department} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">Designation</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-user-tie text-muted"></i></span>
                                    <input type="text" name="designation" className="form-control" value={form.designation} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">Joining Date</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-calendar-check text-muted"></i></span>
                                    <input type="date" name="joining_date" className="form-control" value={form.joining_date} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">Employment Status</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-toggle-on text-muted"></i></span>
                                    <select name="employment_status" className={`form-select ${fieldError("employment_status") ? "is-invalid" : ""}`} value={form.employment_status} onChange={handleChange}>
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                        <option value="resigned">Resigned</option>
                                    </select>
                                    <div className="invalid-feedback">{fieldError("employment_status")}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* STATUTORY & BANK DETAILS */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-white py-3">
                        <h5 className="fw-bold mb-0"><i className="fas fa-university me-2 text-success"></i> Statutory &amp; Bank Details</h5>
                    </div>
                    <div className="card-body p-4">
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label">UAN Number</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-id-card text-muted"></i></span>
                                    <input type="text" name="uan_number" className={`form-control ${fieldError("uan_number") ? "is-invalid" : ""}`} value={form.uan_number} onChange={handleChange} placeholder="Universal Account Number (PF)" maxLength={30} />
                                    <div className="invalid-feedback">{fieldError("uan_number")}</div>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">ESI Number</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-shield-alt text-muted"></i></span>
                                    <input type="text" name="esi_number" className={`form-control ${fieldError("esi_number") ? "is-invalid" : ""}`} value={form.esi_number} onChange={handleChange} placeholder="Employee State Insurance number" maxLength={30} />
                                    <div className="invalid-feedback">{fieldError("esi_number")}</div>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Bank Name</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-university text-muted"></i></span>
                                    <input type="text" name="bank_name" className={`form-control ${fieldError("bank_name") ? "is-invalid" : ""}`} value={form.bank_name} onChange={handleChange} placeholder="e.g. HDFC Bank" maxLength={120} />
                                    <div className="invalid-feedback">{fieldError("bank_name")}</div>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Account Number</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-credit-card text-muted"></i></span>
                                    <input type="text" name="account_number" className={`form-control ${fieldError("account_number") ? "is-invalid" : ""}`} value={form.account_number} onChange={handleChange} placeholder="e.g. 50100123456789" maxLength={40} />
                                    <div className="invalid-feedback">{fieldError("account_number")}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CHANGE PASSWORD */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-white py-3">
                        <h5 className="fw-bold mb-0"><i className="fas fa-shield-alt me-2 text-success"></i> Change Password</h5>
                    </div>
                    <div className="card-body p-4">
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label">New Password</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-lock text-muted"></i></span>
                                    <input type={showPassword ? "text" : "password"} name="password" className={`form-control ${fieldError("password") ? "is-invalid" : ""}`} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Leave blank to keep current password" />
                                    <button className="btn btn-outline-secondary bg-light border" type="button" onClick={() => setShowPassword(!showPassword)} style={{ borderLeft: "none" }}>
                                        <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-muted`}></i>
                                    </button>
                                    <div className="invalid-feedback">{fieldError("password")}</div>
                                </div>
                                <small className="text-muted mt-2 d-block">Minimum 8 characters</small>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Confirm New Password</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-lock text-muted"></i></span>
                                    <input type={showConfirmPassword ? "text" : "password"} name="confirmPassword" className="form-control" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" />
                                    <button className="btn btn-outline-secondary bg-light border" type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} style={{ borderLeft: "none" }}>
                                        <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'} text-muted`}></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* EMERGENCY CONTACT */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-white py-3">
                        <h5 className="fw-bold mb-0"><i className="fas fa-phone-volume me-2 text-success"></i> Emergency Contact</h5>
                    </div>
                    <div className="card-body p-4">
                        <div className="row g-3">
                            <div className="col-md-4">
                                <label className="form-label">Contact Person</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-user text-muted"></i></span>
                                    <input type="text" name="emergency_contact_name" className={`form-control ${fieldError("emergency_contact_name") ? "is-invalid" : ""}`} value={form.emergency_contact_name} onChange={handleChange} placeholder="Contact person's name" />
                                    <div className="invalid-feedback">{fieldError("emergency_contact_name")}</div>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">Contact Number</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-phone text-muted"></i></span>
                                    <input type="tel" name="emergency_contact" className={`form-control ${fieldError("emergency_contact") ? "is-invalid" : ""}`} value={form.emergency_contact} onChange={handleChange} placeholder="Emergency phone number" />
                                    <div className="invalid-feedback">{fieldError("emergency_contact")}</div>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">Relationship</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-users text-muted"></i></span>
                                    <select name="emergency_contact_relationship" className={`form-select ${fieldError("emergency_contact_relationship") ? "is-invalid" : ""}`} value={form.emergency_contact_relationship} onChange={handleChange}>
                                        <option value="">Select Relationship</option>
                                        <option value="Father">Father</option>
                                        <option value="Mother">Mother</option>
                                        <option value="Spouse">Spouse</option>
                                        <option value="Husband">Husband</option>
                                        <option value="Wife">Wife</option>
                                        <option value="Brother">Brother</option>
                                        <option value="Sister">Sister</option>
                                        <option value="Son">Son</option>
                                        <option value="Daughter">Daughter</option>
                                        <option value="Guardian">Guardian</option>
                                        <option value="Friend">Friend</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    <div className="invalid-feedback">{fieldError("emergency_contact_relationship")}</div>
                                </div>
                            </div>
                            <div className="col-12">
                                <label className="form-label">Permanent Address</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light"><i className="fas fa-map-marked-alt text-muted"></i></span>
                                    <textarea name="permanent_address" rows="3" className={`form-control ${fieldError("permanent_address") ? "is-invalid" : ""}`} value={form.permanent_address} onChange={handleChange} placeholder="Enter permanent address"></textarea>
                                    <div className="invalid-feedback">{fieldError("permanent_address")}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ACTIONS */}
                <div className="d-flex justify-content-end gap-2 mb-4">
                    <button type="button" className="btn btn-light border" onClick={() => navigate("/dashboard/employees")} disabled={saving}>
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-success px-4" disabled={saving}>
                        {saving ? (
                            <><span className="spinner-border spinner-border-sm me-2"></span>Updating...</>
                        ) : (
                            <><i className="fas fa-check-circle me-2"></i>Update Employee</>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EmployeeEdit;