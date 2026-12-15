const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const SERVICE_WINDOWS = {
    0: [['09:00', '14:30'], ['17:00', '20:00']],
    1: [['09:00', '14:30'], ['17:00', '20:00']],
    2: [],
    3: [['09:00', '14:30'], ['17:00', '20:00']],
    4: [['09:00', '14:30'], ['17:00', '20:00']],
    5: [['09:00', '14:30'], ['17:00', '20:30']],
    6: [['09:00', '14:30'], ['17:00', '20:30']]
};

const CLOSED_DAYS = Object.keys(SERVICE_WINDOWS).filter(day => SERVICE_WINDOWS[day].length === 0).map(Number);

const RESERVATION_SLOTS = ['17:00', '18:30', '20:00'];

function dayIndex(dateString) {
    return new Date(dateString + 'T12:00:00Z').getUTCDay();
}

function dayName(dateString) {
    return DAY_NAMES[dayIndex(dateString)];
}

function isClosedDay(dateString) {
    return CLOSED_DAYS.includes(dayIndex(dateString));
}

function getServiceWindows(dateString) {
    return SERVICE_WINDOWS[dayIndex(dateString)] || [];
}

function minutes(value) {
    const [h, m] = String(value).split(':').map(Number);
    return h * 60 + (m || 0);
}

function isWithinServiceHours(dateString, timeString) {
    const target = minutes(timeString);
    return getServiceWindows(dateString).some(([open, close]) => target >= minutes(open) && target <= minutes(close));
}

function isReservable(dateString, timeString) {
    return !isClosedDay(dateString) && RESERVATION_SLOTS.includes(timeString);
}

function getReservationSlots(dateString) {
    return isClosedDay(dateString) ? [] : RESERVATION_SLOTS.slice();
}

function describeHours(dateString) {
    const windows = getServiceWindows(dateString);
    if (!windows.length) return 'Closed';
    return windows
        .map(([open, close]) => `${formatTime(open)} \u2013 ${formatTime(close)}`)
        .join(' & ');
}

function formatTime(value) {
    const [h, m] = String(value).split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 === 0 ? 12 : h % 12;
    return `${hour}:${String(m || 0).padStart(2, '0')} ${period}`;
}

module.exports = {
    DAY_NAMES,
    SERVICE_WINDOWS,
    CLOSED_DAYS,
    RESERVATION_SLOTS,
    dayIndex,
    dayName,
    isClosedDay,
    getServiceWindows,
    isWithinServiceHours,
    isReservable,
    getReservationSlots,
    describeHours,
    formatTime
};
