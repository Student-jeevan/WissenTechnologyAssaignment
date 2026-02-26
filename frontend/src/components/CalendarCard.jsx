import React, { useState, useEffect } from 'react';
import api from '../services/api';

import { useAuth } from '../context/AuthContext';

const CalendarCard = ({ date, onBookingSuccess }) => {
    const { user } = useAuth();
    const [availability, setAvailability] = useState(null);
    const [error, setError] = useState(null);
    const dateString = date.toISOString().split('T')[0];
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Batch rules
    const isBatch1Designated = user?.batch === 1 && (dayOfWeek >= 1 && dayOfWeek <= 3); // Mon, Tue, Wed
    const isBatch2Designated = user?.batch === 2 && (dayOfWeek === 4 || dayOfWeek === 5); // Thu, Fri
    const isDesignatedEnabled = isBatch1Designated || isBatch2Designated;

    const isBatch1Floater = user?.batch === 1 && (dayOfWeek === 4 || dayOfWeek === 5); // Thu, Fri
    const isBatch2Floater = user?.batch === 2 && (dayOfWeek >= 1 && dayOfWeek <= 3); // Mon, Tue, Wed
    const isFloaterEnabled = isBatch1Floater || isBatch2Floater;

    useEffect(() => {
        if (!isWeekend) {
            fetchAvailability();
        }
    }, [dateString, isWeekend]);

    const fetchAvailability = async () => {
        try {
            const response = await api.get(`/availability/${dateString}`);
            setAvailability(response.data);
            setError(null);
        } catch (err) {
            console.error('Failed to fetch availability', err);
        }
    };

    const handleBook = async (seatType) => {
        try {
            await api.post('/book', { date: dateString, seatType });
            alert(`Successfully booked a ${seatType} seat for ${dateString}`);
            fetchAvailability();
            if (onBookingSuccess) onBookingSuccess();
        } catch (err) {
            setError(err.response?.data || 'Booking failed');
        }
    };

    return (
        <div className={`calendar-card ${isWeekend ? 'weekend' : ''}`}>
            <h3>{dateString}</h3>
            <p className="day-name">{date.toLocaleDateString('en-US', { weekday: 'long' })}</p>

            {isWeekend ? (
                <div className="status disabled">Weekend - No Booking</div>
            ) : availability ? (
                <div className="availability-info">
                    <p>Designated: <strong>{availability.designatedAvailable}</strong></p>
                    <p>Floater: <strong>{availability.floaterAvailable}</strong></p>

                    {error && <div className="error-text">{error}</div>}

                    <div className="card-actions">
                        <button
                            className="btn-book designated"
                            onClick={() => handleBook('DESIGNATED')}
                            disabled={!isDesignatedEnabled || availability.designatedAvailable <= 0}
                            title={!isDesignatedEnabled ? "Your batch cannot book designated seats on this day" : ""}
                        >
                            Book Designated
                        </button>
                        <button
                            className="btn-book floater"
                            onClick={() => handleBook('FLOATER')}
                            disabled={!isFloaterEnabled || availability.floaterAvailable <= 0}
                            title={!isFloaterEnabled ? "Your batch cannot book floater seats on this day" : ""}
                        >
                            Book Floater
                        </button>
                    </div>
                </div>
            ) : (
                <p>Loading...</p>
            )}
        </div>
    );
};

export default CalendarCard;
