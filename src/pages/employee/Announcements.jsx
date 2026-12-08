import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios"; // Adjust path based on your folder structure
import "../../assets/css/employee-dashboard.css"; // Reusing your existing CSS

const EmployeeAnnouncements = () => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            setLoading(true);
            const response = await api.get("/employee/announcements");
            
            let extractedData = [];
            if (Array.isArray(response.data)) {
                extractedData = response.data;
            } else if (Array.isArray(response.data?.data)) {
                extractedData = response.data.data;
            }
            
            setAnnouncements(extractedData);
        } catch (err) {
            console.error("Error fetching announcements:", err);
            setError("Unable to load announcements at this time.");
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "";
        return new Date(dateString).toLocaleDateString("en-IN", {
            weekday: "short",
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    if (loading) {
        return (
            <div className="employee-dashboard-loading">
                <div className="spinner-border text-success" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p>Loading announcements...</p>
            </div>
        );
    }

    return (
        <div className="employee-dashboard">
            {/* Page Heading */}
            <div className="employee-page-heading mb-4">
                <div>
                    <h4>Company Announcements</h4>
                    <p>Stay updated with the latest news and notices</p>
                </div>
                <Link to="/employee/dashboard" className="btn btn-outline-secondary btn-sm">
                    <i className="fas fa-arrow-left me-2"></i> Back to Dashboard
                </Link>
            </div>

            {error && (
                <div className="alert alert-danger" role="alert">
                    <i className="fas fa-circle-exclamation me-2"></i>{error}
                </div>
            )}

            {!loading && announcements.length === 0 ? (
                <div className="employee-dashboard-card text-center py-5">
                    <i className="fas fa-bullhorn text-muted mb-3" style={{ fontSize: '3rem' }}></i>
                    <h5>No Announcements Yet</h5>
                    <p className="text-muted">When the management posts an update, it will appear here.</p>
                </div>
            ) : (
                <div className="row g-4">
                    {announcements.map((item, index) => (
                        <div className="col-12" key={item.id || index}>
                            <div className="employee-dashboard-card" style={{ borderLeft: "4px solid #198754" }}>
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="summary-icon success" style={{ width: '40px', height: '40px', fontSize: '1rem' }}>
                                            <i className="fas fa-bullhorn"></i>
                                        </div>
                                        <div>
                                            <h5 className="mb-0 fw-bold">{item.title || item.heading || "Announcement"}</h5>
                                            <small className="text-muted">
                                                Posted by: <strong>{item.user?.name || "Management"}</strong>
                                            </small>
                                        </div>
                                    </div>
                                    <span className="badge bg-light text-dark border">
                                        <i className="far fa-calendar-alt me-1"></i>
                                        {formatDate(item.created_at)}
                                    </span>
                                </div>
                                <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
                                    {item.message || item.content || item.description || ""}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default EmployeeAnnouncements;