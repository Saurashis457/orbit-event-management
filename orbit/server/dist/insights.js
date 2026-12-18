"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rangeDays = void 0;
exports.insights = insights;
const models_1 = require("./models");
async function insights(events, days) {
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days + 1));
    const regs = await models_1.Registration.find({ event: { $in: events.map(e => e._id) } }).select('event status checkedInAt createdAt').lean();
    const trend = Array.from({ length: days }, (_, i) => ({ date: new Date(start.getTime() + i * 86400000).toISOString().slice(0, 10), count: 0 }));
    const byDay = new Map(trend.map(t => [t.date, t]));
    for (const r of regs) {
        const day = byDay.get(new Date(r.createdAt).toISOString().slice(0, 10));
        if (day)
            day.count++;
    }
    const rows = events.map(e => { const rs = regs.filter(r => String(r.event) === String(e._id)); return { id: String(e._id), title: e.title, registrations: rs.length, confirmed: rs.filter(r => r.status === 'confirmed').length, pending: rs.filter(r => r.status === 'pending').length, checkedIn: rs.filter(r => r.status === 'confirmed' && r.checkedInAt).length, capacity: e.capacity ?? null }; });
    const confirmed = rows.reduce((n, r) => n + r.confirmed, 0), checkedIn = rows.reduce((n, r) => n + r.checkedIn, 0);
    return { totalEvents: events.length, completed: events.filter(e => (e.end || e.start) < now).length, upcoming: events.filter(e => e.start >= now).length, registrations: regs.length, confirmed, checkedIn, pending: regs.length - confirmed, trend, rows };
}
const rangeDays = (value) => value === '7' ? 7 : value === '90' ? 90 : 30;
exports.rangeDays = rangeDays;
