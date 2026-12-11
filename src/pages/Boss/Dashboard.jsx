import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios'; 
import '../../assets/css/boss-layout.css';

const Dashboard = () => {
  // Announcements & Loading
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Real Stats State
  const [stats, setStats] = useState({
    activeProjects: 0,
    totalTasks: 0,
    teamMembers: 0,
    revenue: 0,
    expenses: 0,
    profit: 0,
    projectStatus: { completed: 0, in_progress: 0, pending: 0 }
  });
  
  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');

  // Dynamic Chart Math
  const totalProjects = (stats.projectStatus?.completed || 0) + (stats.projectStatus?.in_progress || 0) + (stats.projectStatus?.pending || 0);
  const chartPercent = totalProjects > 0 ? ((stats.projectStatus?.in_progress || 0) / totalProjects) * 100 : 0;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (chartPercent / 100) * circumference;

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      // 1. Fetch Dashboard Stats
      try {
        const statsRes = await api.get("/boss/dashboard-stats");
        const statsData = statsRes.data?.data || statsRes.data;
        if (statsData) {
          setStats(statsData);
        }
      } catch (err) {
        console.warn("Dashboard stats failed:", err.message);
      }

      // 2. Fetch Announcements
      try {
        const annRes = await api.get("/boss/announcements"); 
        
        let extractedData = [];
        if (Array.isArray(annRes.data)) {
            extractedData = annRes.data;
        } else if (Array.isArray(annRes.data?.data)) {
            extractedData = annRes.data.data;
        } else if (Array.isArray(annRes.data?.announcements)) {
            extractedData = annRes.data.announcements;
        }
        
        setAnnouncements(extractedData);
      } catch (annErr) {
        console.warn("Could not fetch announcements:", annErr.message);
        setAnnouncements([]); 
      }

    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!newTitle || !newMessage) return;

    const newEntry = {
      id: Date.now(),
      title: newTitle,
      message: newMessage,
      type: 'info'
    };

    setAnnouncements((prev) => [newEntry, ...prev]);
    setShowModal(false);
    
    const titleToPost = newTitle;
    const messageToPost = newMessage;
    
    setNewTitle('');
    setNewMessage('');

    try {
      await api.post("/boss/announcements", { 
        title: titleToPost, 
        message: messageToPost 
      });
      fetchDashboard();
    } catch (err) {
      console.error("Failed to post announcement:", err);
      alert("Failed to save announcement. Check console for details.");
      setAnnouncements((prev) => prev.filter(a => a.id !== newEntry.id));
    }
  };

  const getTitle = (a) => a.title || a.heading || "Announcement";
  const getMessage = (a) => a.message || a.content || a.description || "";

  return (
    <div className="container-fluid py-4 boss-dashboard-wrapper">

      {/* HEADER */}
      <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 gap-3">
        <div>
          <h2 className="fw-extrabold mb-1 text-slate-900" style={{ letterSpacing: '-0.5px' }}>
            Project Overview
          </h2>
          <p className="text-slate-500 mb-0 fw-medium">Executive Summary</p>
        </div>
        <button className="btn btn-boss-dark d-flex align-items-center gap-2">
          <i className="fas fa-plus"></i> New Task
        </button>
      </div>

      {/* TOP STAT CARDS */}
      <div className="row g-4 mb-4">
        
        {/* ACTIVE PROJECTS */}
        <div className="col-md-4">
          <Link to="/boss/projects" style={{ textDecoration: 'none' }}>
            <div className="card boss-card h-100 hover-lift">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-start mb-4">
                  <div className="boss-icon-wrapper icon-bg-green">
                    <i className="fas fa-folder"></i>
                  </div>
                  <button className="btn btn-link text-muted p-0 text-decoration-none">
                    <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
                <h6 className="text-slate-500 fw-semibold mb-1">Active Projects</h6>
                <h2 className="fw-extrabold mb-3 text-slate-900">{stats.activeProjects}</h2>
                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-light text-secondary px-2 py-1">0%</span>
                  <small className="text-slate-500 fw-medium">Click to view</small>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* TOTAL TASKS */}
        <div className="col-md-4">
          <Link to="/boss/projects" style={{ textDecoration: 'none' }}>
            <div className="card boss-card h-100 hover-lift">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-start mb-4">
                  <div className="boss-icon-wrapper icon-bg-blue">
                    <i className="fas fa-tasks"></i>
                  </div>
                  <button className="btn btn-link text-muted p-0 text-decoration-none">
                    <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
                <h6 className="text-slate-500 fw-semibold mb-1">Total Tasks</h6>
                <h2 className="fw-extrabold mb-3 text-slate-900">{stats.totalTasks}</h2>
                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-light text-secondary px-2 py-1">0%</span>
                  <small className="text-slate-500 fw-medium">Click to view</small>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* TEAM MEMBERS */}
        <div className="col-md-4">
          <Link to="/boss/team" style={{ textDecoration: 'none' }}>
            <div className="card boss-card h-100 hover-lift">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-start mb-4">
                  <div className="boss-icon-wrapper icon-bg-red">
                    <i className="fas fa-users"></i>
                  </div>
                  <button className="btn btn-link text-muted p-0 text-decoration-none">
                    <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
                <h6 className="text-slate-500 fw-semibold mb-1">Team Members</h6>
                <h2 className="fw-extrabold mb-3 text-slate-900">{stats.teamMembers}</h2>
                <div className="avatar-group">
                  <div className="avatar-circle bg-primary">J</div>
                  <div className="avatar-circle bg-success">A</div>
                  <div className="avatar-circle bg-warning">R</div>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* BOTTOM SECTION */}
      <div className="row g-4">

        {/* FINANCIAL OVERVIEW */}
        <div className="col-md-4">
          <Link to="/boss/finance" style={{ textDecoration: 'none' }}>
            <div className="card boss-card h-100 hover-lift">
              <div className="card-body p-4">
                <h5 className="fw-extrabold mb-4 text-slate-900">Financial Overview</h5>
                <div className="row mb-5">
                  <div className="col-6">
                    <h3 className="fw-extrabold mb-1 text-slate-900">₹{stats.revenue?.toLocaleString('en-IN') || 0}</h3>
                    <small className="text-slate-500 fw-medium">Total Revenue</small>
                  </div>
                  <div className="col-6 text-end">
                    <h3 className={`fw-extrabold mb-1 ${stats.profit >= 0 ? 'text-success' : 'text-danger'}`}>
                      ₹{stats.profit?.toLocaleString('en-IN') || 0}
                    </h3>
                    <small className="text-slate-500 fw-medium">Net Profit</small>
                  </div>
                </div>
                <div className="mb-2 d-flex justify-content-between align-items-center">
                  <small className="fw-bold text-slate-500">Revenue vs Expenses</small>
                  <span className="badge bg-light text-secondary rounded-pill">Updated</span>
                </div>
                <div className="progress" style={{ height: '8px', backgroundColor: '#f1f5f9', borderRadius: '10px' }}>
                  <div className="progress-bar bg-primary" role="progressbar" style={{ width: '15%', borderRadius: '10px' }}></div>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* PROJECT STATUS CHART */}
        <div className="col-md-4">
          <Link to="/boss/projects" style={{ textDecoration: 'none' }}>
            <div className="card boss-card h-100 hover-lift">
              <div className="card-body p-4">
                <h5 className="fw-extrabold mb-4 text-slate-900">Project Status</h5>
                <div className="d-flex justify-content-center mb-4 position-relative mt-2">
                  <svg width="180" height="180" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="50" cy="50" r={radius} fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
                    <circle
                      cx="50" cy="50" r={radius}
                      fill="transparent"
                      stroke="#3b82f6"
                      strokeWidth="12"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="position-absolute top-50 start-50 translate-middle text-center">
                    <h2 className="fw-extrabold mb-0 text-slate-900" style={{ fontSize: '2.5rem' }}>
                      {totalProjects}
                    </h2>
                    <small className="text-slate-500 fw-bold" style={{ fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase' }}>Total</small>
                  </div>
                </div>
                <div className="d-flex flex-column gap-3 mt-5">
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-3">
                      <span className="rounded-circle bg-success" style={{ width: '10px', height: '10px' }}></span>
                      <span className="fw-bold text-slate-500">Completed</span>
                    </div>
                    <span className="fw-bold text-slate-900">{stats.projectStatus?.completed || 0}</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-3">
                      <span className="rounded-circle bg-primary" style={{ width: '10px', height: '10px' }}></span>
                      <span className="fw-bold text-slate-500">In Progress</span>
                    </div>
                    <span className="fw-bold text-slate-900">{stats.projectStatus?.in_progress || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* ANNOUNCEMENTS */}
        <div className="col-md-4">
          <div className="card boss-card h-100">
            <div className="card-body p-4 d-flex flex-column">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-extrabold mb-0 text-slate-900">Announcements</h5>
                <span className="badge border text-dark fw-semibold bg-white">Latest</span>
              </div>

              <button
                onClick={() => setShowModal(true)}
                className="btn btn-boss-dark w-100 py-2 mb-4 d-flex align-items-center justify-content-center gap-2">
                <i className="fas fa-plus"></i> Post New Announcement
              </button>

              <div className="announcement-scroll-area d-flex flex-column gap-3">
                {loading && announcements.length === 0 && (
                  <p className="text-slate-500 small mb-0">Loading announcements…</p>
                )}

                {!loading && announcements.length === 0 && (
                  <p className="text-slate-500 small mb-0">No announcements yet.</p>
                )}

                {announcements.map((item, idx) => (
                  <div
                    key={item.id ?? item._id ?? idx}
                    className={`announcement-card ${item.type === 'warning' ? 'border-accent-yellow' : 'border-accent-blue'}`}
                  >
                    <h6 className="fw-bold mb-1 text-slate-900">{getTitle(item)}</h6>
                    <p className="text-slate-500 mb-0" style={{ fontSize: '0.85rem' }}>{getMessage(item)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* POST ANNOUNCEMENT MODAL */}
      {showModal && (
        <div className="modal d-block boss-modal-overlay" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content boss-card">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-extrabold text-slate-900">Post Announcement</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handlePostAnnouncement}>
                <div className="modal-body py-4">
                  <div className="mb-3">
                    <label className="form-label fw-bold text-slate-500" style={{ fontSize: '0.85rem' }}>Title</label>
                    <input
                      type="text"
                      className="form-control bg-light border-0"
                      placeholder="e.g. Holiday Notice"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold text-slate-500" style={{ fontSize: '0.85rem' }}>Message</label>
                    <textarea
                      className="form-control bg-light border-0"
                      rows="3"
                      placeholder="Type your announcement details here..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      required
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light fw-semibold" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-boss-dark">
                    Publish
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;