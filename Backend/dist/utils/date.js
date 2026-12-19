"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.nowMinutesInKigali = exports.todayInKigali = exports.APP_TIME_ZONE = void 0;
exports.APP_TIME_ZONE = 'Africa/Kigali';
const todayInKigali = () => {
    // en-CA yields YYYY-MM-DD
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: exports.APP_TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date());
};
exports.todayInKigali = todayInKigali;
const nowMinutesInKigali = () => {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: exports.APP_TIME_ZONE,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
    const m = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    return h * 60 + m;
};
exports.nowMinutesInKigali = nowMinutesInKigali;
