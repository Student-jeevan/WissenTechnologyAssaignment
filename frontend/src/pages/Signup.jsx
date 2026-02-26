import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

const Signup = () => {
    const [employeeId, setEmployeeId] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            await api.post('/auth/signup', { employeeId, email, password });
            setSuccess('Registration successful! Please log in.');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            console.error(err);
            if (err.response?.status === 400) {
                if (typeof err.response.data === 'string') {
                    setError(err.response.data);
                } else if (err.response.data?.email) {
                    setError(err.response.data.email);
                } else {
                    setError('Invalid data provided.');
                }
            } else {
                setError('Registration failed. Email might exist or server is down.');
            }
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <h2>HybridDesk Signup</h2>
                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message" style={{ color: 'green', marginBottom: '1rem' }}>{success}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Employee ID</label>
                        <input
                            type="text"
                            value={employeeId}
                            onChange={(e) => setEmployeeId(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    {/* Role is now fixed to EMPLOYEE on backend; no selection here */}
                    <button type="submit" className="btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>
                        Sign Up
                    </button>
                    <div style={{ textAlign: 'center', fontSize: '0.875rem' }}>
                        Already have an account? <Link to="/login" style={{ color: '#2563eb' }}>Log in</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Signup;
