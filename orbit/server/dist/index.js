"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("express-async-errors");
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const mongoose_1 = __importDefault(require("mongoose"));
const auth_1 = __importDefault(require("./routes/auth"));
const calendars_1 = __importDefault(require("./routes/calendars"));
const events_1 = __importDefault(require("./routes/events"));
const discover_1 = __importDefault(require("./routes/discover"));
const registrations_1 = __importDefault(require("./routes/registrations"));
const newsletters_1 = __importDefault(require("./routes/newsletters"));
const payments_1 = __importDefault(require("./routes/payments"));
const models_1 = require("./models");
const app = (0, express_1.default)();
const port = Number(process.env.PORT || 5000);
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
if (!process.env.MONGO_URI)
    throw new Error("MONGO_URI is missing. Add it to server/.env.");
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be set to a random secret of at least 32 characters in server/.env.");
}
app.disable("x-powered-by");
app.use((0, cors_1.default)({ origin: clientUrl }));
app.use(express_1.default.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) => res.json({ ok: true, db: mongoose_1.default.connection.readyState === 1 }));
app.use("/api/auth", auth_1.default);
app.use("/api/calendars", calendars_1.default);
app.use("/api/events", events_1.default);
app.use("/api/discover", discover_1.default);
app.use("/api/registrations", registrations_1.default);
app.use("/api/newsletters", newsletters_1.default);
app.use("/api/payments", payments_1.default);
app.use((_req, res) => res.status(404).json({ error: "API endpoint not found." }));
app.use((error, _req, res, _next) => {
    console.error("[Orbit API error]", error);
    if (error?.name === "ValidationError")
        return res.status(400).json({ error: "Some submitted information is invalid." });
    if (error?.code === 11000)
        return res.status(409).json({ error: "This record already exists." });
    if (error?.name === "CastError")
        return res.status(400).json({ error: "Invalid record ID or value." });
    return res.status(500).json({ error: "The server encountered an unexpected error. Check the backend terminal for details." });
});
async function start() {
    try {
        await mongoose_1.default.connect(process.env.MONGO_URI);
        await models_1.Registration.init();
        console.log("MongoDB connected");
        app.listen(port, () => console.log(`Orbit API running at http://localhost:${port}`));
    }
    catch (error) {
        console.error("MongoDB connection failed. Verify MONGO_URI, credentials and Atlas network access:", error?.message || error);
        process.exit(1);
    }
}
void start();
