import React from 'react';
import { Outlet } from 'react-router-dom';
import AdminHeader from '../components/admin/AdminHeader'; // Reuse existing header

const BossLayout = () => {
    return (
        <div className="admin-layout bg-light" style={{ minHeight: '100vh' }}>
            <div className="admin-main" style={{ marginLeft: 0, width: '100%' }}>
                <AdminHeader toggleSidebar={() => {}} isCollapsed={true} />
                <div className="admin-content-wrapper p-4">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default BossLayout;