import React, { useState } from "react";
import { useSelector } from "react-redux";

const AdminSettings = () => {
    const user = useSelector((state) => state.auth.user);

    const [settings, setSettings] = useState({
        emailNotifications: true,
        systemAlerts: false,
        theme: "light",
    });

    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    const handleToggle = (e) => {
        setSettings({ ...settings, [e.target.name]: e.target.checked });
    };

    const handleChange = (e) => {
        setSettings({ ...settings, [e.target.name]: e.target.value });
    };

    const handleSaveSettings = (e) => {
        e.preventDefault();
        setSaving(true);
        
        // Simulate API call
        setTimeout(() => {
            setSaving(false);
            setMessage("Settings saved successfully!");
            setTimeout(() => setMessage(""), 3000);
        }, 800);
    };

    return (
        <div className="container-fluid py-4">
            <div className="d-flex align-items-center mb-4">
                {/* FontAwesome Settings Icon */}
                <div className="bg-success text-white rounded-circle d-flex justify-content-center align-items-center me-3" style={{ width: '60px', height: '60px' }}>
                    <i className="fas fa-cogs" style={{ fontSize: '24px' }}></i>
                </div>
                <div>
                    <h3 className="fw-bold mb-0">System Settings</h3>
                    <p className="text-muted mb-0">Manage your application preferences and notifications.</p>
                </div>
            </div>

            {message && <div className="alert alert-success shadow-sm">{message}</div>}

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