import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import HeaderBar from '../components/HeaderBar';
import DesignatedGrid from '../components/DesignatedGrid';
import FloaterGrid from '../components/FloaterGrid';

const Dashboard = () => {
    const { user } = useAuth();
    const [bookingsByDate, setBookingsByDate] = useState({});
    const [loadingBookings, setLoadingBookings] = useState(true);
    const [error, setError] = useState(null);

    // Generate dates for the next 14 days
    const dates = useMemo(
        () =>
            Array.from({ length: 14 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() + i);
                return d;
            }),
        []
    );

    const refreshBookings = async () => {
        try {
            setLoadingBookings(true);
            const res = await api.get('/my-bookings');
            const map = {};
            res.data.forEach((b) => {
                const key = b.date; // backend returns ISO date string
                if (!map[key]) map[key] = [];
                map[key].push(b);
            });
            setBookingsByDate(map);
            setError(null);
        } catch {
            setError('Failed to load your bookings.');
        } finally {
            setLoadingBookings(false);
        }
    };

    useEffect(() => {
        refreshBookings();
    }, []);

    const handleChangeForDate = async () => {
        // After any booking or cancellation, refresh bookings
        await refreshBookings();
    };

    const isAdmin = user?.role === 'ADMIN';

    return (
        <div className="page-container">
            <HeaderBar />

            {isAdmin ? (
                <div>
                    <h3>Admin View</h3>
                    <p className="muted">
                        Seat booking is only available for employees. Use the
                        Admin Panel to manage users, batches, and reports.
                    </p>
                </div>
            ) : (
                <>
                    {loadingBookings && !error && (
                        <p className="muted" style={{ marginBottom: '1rem' }}>
                            Loading your bookings...
                        </p>
                    )}
                    {error && <div className="error-text">{error}</div>}

                    <div className="dashboard-grid-layout">
                        <DesignatedGrid
                            dates={dates}
                            user={user}
                            bookingsByDate={bookingsByDate}
                            onChange={handleChangeForDate}
                        />
                        <FloaterGrid
                            dates={dates}
                            bookingsByDate={bookingsByDate}
                            onChange={handleChangeForDate}
                        />
                    </div>
                </>
            )}
        </div>
    );
};

export default Dashboard;
