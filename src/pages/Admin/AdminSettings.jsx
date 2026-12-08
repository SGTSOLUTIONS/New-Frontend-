import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import api from "../../api/axios";

const AdminSettings = () => {
    const user = useSelector((state) => state.auth.user);

    const [settings, setSettings] = useState({
        emailNotifications: true,
        systemAlerts: false,
        theme: "light",
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    // 1. Load existing settings when the page opens
    useEffect(() => {
        if (user?.preferences) {
            setSettings(user.preferences);
        }
        setLoading(false);
    }, [user]);

    const handleToggle = (e) => {
        setSettings({ ...settings, [e.target.name]: e.target.checked });
    };

    const handleChange = (e) => {
        setSettings({ ...settings, [e.target.name]: e.target.value });
    };

    // 2. Save settings to the database AND apply the theme instantly
    const handleSaveSettings = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage("");
        setError("");

        try {
            await api.put("/admin/settings", settings);
            setMessage("Settings saved successfully!");
            
            // APPLY THE THEME INSTANTLY
            if (settings.theme === "dark") {
                document.documentElement.setAttribute("data-bs-theme", "dark");
            } else {
                document.documentElement.setAttribute("data-bs-theme", "light");
            }

            setTimeout(() => setMessage(""), 3000);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save settings.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="container-fluid py-5 text-center">
                <div className="spinner-border text-success"></div>
                <p className="text-muted mt-3">Loading settings...</p>
            </div>
        );
    }

    return (
        <div className="container-fluid py-4">
            <div className="d-flex align-items-center mb-4">
                <div className="bg-success text-white rounded-circle d-flex justify-content-center align-items-center me-3" style={{ width: '60px', height: '60px' }}>
                    <i className="fas fa-cogs" style={{ fontSize: '24px' }}></i>
                </div>
                <div>
                    <h3 className="fw-bold mb-0">System Settings</h3>
                    <p className="text-muted mb-0">Manage your application preferences and notifications.</p>
                </div>
            </div>

            {message && <div className="alert alert-success shadow-sm">{message}</div>}
            {error && <div className="alert alert-danger shadow-sm">{error}</div>}

            <div className="row g-4">
                {/* LEFT COLUMN: General Settings */}
                <div className="col-lg-6">
                    <div className="card shadow-sm border-0 h-100">
                        <div className="card-header bg-white py-3 border-bottom-0">
                            <h5 className="fw-bold mb-0 d-flex align-items-center">
                                <i className="fas fa-sliders-h text-primary me-2"></i>
                                General Preferences
                            </h5>
                        </div>
                        <div className="card-body p-4">
                            <form onSubmit={handleSaveSettings}>
                                <div className="mb-4">
                                    <label className="form-label fw-semibold text-muted">Dashboard Theme</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light">
                                            <i className="fas fa-palette text-muted"></i>
                                        </span>
                                        <select 
                                            name="theme" 
                                            className="form-select" 
                                            value={settings.theme} 
                                            onChange={handleChange}
                                        >
                                            <option value="light">Light Mode</option>
                                            <option value="dark">Dark Mode</option>
                                        </select>
                                    </div>
                                    <small className="text-muted mt-2 d-block">Change how the admin panel looks.</small>
                                </div>

                                <button type="submit" className="btn btn-primary w-100 d-flex justify-content-center align-items-center" disabled={saving}>
                                    {saving ? (
                                        <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</>
                                    ) : (
                                        <>
                                            <i className="fas fa-check-circle me-2"></i>
                                            Save Preferences
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Notifications */}
                <div className="col-lg-6">
                    <div className="card shadow-sm border-0 h-100">
                        <div className="card-header bg-white py-3 border-bottom-0">
                            <h5 className="fw-bold mb-0 d-flex align-items-center">
                                <i className="fas fa-bell text-warning me-2"></i>
                                Notifications
                            </h5>
                        </div>
                        <div className="card-body p-4">
                            <form onSubmit={handleSaveSettings}>
                                <div className="form-check form-switch mb-4">
                                    <input 
                                        className="form-check-input" 
                                        type="checkbox" 
                                        role="switch" 
                                        id="emailNotifications"
                                        name="emailNotifications"
                                        checked={settings.emailNotifications}
                                        onChange={handleToggle}
                                    />
                                    <label className="form-check-label fw-semibold text-muted ms-2" htmlFor="emailNotifications">
                                        Email Notifications
                                    </label>
                                    <small className="text-muted d-block ms-5">Receive an email when a new employee is added.</small>
                                </div>

                                <div className="form-check form-switch mb-5">
                                    <input 
                                        className="form-check-input" 
                                        type="checkbox" 
                                        role="switch" 
                                        id="systemAlerts"
                                        name="systemAlerts"
                                        checked={settings.systemAlerts}
                                        onChange={handleToggle}
                                    />
                                    <label className="form-check-label fw-semibold text-muted ms-2" htmlFor="systemAlerts">
                                        System Alerts
                                    </label>
                                    <small className="text-muted d-block ms-5">Receive alerts about system downtime or updates.</small>
                                </div>

                                <button type="submit" className="btn btn-primary w-100 d-flex justify-content-center align-items-center" disabled={saving}>
                                    {saving ? (
                                        <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</>
                                    ) : (
                                        <>
                                            <i className="fas fa-check-circle me-2"></i>
                                            Update Notifications
                                        </>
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

export default AdminSettings;