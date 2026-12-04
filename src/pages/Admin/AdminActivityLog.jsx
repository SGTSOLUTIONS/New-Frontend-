import React from "react";

const AdminActivityLog = () => {
    // Mock Data (Fake logs for the UI)
    const activities = [
        {
            id: 1,
            user: "Mugesh Raja.S",
            role: "employee",
            action: "Logged In",
            description: "Employee logged into the portal.",
            time: "Just now",
            ip: "192.168.1.45",
            color: "text-success"
        },
        {
            id: 2,
            user: "Mugesh",
            role: "admin",
            action: "Generated Payslip",
            description: "Generated payslip for Mugesh Raja.S (Nov 2026).",
            time: "10 minutes ago",
            ip: "192.168.1.10",
            color: "text-primary"
        },
        {
            id: 3,
            user: "Mugesh",
            role: "admin",
            action: "Updated Employee",
            description: "Changed bank account number for Sanjay Kumar.",
            time: "2 hours ago",
            ip: "192.168.1.10",
            color: "text-warning"
        },
        {
            id: 4,
            user: "Mugesh",
            role: "admin",
            action: "Changed Password",
            description: "Admin profile password was updated.",
            time: "Yesterday at 4:30 PM",
            ip: "192.168.1.10",
            color: "text-danger"
        },
        {
            id: 5,
            user: "Sanjay Kumar",
            role: "employee",
            action: "Applied for Leave",
            description: "Requested sick leave for 2 days.",
            time: "Yesterday at 9:00 AM",
            ip: "192.168.1.55",
            color: "text-info"
        }
    ];

    // Helper function to render the correct FontAwesome icon based on the action
    const getIcon = (action) => {
        if (action.includes("Logged In")) {
            return <i className="fas fa-sign-in-alt"></i>;
        }
        if (action.includes("Payslip")) {
            return <i className="fas fa-file-invoice-dollar"></i>;
        }
        if (action.includes("Password")) {
            return <i className="fas fa-lock"></i>;
        }
        if (action.includes("Leave")) {
            return <i className="fas fa-calendar-minus"></i>;
        }
        // Default icon for Employee updates / general actions
        return <i className="fas fa-user-edit"></i>;
    };

    return (
        <div className="container-fluid py-4">
            <div className="d-flex align-items-center mb-4">
                {/* FontAwesome Clock Header Icon */}
                <div className="bg-info text-white rounded-circle d-flex justify-content-center align-items-center me-3" style={{ width: '60px', height: '60px' }}>
                    <i className="fas fa-history" style={{ fontSize: '24px' }}></i>
                </div>
                <div>
                    <h3 className="fw-bold mb-0">Activity Log</h3>
                    <p className="text-muted mb-0">Track recent system actions and portal logins.</p>
                </div>
            </div>

            <div className="card shadow-sm border-0">
                <div className="card-body p-4 p-md-5">
                    <div className="position-relative">
                        {/* Vertical Timeline Line */}
                        <div className="position-absolute top-0 start-0 h-100 border-start border-2 ms-3" style={{ zIndex: 0 }}></div>

                        {activities.map((log) => (
                            <div key={log.id} className="d-flex mb-4 position-relative" style={{ zIndex: 1 }}>
                                
                                {/* Timeline Icon Circle */}
                                <div className={`bg-white border rounded-circle d-flex justify-content-center align-items-center me-3 ${log.color}`} style={{ width: '40px', height: '40px', flexShrink: 0 }}>
                                    {getIcon(log.action)}
                                </div>
                                
                                {/* Activity Content */}
                                <div className="bg-light rounded p-3 w-100 border">
                                    <div className="d-flex justify-content-between align-items-center mb-1 flex-wrap">
                                        <div>
                                            <span className={`badge ${log.role === 'admin' ? 'bg-primary' : 'bg-secondary'} me-2`}>
                                                {log.role.charAt(0).toUpperCase() + log.role.slice(1)}
                                            </span>
                                            <strong className="text-dark">{log.user}</strong>
                                        </div>
                                        <small className="text-muted">{log.time}</small>
                                    </div>
                                    
                                    <div className="mt-2">
                                        <span className="fw-bold text-dark">{log.action}:</span>{" "}
                                        <span className="text-muted">{log.description}</span>
                                    </div>
                                    
                                    <div className="mt-2 text-muted d-flex align-items-center" style={{ fontSize: '0.75rem' }}>
                                        {/* FontAwesome Monitor Icon for IP */}
                                        <i className="fas fa-desktop me-1"></i>
                                        IP Address: {log.ip}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminActivityLog;