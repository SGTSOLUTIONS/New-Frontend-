import React, { useEffect, useState } from "react";
import api from "../../api/axios"; // Adjust path if needed

const AdminActivityLog = () => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Date filter states
    const currentDate = new Date();
    const [filterMonth, setFilterMonth] = useState(String(currentDate.getMonth() + 1));
    const [filterYear, setFilterYear] = useState(String(currentDate.getFullYear()));
    const [filterDate, setFilterDate] = useState(""); 

    // Fetch logs with filters applied
    const fetchLogs = async () => {
        try {
            setLoading(true);
            setError("");
            
            // Build query params based on what the user selected
            const params = {};
            if (filterDate) {
                params.date = filterDate;
            } else {
                if (filterMonth) params.month = filterMonth;
                if (filterYear) params.year = filterYear;
            }

            const response = await api.get("/admin/activity-logs", { params });
            setActivities(response.data.data || []);
        } catch (err) {
            console.error("Failed to load logs:", err);
            setError("Unable to load activity logs. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Re-fetch automatically when filters change
    useEffect(() => {
        fetchLogs();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filterMonth, filterYear, filterDate]);

    const months = [
        { value: "1", label: "January" }, { value: "2", label: "February" },
        { value: "3", label: "March" }, { value: "4", label: "April" },
        { value: "5", label: "May" }, { value: "6", label: "June" },
        { value: "7", label: "July" }, { value: "8", label: "August" },
        { value: "9", label: "September" }, { value: "10", label: "October" },
        { value: "11", label: "November" }, { value: "12", label: "December" },
    ];

    const years = Array.from({ length: 5 }, (_, i) => String(currentDate.getFullYear() - i));

    // Format time only (e.g., "10:45 AM")
    const formatTimeOnly = (dateString) => {
        return new Date(dateString).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // Helper to get the Group Header
    const getDateGroup = (dateString) => {
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(today.getDate() - 1);

        const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const y = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());

        if (d.getTime() === t.getTime()) return "Today";
        if (d.getTime() === y.getTime()) return "Yesterday";
        
        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };

    // Group the activities by date
    const groupedActivities = activities.reduce((groups, log) => {
        const groupName = getDateGroup(log.created_at);
        if (!groups[groupName]) {
            groups[groupName] = [];
        }
        groups[groupName].push(log);
        return groups;
    }, {});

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
            </div>

            {/* Error Alert */}
            {error && <div className="alert alert-danger shadow-sm">{error}</div>}

            {/* FILTER BAR */}
            <div className="card shadow-sm border-0 mb-4">
                <div className="card-body p-3">
                    <div className="row g-3 align-items-end">
                        
                        {/* Specific Date Filter */}
                        <div className="col-md-3">
                            <label className="form-label fw-semibold">Specific Date</label>
                            <input 
                                type="date" 
                                className="form-control" 
                                value={filterDate}
                                onChange={(e) => {
                                    setFilterDate(e.target.value);
                                    // Reset month/year if specific date is picked
                                    if (e.target.value) {
                                        setFilterMonth("");
                                        setFilterYear("");
                                    } else {
                                        // Restore defaults if cleared
                                        setFilterMonth(String(currentDate.getMonth() + 1));
                                        setFilterYear(String(currentDate.getFullYear()));
                                    }
                                }}
                            />
                        </div>

                        <div className="col-md-1 text-center">
                            <span className="text-muted fw-bold">OR</span>
                        </div>

                        {/* Month Filter */}
                        <div className="col-md-3">
                            <label className="form-label fw-semibold">Month</label>
                            <select 
                                className="form-select" 
                                value={filterMonth}
                                onChange={(e) => {
                                    setFilterMonth(e.target.value);
                                    setFilterDate(""); // Clear specific date
                                }}
                                disabled={filterDate !== ""}
                            >
                                <option value="">All Months</option>
                                {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                            </select>
                        </div>

                        {/* Year Filter */}
                        <div className="col-md-2">
                            <label className="form-label fw-semibold">Year</label>
                            <select 
                                className="form-select" 
                                value={filterYear}
                                onChange={(e) => {
                                    setFilterYear(e.target.value);
                                    setFilterDate(""); // Clear specific date
                                }}
                                disabled={filterDate !== ""}
                            >
                                <option value="">All Years</option>
                                {years.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>

                        {/* Refresh Button */}
                        <div className="col-md-3">
                            <button className="btn btn-outline-primary w-100" onClick={fetchLogs} disabled={loading}>
                                <i className={`fas fa-sync-alt me-2 ${loading ? 'fa-spin' : ''}`}></i>
                                Apply Filters
                            </button>
                        </div>
                    </div>
                </div>
            </div>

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
                            <p className="mb-0">No logs match the selected filters.</p>
                        </div>
                    ) : (
                        
                        /* Grouped Timeline */
                        Object.keys(groupedActivities).map((dateGroup) => (
                            <div key={dateGroup} className="mb-5">
                                
                                {/* Date Group Header */}
                                <h6 className="fw-bold text-dark mb-4 d-flex align-items-center">
                                    <span className="bg-light border px-3 py-2 rounded-pill shadow-sm">
                                        <i className="fas fa-calendar-day me-2 text-muted"></i>
                                        {dateGroup}
                                    </span>
                                    <div className="flex-grow-1 border-bottom ms-3" style={{ opacity: 0.1 }}></div>
                                </h6>

                                {/* Timeline for this day */}
                                <div className="position-relative">
                                    {/* Vertical Line */}
                                    <div className="position-absolute top-0 start-0 h-100 border-start border-2 ms-3" style={{ zIndex: 0 }}></div>

                                    {groupedActivities[dateGroup].map((log) => (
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
                                                    <small className="text-muted fw-semibold">
                                                        <i className="far fa-clock me-1"></i>
                                                        {formatTimeOnly(log.created_at)}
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
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminActivityLog;