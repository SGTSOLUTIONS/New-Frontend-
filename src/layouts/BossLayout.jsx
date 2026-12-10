import React from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../features/auth/authSlice";

const BossLayout = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);

    const handleLogout = async () => {
        await dispatch(logoutUser());
        navigate("/login");
    };

    return (
        <div className="boss-layout-container" style={{ minHeight: "100vh", backgroundColor: "#f8f9fa" }}>
            
            {/* BOSS EXECUTIVE HEADER */}
            <nav className="navbar navbar-expand bg-white border-bottom shadow-sm px-4 py-3 sticky-top">
                <div className="container-fluid p-0">
                    
                    {/* Logo / Brand */}
                    <Link to="/boss/dashboard" className="navbar-brand d-flex align-items-center gap-2 text-decoration-none">
                        <div className="bg-dark text-white rounded p-2 d-flex align-items-center justify-content-center" style={{ width: '35px', height: '35px' }}>
                            <i className="fas fa-briefcase"></i>
                        </div>
                        <span className="fw-bold fs-5 text-dark" style={{ letterSpacing: '-0.5px' }}>
                            SGT Solutions
                        </span>
                        <span className="badge bg-light text-dark border ms-2">Executive</span>
                    </Link>

                    {/* Right Side: Profile & Logout */}
                    <div className="d-flex align-items-center gap-4">
                        
                        <Link to="/boss/dashboard" className="text-decoration-none text-muted fw-semibold">
                            Dashboard
                        </Link>
                        <Link to="/boss/team" className="text-decoration-none text-muted fw-semibold">
                            Team Directory
                        </Link>

                        <div className="vr text-muted" style={{ height: "24px" }}></div>

                        <div className="d-flex align-items-center gap-2">
                            <div className="bg-dark text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '38px', height: '38px' }}>
                                {user?.name?.charAt(0) || "B"}
                            </div>
                            <div className="d-none d-md-block">
                                <div className="fw-bold text-dark" style={{ fontSize: '0.9rem' }}>{user?.name || "Boss"}</div>
                                <div className="text-muted" style={{ fontSize: '0.75rem' }}>Administrator</div>
                            </div>
                        </div>

                        <button onClick={handleLogout} className="btn btn-outline-danger btn-sm rounded-pill px-3">
                            <i className="fas fa-sign-out-alt me-1"></i> Logout
                        </button>
                    </div>
                </div>
            </nav>

            {/* MAIN CONTENT AREA */}
            <div className="boss-main-content">
                <Outlet />
            </div>

        </div>
    );
};

export default BossLayout;