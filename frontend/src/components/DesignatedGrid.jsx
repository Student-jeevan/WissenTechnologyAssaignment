import React from 'react';
import SeatCard from './SeatCard';
import { getDesignatedEligibility, isWeekend } from '../utils/eligibility';

const DesignatedGrid = ({ dates, user, bookingsByDate, onChange }) => {
    const batch = user?.batch;

    // Filter to show only eligible working days for this batch
    const filteredDates = dates.filter((date) => {
        if (isWeekend(date)) return false;
        const eligibility = getDesignatedEligibility(batch, date);
        return eligibility.eligible;
    });

    return (
        <section className="grid-section">
            <div className="grid-section-header">
                <h3>Designated Seats</h3>
                <p>
                    Your primary in-office days based on your batch schedule.
                    These are pre-allocated seats.
                </p>
            </div>

            <div className="seats-grid">
                {filteredDates.length === 0 ? (
                    <p className="muted">
                        No eligible designated days within the current window.
                    </p>
                ) : (
                    filteredDates.map((date) => {
                        const dateKey = date.toISOString().split('T')[0];
                        const existingBooking = bookingsByDate[dateKey]?.find(
                            (b) => b.seatType === 'DESIGNATED'
                        );
                        const eligibility = getDesignatedEligibility(
                            batch,
                            date
                        );

                        return (
                            <SeatCard
                                key={dateKey + '-designated'}
                                date={date}
                                type="DESIGNATED"
                                theme="designated"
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

export default DesignatedGrid;

