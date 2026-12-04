import React, { useState } from "react";
import { useSelector } from "react-redux";
import api from "../../api/axios"; // Adjust path if needed

const AdminProfile = () => {
    const user = useSelector((state) => state.auth.user);

    const [form, setForm] = useState({
        name: user?.name || "",
        email: user?.email || "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    
    const [profileMessage, setProfileMessage] = useState("");
    const [passwordMessage, setPasswordMessage] = useState("");
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setError("");
        setProfileMessage("");
        setSavingProfile(true);

        try {
            await api.put("/admin/profile", {
                name: form.name,
                email: form.email,
            });
            setProfileMessage("Profile information updated successfully!");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update profile.");
        } finally {
            setSavingProfile(false);
        }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        setError("");
        setPasswordMessage("");

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (form.password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        setSavingPassword(true);

        try {
            await api.put("/admin/profile", {
                password: form.password,
            });
            setPasswordMessage("Password updated successfully!");
            setForm({ ...form, password: "", confirmPassword: "" });
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update password.");
        } finally {
            setSavingPassword(false);
        }
    };

    return (
        <div className="container-fluid py-4">
            <div className="d-flex align-items-center mb-4">
                <div className="bg-primary text-white rounded-circle d-flex justify-content-center align-items-center me-3" style={{ width: '60px', height: '60px', fontSize: '24px', fontWeight: 'bold' }}>
                    {user?.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div>
                    <h3 className="fw-bold mb-0">Admin Profile</h3>
                    <p className="text-muted mb-0">Manage your account information and security settings.</p>
                </div>
            </div>

            {error && <div className="alert alert-danger shadow-sm">{error}</div>}

            <div className="row g-4">
                {/* LEFT COLUMN: Personal Info */}
                <div className="col-lg-6">
                    <div className="card shadow-sm border-0 h-100">
                        <div className="card-header bg-white py-3 border-bottom-0">
                            <h5 className="fw-bold mb-0 d-flex align-items-center">
                                <i className="fas fa-user-circle text-primary me-2"></i>
                                Profile Information
                            </h5>
                        </div>
                        <div className="card-body p-4">
                            {profileMessage && <div className="alert alert-success">{profileMessage}</div>}
                            
                            <form onSubmit={handleUpdateProfile}>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold text-muted">Admin Name</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light"><i className="fas fa-user text-muted"></i></span>
                                        <input
                                            type="text"
                                            name="name"
                                            className="form-control"
                                            value={form.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold text-muted">Login Email</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light"><i className="fas fa-envelope text-muted"></i></span>
                                        <input
                                            type="email"
                                            name="email"
                                            className="form-control"
                                            value={form.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <button type="submit" className="btn btn-primary w-100 d-flex justify-content-center align-items-center" disabled={savingProfile}>
                                    {savingProfile ? (
                                        <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</>
                                    ) : (
                                        <><i className="fas fa-check-circle me-2"></i>Update Info</>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Security Settings */}
                <div className="col-lg-6">
                    <div className="card shadow-sm border-0 h-100">
                        <div className="card-header bg-white py-3 border-bottom-0">
                            <h5 className="fw-bold mb-0 d-flex align-items-center">
                                <i className="fas fa-shield-alt text-danger me-2"></i>
                                Security Settings
                            </h5>
                        </div>
                        <div className="card-body p-4">
                            {passwordMessage && <div className="alert alert-success">{passwordMessage}</div>}
                            
                            <form onSubmit={handleUpdatePassword}>
                                {/* NEW PASSWORD FIELD */}
                                <div className="mb-3">
                                    <label className="form-label fw-semibold text-muted">New Password</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light"><i className="fas fa-lock text-muted"></i></span>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            className="form-control"
                                            value={form.password}
                                            onChange={handleChange}
                                            placeholder="Leave blank to keep current password"
                                        />
                                        {/* EYE TOGGLE BUTTON */}
                                        <button 
                                            className="btn btn-outline-secondary bg-white border" 
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{ borderLeft: 'none' }}
                                        >
                                            <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-muted`}></i>
                                        </button>
                                    </div>
                                </div>

                                {/* CONFIRM PASSWORD FIELD */}
                                <div className="mb-4">
                                    <label className="form-label fw-semibold text-muted">Confirm New Password</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light"><i className="fas fa-lock text-muted"></i></span>
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            name="confirmPassword"
                                            className="form-control"
                                            value={form.confirmPassword}
                                            onChange={handleChange}
                                            placeholder="Confirm new password"
                                        />
                                        {/* EYE TOGGLE BUTTON */}
                                        <button 
                                            className="btn btn-outline-secondary bg-white border" 
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            style={{ borderLeft: 'none' }}
                                        >
                                            <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'} text-muted`}></i>
                                        </button>
                                    </div>
                                    <small className="text-muted mt-2 d-block">Minimum 8 characters.</small>
                                </div>

                                <button 
                                    type="submit" 
                                    className={`btn w-100 d-flex justify-content-center align-items-center ${form.password.length >= 8 ? 'btn-success' : 'btn-secondary'}`} 
                                    disabled={savingPassword || !form.password}
                                >
                                    {savingPassword ? (
                                        <><span className="spinner-border spinner-border-sm me-2"></span>Updating...</>
                                    ) : (
                                        <><i className="fas fa-key me-2"></i>Update Password</>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminProfile;