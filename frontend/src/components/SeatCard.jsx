import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { formatDateKey } from '../utils/eligibility';

const SeatCard = ({
    date,
    type, // 'DESIGNATED' | 'FLOATER'
    theme, // 'designated' | 'floater'
    eligibility,
    existingBooking,
    onChange, // callback when booking/cancel succeeds
}) => {
    const [availability, setAvailability] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState(null); // 'BOOK' | 'CANCEL'

    const dateKey = formatDateKey(date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });

    useEffect(() => {
        let isMounted = true;
        const fetchAvailability = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/availability/${dateKey}`);
                if (!isMounted) return;
                setAvailability(res.data);
                setError(null);
            } catch {
                if (!isMounted) return;
                setError('Failed to load availability');
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchAvailability();

        return () => {
            isMounted = false;
        };
    }, [dateKey]);

    const isDesignated = type === 'DESIGNATED';
    const isFloater = type === 'FLOATER';

    const totalAvailable = availability
        ? isDesignated
            ? availability.designatedAvailable
            : availability.floaterAvailable
        : 0;

    const isFullyBooked = availability && totalAvailable <= 0;

    const canBook =
        eligibility?.eligible && !isFullyBooked && !existingBooking && !loading;

    const handleBookClick = () => {
        if (!canBook) return;
        setModalMode('BOOK');
        setModalOpen(true);
    };

    const handleCancelClick = () => {
        if (!existingBooking) return;
        setModalMode('CANCEL');
        setModalOpen(true);
    };

    const performBook = async () => {
        try {
            await api.post('/book', { date: dateKey, seatType: type });
            setModalOpen(false);
            if (onChange) onChange(dateKey);
        } catch (err) {
            setError(err.response?.data || 'Booking failed');
            setModalOpen(false);
        }
    };

    const performCancel = async () => {
        if (!existingBooking) return;
        try {
            await api.post(`/cancel?bookingId=${existingBooking.id}`);
            setModalOpen(false);
            if (onChange) onChange(dateKey);
        } catch (err) {
            setError(err.response?.data || 'Cancellation failed');
            setModalOpen(false);
        }
    };

    const cardClass = `seat-card ${theme === 'designated' ? 'seat-card-designated' : 'seat-card-floater'}`;

    return (
        <div className={cardClass}>
            <div className="seat-card-header">
                <div>
                    <div className="seat-card-date">{dateKey}</div>
                    <div className="seat-card-day">{dayName}</div>
                </div>
                {isFullyBooked && (
                    <span className="badge badge-full">Fully Booked</span>
                )}
            </div>

            <div className="seat-card-body">
                {loading ? (
                    <p className="muted">Loading availability...</p>
                ) : (
                    <>
                        <p className="seat-count">
                            <span>Available seats</span>
                            <strong>{totalAvailable}</strong>
                        </p>

                        {isFloater && (
                            <p className="floater-window">
                                <span>Booking window</span>
                                <strong>
                                    {eligibility?.windowOpen
                                        ? 'Open'
                                        : 'Closed'}
                                </strong>
                            </p>
                        )}
                    </>
                )}

                {error && <div className="error-text">{error}</div>}
                {eligibility?.reason && !eligibility.eligible && (
                    <div className="info-text">{eligibility.reason}</div>
                )}
            </div>

            <div className="seat-card-footer">
                {existingBooking ? (
                    <>
                        <span className="badge badge-booked">
                            {existingBooking.seatType} - {existingBooking.status}
                        </span>
                        {existingBooking.status === 'CONFIRMED' && (
                            <button
                                className="btn-cancel"
                                onClick={handleCancelClick}
                            >
                                Cancel
                            </button>
                        )}
                    </>
                ) : (
                    <button
                        className="btn-book"
                        onClick={handleBookClick}
                        disabled={!canBook}
                    >
                        Book
                    </button>
                )}
            </div>

            {modalOpen && (
                <div className="modal-backdrop">
                    <div className="modal">
                        <h3 className="modal-title">
                            {modalMode === 'BOOK'
                                ? 'Confirm Booking'
                                : 'Cancel Booking'}
                        </h3>
                        <p className="modal-text">
                            {modalMode === 'BOOK'
                                ? `Do you want to book a ${type.toLowerCase()} seat for ${dateKey}?`
                                : `Do you want to cancel your ${type.toLowerCase()} seat for ${dateKey}?`}
                        </p>
                        <div className="modal-actions">
                            <button
                                className="btn-secondary"
                                onClick={() => setModalOpen(false)}
                            >
                                Close
                            </button>
                            {modalMode === 'BOOK' ? (
                                <button
                                    className="btn-primary"
                                    onClick={performBook}
                                >
                                    Confirm
                                </button>
                            ) : (
                                <button
                                    className="btn-cancel"
                                    onClick={performCancel}
                                >
                                    Confirm Cancel
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SeatCard;

