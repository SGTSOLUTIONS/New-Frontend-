import React, { useEffect, useState } from "react";
import api from "../../api/axios"; // Adjust path if needed

const AdminActivityLog = () => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch real logs from the database
    const fetchLogs = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await api.get("/admin/activity-logs");
            setActivities(response.data.data || []);
        } catch (err) {
            console.error("Failed to load logs:", err);
            setError("Unable to load activity logs. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    // Format the Laravel timestamp into a readable string
    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString("en-IN", {
            day: '2-digit', 
            month: 'short', 
            year: 'numeric',
            hour: '2-digit', 
            minute: '2-digit'
        });
    };

    // Helper function to render the correct FontAwesome icon based on the action
    const getIcon = (action) => {
        if (!action) return <i className="fas fa-info-circle"></i>;
        if (action.includes("Logged In")) return <i className="fas fa-sign-in-alt"></i>;
        if (action.includes("Payslip")) return <i className="fas fa-file-invoice-dollar"></i>;
        if (action.includes("Password")) return <i className="fas fa-lock"></i>;
        if (action.includes("Employee")) return <i className="fas fa-user-edit"></i>;
        if (action.includes("Leave")) return <i className="fas fa-calendar-minus"></i>;
        return <i className="fas fa-info-circle"></i>;
    };

    // Helper function to assign colors based on the action
    const getColor = (action) => {
        if (!action) return "text-muted";
        if (action.includes("Logged In")) return "text-success";
        if (action.includes("Payslip")) return "text-primary";
        if (action.includes("Password")) return "text-danger";
        if (action.includes("Employee")) return "text-warning";
        return "text-info";
    };

    return (
        <div className="container-fluid py-4">
            {/* Header Section */}
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center">
                    <div className="bg-info text-white rounded-circle d-flex justify-content-center align-items-center me-3" style={{ width: '60px', height: '60px' }}>
                        <i className="fas fa-history" style={{ fontSize: '24px' }}></i>
                    </div>
                    <div>
                        <h3 className="fw-bold mb-0">Activity Log</h3>
                        <p className="text-muted mb-0">Track recent system actions and portal logins.</p>
                    </div>
                </div>
                
                <button 
                    className="btn btn-outline-primary mt-3 mt-md-0" 
                    onClick={fetchLogs} 
                    disabled={loading}
                >
                    <i className={`fas fa-sync-alt me-2 ${loading ? 'fa-spin' : ''}`}></i>
                    Refresh
                </button>
            </div>

            {/* Error Alert */}
            {error && <div className="alert alert-danger shadow-sm">{error}</div>}

            <div className="card shadow-sm border-0">
                <div className="card-body p-4 p-md-5">
                    
                    {/* Loading State */}
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary mb-3"></div>
                            <h6 className="text-muted">Loading activity logs...</h6>
                        </div>
                    ) : activities.length === 0 ? (
                        
                        /* Empty State */
                        <div className="text-center text-muted py-5">
                            <i className="fas fa-inbox fs-1 mb-3 opacity-50"></i>
                            <h5>No Activity Found</h5>
                            <p className="mb-0">System actions will appear here once users start interacting.</p>
                        </div>
                    ) : (
                        
                        /* Real Data Timeline */
                        <div className="position-relative">
                            {/* Vertical Timeline Line */}
                            <div className="position-absolute top-0 start-0 h-100 border-start border-2 ms-3" style={{ zIndex: 0 }}></div>

                            {activities.map((log) => (
                                <div key={log.id} className="d-flex mb-4 position-relative" style={{ zIndex: 1 }}>
                                    
                                    {/* Timeline Icon Circle */}
                                    <div className={`bg-white border rounded-circle d-flex justify-content-center align-items-center me-3 ${getColor(log.action)}`} style={{ width: '40px', height: '40px', flexShrink: 0 }}>
                                        {getIcon(log.action)}
                                    </div>
                                    
                                    {/* Activity Content */}
                                    <div className="bg-light rounded p-3 w-100 border">
                                        <div className="d-flex justify-content-between align-items-center mb-1 flex-wrap">
                                            <div>
                                                <span className={`badge ${log.user?.role === 'admin' || log.user?.role === 'leader' ? 'bg-primary' : 'bg-secondary'} me-2`}>
                                                    {(log.user?.role || 'System').toUpperCase()}
                                                </span>
                                                <strong className="text-dark">{log.user?.name || 'System'}</strong>
                                            </div>
                                            <small className="text-muted">
                                                <i className="far fa-clock me-1"></i>
                                                {formatTime(log.created_at)}
                                            </small>
                                        </div>
                                        
                                        <div className="mt-2">
                                            <span className="fw-bold text-dark">{log.action}:</span>{" "}
                                            <span className="text-muted">{log.description}</span>
                                        </div>
                                        
                                        <div className="mt-2 text-muted d-flex align-items-center" style={{ fontSize: '0.75rem' }}>
                                            <i className="fas fa-desktop me-1"></i>
                                            IP Address: {log.ip_address || 'Unknown'}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminActivityLog;