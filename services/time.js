const TIME_ZONE = process.env.APP_TIMEZONE || 'Australia/Perth';

function partsInZone(date) {
    const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    const parts = {};
    for (const part of formatter.formatToParts(date)) {
        if (part.type !== 'literal') parts[part.type] = part.value;
    }
    if (parts.hour === '24') parts.hour = '00';
    return parts;
}

function offsetMinutes(date) {
    const parts = partsInZone(date);
    let hour = Number(parts.hour);
    if (hour === 24) hour = 0;
    const asUtc = Date.UTC(
        Number(parts.year),
        Number(parts.month) - 1,
        Number(parts.day),
        hour,
        Number(parts.minute),
        Number(parts.second)
    );
    return (asUtc - date.getTime()) / 60000;
}

function parsePerthLocal(input) {
    const value = String(input);
    if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(value)) return new Date(value);

    const match = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/.exec(value);
    if (!match) return new Date(input);

    const utcGuess = Date.UTC(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3]),
        Number(match[4]),
        Number(match[5]),
        Number(match[6] || 0)
    );
    let result = new Date(utcGuess - offsetMinutes(new Date(utcGuess)) * 60000);
    const secondOffset = offsetMinutes(result);
    const firstOffset = offsetMinutes(new Date(utcGuess));
    if (secondOffset !== firstOffset) {
        result = new Date(utcGuess - secondOffset * 60000);
    }
    return result;
}

function toDate(value) {
    if (value instanceof Date) return value;
    if (typeof value === 'number') return new Date(value);
    if (typeof value !== 'string') return new Date(value);

    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(trimmed)) {
        return new Date(trimmed.replace(' ', 'T') + 'Z');
    }
    return new Date(trimmed);
}

function perthDateISO(date = new Date()) {
    const parts = partsInZone(date);
    return `${parts.year}-${parts.month}-${parts.day}`;
}

function perthTime(date = new Date()) {
    const parts = partsInZone(date);
    return `${parts.hour}:${parts.minute}`;
}

function perthHour(date = new Date()) {
    return Number(partsInZone(date).hour);
}

function formatPerthDateTime(value) {
    const date = toDate(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('en-AU', {
        timeZone: TIME_ZONE,
        dateStyle: 'medium',
        timeStyle: 'short',
        hour12: true
    }).format(date);
}

function formatPerthDate(value) {
    const date = toDate(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('en-AU', {
        timeZone: TIME_ZONE,
        dateStyle: 'medium'
    }).format(date);
}

function formatPerthTime(value) {
    const date = toDate(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('en-AU', {
        timeZone: TIME_ZONE,
        timeStyle: 'short',
        hour12: true
    }).format(date);
}

function dayRange(dateString) {
    const start = parsePerthLocal(`${dateString}T00:00:00`);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    return { start: start.toISOString(), end: end.toISOString() };
}

function slotRange(dateString, timeString, minutes = 1) {
    const start = parsePerthLocal(`${dateString}T${timeString}:00`);
    const end = new Date(start.getTime() + minutes * 60 * 1000);
    return { start: start.toISOString(), end: end.toISOString() };
}

module.exports = {
    TIME_ZONE,
    parsePerthLocal,
    toDate,
    perthDateISO,
    perthTime,
    perthHour,
    formatPerthDateTime,
    formatPerthDate,
    formatPerthTime,
    dayRange,
    slotRange
};
