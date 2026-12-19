"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rangesOverlap = exports.generateSlots = exports.addDuration = exports.fromMinutes = exports.toMinutes = exports.SLOT_INTERVAL = exports.BUSINESS_CLOSE = exports.BUSINESS_OPEN = void 0;
exports.BUSINESS_OPEN = '08:00';
exports.BUSINESS_CLOSE = '18:00';
exports.SLOT_INTERVAL = 30;
const toMinutes = (time) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
};
exports.toMinutes = toMinutes;
const fromMinutes = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
exports.fromMinutes = fromMinutes;
const addDuration = (time, durationMinutes) => (0, exports.fromMinutes)((0, exports.toMinutes)(time) + durationMinutes);
exports.addDuration = addDuration;
const generateSlots = (duration) => {
    const slots = [];
    const open = (0, exports.toMinutes)(exports.BUSINESS_OPEN);
    const close = (0, exports.toMinutes)(exports.BUSINESS_CLOSE);
    for (let m = open; m + duration <= close; m += exports.SLOT_INTERVAL)
        slots.push((0, exports.fromMinutes)(m));
    return slots;
};
exports.generateSlots = generateSlots;
const rangesOverlap = (aStart, aEnd, bStart, bEnd) => (0, exports.toMinutes)(aStart) < (0, exports.toMinutes)(bEnd) && (0, exports.toMinutes)(bStart) < (0, exports.toMinutes)(aEnd);
exports.rangesOverlap = rangesOverlap;
