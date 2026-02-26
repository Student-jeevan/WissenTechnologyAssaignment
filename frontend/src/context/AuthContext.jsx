import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));

    useEffect(() => {
        if (token) {
            try {
                const decoded = jwtDecode(token);
                if (decoded.exp * 1000 < Date.now()) {
                    logout();
                } else {
                    setUser({
                        userId: decoded.userId,
                        employeeId: decoded.employeeId,
                        email: decoded.sub,
                        role: decoded.role,
                        batch: decoded.batch
                    });
                }
            } catch (error) {
                console.error('Invalid token');
                logout();
            }
        }
    }, [token]);

    const login = (newToken, email, name) => {
        localStorage.setItem('token', newToken);
        if (name) localStorage.setItem('userName', name);
        setToken(newToken);

        try {
            const decoded = jwtDecode(newToken);
            setUser({
                userId: decoded.userId,
                employeeId: decoded.employeeId,
                email: decoded.sub || email,
                role: decoded.role,
                batch: decoded.batch
            });
        } catch {
            // Fallback if token can't be decoded for some reason
            setUser({ email, employeeId: decoded?.employeeId, role: decoded?.role, batch: decoded?.batch });
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userName');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
