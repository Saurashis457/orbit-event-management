"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Payment = exports.Registration = exports.Member = exports.Event = exports.Calendar = exports.User = void 0;
const mongoose_1 = require("mongoose");
exports.User = (0, mongoose_1.model)("User", new mongoose_1.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
}, { timestamps: true }));
exports.Calendar = (0, mongoose_1.model)("Calendar", new mongoose_1.Schema({
    name: { type: String, required: true },
    description: String,
    cover: String,
    color: { type: String, default: "#a855f7" },
    location: String,
    slug: { type: String, unique: true, sparse: true },
    category: String,
    owner: { type: mongoose_1.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true }));
exports.Event = (0, mongoose_1.model)("Event", new mongoose_1.Schema({
    calendar: { type: mongoose_1.Types.ObjectId, ref: "Calendar", required: true },
    title: { type: String, required: true },
    isPublic: { type: Boolean, default: false, index: true },
    image: String,
    start: { type: Date, required: true },
    end: Date,
    timezone: { type: String, default: "Asia/Kolkata" },
    location: String,
    description: String,
    price: { type: Number, default: 0 }, // 0 = free
    requiresApproval: { type: Boolean, default: false },
    capacity: Number,
    registrationVersion: { type: Number, default: 0 },
}, { timestamps: true }));
// A person following / belonging to a calendar
exports.Member = (0, mongoose_1.model)("Member", new mongoose_1.Schema({
    calendar: { type: mongoose_1.Types.ObjectId, ref: "Calendar", required: true },
    user: { type: mongoose_1.Types.ObjectId, ref: "User", required: true },
    tier: String,
}, { timestamps: true }).index({ calendar: 1, user: 1 }, { unique: true }));
exports.Registration = (0, mongoose_1.model)('Registration', new mongoose_1.Schema({
    event: { type: mongoose_1.Types.ObjectId, ref: 'Event', required: true },
    user: { type: mongoose_1.Types.ObjectId, ref: 'User', required: true },
    ticket: { type: String, required: true, unique: true },
    status: { type: String, enum: ['pending', 'confirmed'], required: true },
    checkedInAt: Date,
}, { timestamps: true }).index({ event: 1, user: 1 }, { unique: true }));
// Amounts are stored in integer paise. Only verified gateway operations may write payment records.
exports.Payment = (0, mongoose_1.model)('Payment', new mongoose_1.Schema({
    calendar: { type: mongoose_1.Types.ObjectId, ref: 'Calendar', required: true, index: true },
    event: { type: mongoose_1.Types.ObjectId, ref: 'Event', required: true },
    user: { type: mongoose_1.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
    status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], required: true },
    gatewayOrderId: { type: String, unique: true, sparse: true },
    gatewayPaymentId: { type: String, unique: true, sparse: true },
}, { timestamps: true }));
