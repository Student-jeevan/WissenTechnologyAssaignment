import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [pendingUsers, setPendingUsers] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        // Only try to fetch pending users if current user is an admin
        if (user?.role === 'ADMIN') {
            fetchPendingUsers();
        }
    }, [user]);

    const fetchPendingUsers = async () => {
        try {
            const response = await api.get('/admin/users/pending');
            setPendingUsers(response.data);
        } catch (err) {
            const backendMessage = err.response?.data;
            setError(
                typeof backendMessage === 'string'
                    ? backendMessage
                    : 'Failed to fetch pending users.'
            );
        }
    };

    const handleAssignBatch = async (userId, batchNumber) => {
        setError('');
        setSuccess('');
        try {
            await api.put(`/admin/users/${userId}/assign-batch`, { batch: batchNumber });
            setSuccess(`Successfully assigned user ${userId} to Batch ${batchNumber}`);
            fetchPendingUsers();
        } catch (err) {
            setError(err.response?.data || 'Failed to assign batch.');
        }
    };

    if (user?.role !== 'ADMIN') {
        return <div className="page-container"><h2>Access Denied</h2><p>You must be an admin to view this page.</p></div>;
    }

    return (
        <div className="page-container">
            <header className="page-header">
                <h2>Admin Dashboard</h2>
                <p>Manage employee pending registrations and assign working batches.</p>
                {error && <div className="error-message" style={{ marginTop: '1rem' }}>{error}</div>}
                {success && <div className="success-message" style={{ color: 'green', marginTop: '1rem' }}>{success}</div>}
            </header>

                    <div style={{ backgroundColor: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
                <h3>Pending Employees</h3>
                {pendingUsers.length === 0 ? (
                    <p style={{ marginTop: '1rem', color: '#64748b' }}>No pending users found.</p>
                ) : (
                    <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#f8fafc', textAlign: 'left' }}>
                                <th style={{ padding: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>Employee ID</th>
                                <th style={{ padding: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>Email</th>
                                <th style={{ padding: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pendingUsers.map(u => (
                                <tr key={u.id}>
                                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>{u.employeeId}</td>
                                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>{u.email}</td>
                                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>
                                        <button className="btn-secondary" style={{ marginRight: '0.5rem', padding: '0.4rem 0.8rem' }} onClick={() => handleAssignBatch(u.id, 1)}>
                                            Assign Batch 1
                                        </button>
                                        <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem' }} onClick={() => handleAssignBatch(u.id, 2)}>
                                            Assign Batch 2
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
