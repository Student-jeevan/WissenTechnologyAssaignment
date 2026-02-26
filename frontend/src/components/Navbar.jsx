import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <Link to="/dashboard">HybridDesk</Link>
            </div>
            <div className="navbar-links">
                <span style={{ marginRight: '1rem', color: '#64748b' }}>Welcome, {user?.name || user?.email}</span>
                {user?.role !== 'ADMIN' && (
                    <>
                        <Link to="/dashboard">Dashboard</Link>
                        <Link to="/my-bookings">My Bookings</Link>
                    </>
                )}
                {user?.role === 'ADMIN' && (
                    <Link to="/admin" style={{ color: '#dc2626', fontWeight: 'bold' }}>
                        Admin Panel
                    </Link>
                )}
                <button onClick={handleLogout} className="btn-secondary">Logout</button>
            </div>
        </nav>
    );
};

export default Navbar;
