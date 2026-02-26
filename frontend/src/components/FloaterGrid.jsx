import React from 'react';
import SeatCard from './SeatCard';
import { getFloaterEligibility, isWeekend } from '../utils/eligibility';

const FloaterGrid = ({ dates, bookingsByDate, onChange }) => {
    // Show all working days (Mon–Fri)
    const workingDates = dates.filter((date) => !isWeekend(date));

    return (
        <section className="grid-section">
            <div className="grid-section-header">
                <h3>Floater Seats</h3>
                <p>
                    Flexible seats for ad‑hoc office visits. Booking window opens
                    exactly one day before after 3:00 PM.
                </p>
            </div>

            <div className="seats-grid">
                {workingDates.length === 0 ? (
                    <p className="muted">
                        No working days in the current window.
                    </p>
                ) : (
                    workingDates.map((date) => {
                        const dateKey = date.toISOString().split('T')[0];
                        const existingBooking = bookingsByDate[dateKey]?.find(
                            (b) => b.seatType === 'FLOATER'
                        );
                        const eligibility = getFloaterEligibility(
                            date,
                            new Date()
                        );

                        return (
                            <SeatCard
                                key={dateKey + '-floater'}
                                date={date}
                                type="FLOATER"
                                theme="floater"
                                eligibility={eligibility}
                                existingBooking={existingBooking}
                                onChange={onChange}
                            />
                        );
                    })
                )}
            </div>
        </section>
    );
};

export default FloaterGrid;

