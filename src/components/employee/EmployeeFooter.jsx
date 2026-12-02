import React from "react";
import { Link } from "react-router-dom";

const EmployeeFooter = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="employee-footer">

      <div className="container-fluid">

        <div className="employee-footer-main">

          {/* COPYRIGHT */}
          <div className="employee-footer-brand">

            <div className="employee-footer-copyright">
              <span className="footer-company-name">
                SGT SOLUTIONS
              </span>

              <span>
                © {currentYear}. All rights reserved.
              </span>
            </div>

            

          </div>

          {/* FOOTER LINKS */}
          <nav className="employee-footer-navigation">

            <Link to="/employee/dashboard">
              <i className="fas fa-house"></i>
              Dashboard
            </Link>

            <Link to="/employee/profile">
              <i className="fas fa-user"></i>
              My Profile
            </Link>

            <a href="mailto:info@sgtsolutions.in">
              <i className="fas fa-headset"></i>
              Support
            </a>

          </nav>

        </div>

      </div>

    </footer>
  );
};

export default EmployeeFooter;
