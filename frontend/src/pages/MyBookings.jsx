import React, { useState, useEffect } from 'react';
import api from '../services/api';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const response = await api.get('/my-bookings');
            setBookings(response.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to fetch bookings.');
            setLoading(false);
        }
    };

    const handleCancel = async (bookingId) => {
        if (!window.confirm("Are you sure you want to cancel this booking?")) return;

        try {
            await api.post(`/cancel?bookingId=${bookingId}`);
            fetchBookings(); // Refresh list after cancellation
        } catch (err) {
            alert(err.response?.data || 'Failed to cancel booking');
        }
    };

    if (loading) return <div className="page-container">Loading...</div>;
    if (error) return <div className="page-container error-text">{error}</div>;

    return (
        <div className="page-container">
            <header className="page-header">
                <h2>My Bookings</h2>
            </header>

            {bookings.length === 0 ? (
                <p>You have no bookings.</p>
            ) : (
                <table className="bookings-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Seat Type</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map((b) => (
                            <tr key={b.id} className={b.status === 'CANCELLED' ? 'cancelled-row' : ''}>
                                <td>{b.date}</td>
                                <td>{b.seatType}</td>
                                <td>
                                    <span className={`status-badge ${b.status.toLowerCase()}`}>
                                        {b.status}
                                    </span>
                                </td>
                                <td>
                                    {b.status === 'CONFIRMED' && (
                                        <button
                                            className="btn-cancel"
                                            onClick={() => handleCancel(b.id)}
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default MyBookings;
