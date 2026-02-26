// Utility functions to compute seat booking eligibility on the frontend

export const isWeekend = (date) => {
    const day = date.getDay(); // 0 = Sun, 6 = Sat
    return day === 0 || day === 6;
};

export const formatDateKey = (date) => date.toISOString().split('T')[0];

// Designated eligibility based on batch and day of week
// Batch 1 -> Mon, Tue, Wed
// Batch 2 -> Thu, Fri
export const getDesignatedEligibility = (batch, date) => {
    if (!batch) {
        return {
            eligible: false,
            reason: 'Batch is not assigned yet',
        };
    }

    if (isWeekend(date)) {
        return {
            eligible: false,
            reason: 'Weekend - no designated seats',
        };
    }

    const day = date.getDay(); // 1 = Mon ... 5 = Fri
    const isBatch1Day = day >= 1 && day <= 3; // Mon–Wed
    const isBatch2Day = day === 4 || day === 5; // Thu–Fri

    let eligible = false;
    if (batch === 1) {
        eligible = isBatch1Day;
    } else if (batch === 2) {
        eligible = isBatch2Day;
    }

    return {
        eligible,
        reason: eligible
            ? null
            : 'Your batch is not scheduled for designated seats on this day',
    };
};

// Floater eligibility based on time window rules
// - Only Mon–Fri (no weekends)
// - Can be booked exactly 1 day before target date
// - Only after 3:00 PM local time
export const getFloaterEligibility = (date, currentTime = new Date()) => {
    if (isWeekend(date)) {
        return {
            eligible: false,
            windowOpen: false,
            reason: 'Weekend - no floater seats',
        };
    }

    const target = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    );
    const oneDayBefore = new Date(
        currentTime.getFullYear(),
        currentTime.getMonth(),
        currentTime.getDate()
    );
    oneDayBefore.setDate(oneDayBefore.getDate() + 1);

    const isExactlyOneDayBefore =
        target.getFullYear() === oneDayBefore.getFullYear() &&
        target.getMonth() === oneDayBefore.getMonth() &&
        target.getDate() === oneDayBefore.getDate();

    const hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const isAfterThreePm = hours > 15 || (hours === 15 && minutes >= 0);

    const windowOpen = isExactlyOneDayBefore && isAfterThreePm;

    return {
        eligible: windowOpen,
        windowOpen,
        reason: windowOpen
            ? null
            : 'Floater seats open exactly 1 day before after 3:00 PM',
    };
};

