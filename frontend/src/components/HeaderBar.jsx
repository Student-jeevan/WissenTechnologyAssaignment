import React from 'react';
import { useAuth } from '../context/AuthContext';

const HeaderBar = () => {
    const { user } = useAuth();

    if (!user) return null;

    const batchLabel = user.batch ? `Batch ${user.batch}` : 'Batch not assigned';
    const batchClass = user.batch === 1 ? 'batch-badge batch-one' : 'batch-badge batch-two';

    return (
        <header className="dashboard-header">
            <div>
                <h2 className="dashboard-title">HybridDesk Seat Booking</h2>
                <p className="dashboard-subtitle">
                    Plan your hybrid work week with designated and floater seats.
                </p>
            </div>
            <div className="user-summary">
                <div className="user-main">
                    <span className="user-name">Employee ID: {user.employeeId}</span>
                    <span className="user-role-badge">{user.role || 'EMPLOYEE'}</span>
                </div>
                <div className="user-meta">
                    <span className={batchClass}>{batchLabel}</span>
                </div>
            </div>
        </header>
    );
};

export default HeaderBar;

