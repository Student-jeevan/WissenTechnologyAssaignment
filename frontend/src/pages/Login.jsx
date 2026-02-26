import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/auth/login', { email, password });
            login(response.data.token, response.data.email, response.data.employeeId);
            navigate('/dashboard');
        } catch (err) {
            const status = err.response?.status;
            const backendMessage = err.response?.data;

            if (status === 401 || status === 403) {
                // Show the specific message from backend if available
                if (backendMessage && typeof backendMessage === 'string') {
                    setError(backendMessage);
                } else {
                    setError('Invalid credentials.');
                }
            } else {
                setError('Login failed. Please check your inputs or server status.');
            }
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <h2>HybridDesk Login</h2>
                {error && <div className="error-message">{error}</div>}
                <form onSubmit={handleSubmit}>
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
                    <button type="submit" className="btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>
                        Sign In
                    </button>
                    <div style={{ textAlign: 'center', fontSize: '0.875rem' }}>
                        Don't have an account? <Link to="/signup" style={{ color: '#2563eb' }}>Sign up</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
