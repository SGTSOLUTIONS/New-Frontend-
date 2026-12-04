import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../features/auth/authSlice';

const AdminHeader = ({ toggleSidebar, isCollapsed }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const user = useSelector((state) => state.auth.user);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser());
      setDropdownOpen(false);
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      navigate('/login', { replace: true });
    }
  };

  return (
    <nav className="admin-header navbar navbar-expand-lg bg-white border-bottom px-3 px-md-4">
      <div className="container-fluid p-0 d-flex align-items-center">

        {/* Sidebar Toggle Button */}
        <button
          className="btn btn-link sidebar-toggle p-0 me-4"
          onClick={toggleSidebar}
          type="button"
        >
          <i className={`fas ${isCollapsed ? 'fa-bars' : 'fa-outdent'}`}></i>
        </button>

        {/* Right Side Controls */}
        <div className="ms-auto d-flex align-items-center gap-3">

          {/* COMPACT Search Bar - FIXED HEIGHT */}
          <div className="search-wrapper d-none d-md-block position-relative">
            <i 
              className="fas fa-search position-absolute text-muted" 
              style={{ left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '12px' }}
            ></i>
            <input
              type="text"
              className="form-control border-0 bg-light rounded-pill shadow-none"
              placeholder="Search..."
              style={{ 
                width: '220px',
                height: '34px',         /* FORCES COMPACT HEIGHT */
                paddingLeft: '36px',    /* Room for icon */
                paddingTop: '0',        /* Reset padding */
                paddingBottom: '0',     /* Reset padding */
                fontSize: '0.85rem',
                lineHeight: '34px'      /* Vertically centers text */
              }}
            />
          </div>

          {/* Divider */}
          <div className="vr text-muted d-none d-md-block" style={{ height: '24px' }}></div>

          {/* User Profile Dropdown */}
          <div className="dropdown" ref={dropdownRef}>
            <button
              className="btn btn-link text-decoration-none p-1 d-flex align-items-center gap-2 user-profile-btn"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              type="button"
            >
              <img
                src={
                  user?.profile_picture_url ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Admin User')}&background=2563eb&color=fff&bold=true`
                }
                alt="User"
                className="rounded-circle shadow-sm"
                width="34"  /* Made slightly smaller to match search bar */
                height="34"
              />
              <div className="d-none d-lg-block text-start">
                <div className="fw-semibold text-dark" style={{ fontSize: '0.85rem', lineHeight: '1.2' }}>
                  {user?.name?.split(' ')[0] || 'Admin'}
                </div>
                <div className="text-muted" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>
                  {user?.role?.toUpperCase() || 'USER'}
                </div>
              </div>
              <i className="fas fa-chevron-down text-muted ms-1" style={{ fontSize: '10px' }}></i>
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div 
                className="dropdown-menu dropdown-menu-end show border-0 shadow-lg mt-2" 
                style={{ 
                  borderRadius: '12px', 
                  minWidth: '220px',
                  position: 'absolute',
                  right: '0',
                  left: 'auto',
                  zIndex: 1050
                }}
              >
                <div className="px-4 py-3 border-bottom">
                  <h6 className="mb-0 fw-bold">{user?.name || 'Admin User'}</h6>
                  <small className="text-muted d-block text-truncate" style={{ maxWidth: '180px' }}>
                    {user?.email || 'admin@example.com'}
                  </small>
                </div>

                <div className="py-2">
                  <Link
                    to="/dashboard/profile"
                    className="dropdown-item py-2 d-flex align-items-center"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <i className="fas fa-user text-muted me-3" style={{ width: '16px' }}></i>
                    Profile
                  </Link>
                  
                  <Link
                    to="/dashboard/settings"
                    className="dropdown-item py-2 d-flex align-items-center"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <i className="fas fa-cog text-muted me-3" style={{ width: '16px' }}></i>
                    Settings
                  </Link>

                  <Link
                    to="/dashboard/activity"
                    className="dropdown-item py-2 d-flex align-items-center"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <i className="fas fa-history text-muted me-3" style={{ width: '16px' }}></i>
                    Activity Log
                  </Link>
                </div>

                <div className="border-top py-2">
                  <button
                    className="dropdown-item py-2 text-danger d-flex align-items-center"
                    type="button"
                    onClick={handleLogout}
                  >
                    <i className="fas fa-sign-out-alt me-3" style={{ width: '16px' }}></i>
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default AdminHeader;