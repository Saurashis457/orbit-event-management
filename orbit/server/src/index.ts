import "express-async-errors";
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import auth from "./routes/auth";
import calendars from "./routes/calendars";
import events from "./routes/events";
import discover from "./routes/discover";
import registrations from "./routes/registrations";
import newsletters from "./routes/newsletters";
import payments from "./routes/payments";
import { Registration } from "./models";

const app = express();
const port = Number(process.env.PORT || 5000);
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing. Add it to server/.env.");
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set to a random secret of at least 32 characters in server/.env.");
}

app.disable("x-powered-by");
app.use(cors({ origin: clientUrl }));
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));
app.use("/api/auth", auth);
app.use("/api/calendars", calendars);
app.use("/api/events", events);
app.use("/api/discover", discover);
app.use("/api/registrations", registrations);
app.use("/api/newsletters", newsletters);
app.use("/api/payments", payments);
app.use((_req, res) => res.status(404).json({ error: "API endpoint not found." }));

app.use((error: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[Orbit API error]", error);
  if (error?.name === "ValidationError") return res.status(400).json({ error: "Some submitted information is invalid." });
  if (error?.code === 11000) return res.status(409).json({ error: "This record already exists." });
  if (error?.name === "CastError") return res.status(400).json({ error: "Invalid record ID or value." });
  return res.status(500).json({ error: "The server encountered an unexpected error. Check the backend terminal for details." });
});

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    await Registration.init();
    console.log("MongoDB connected");
    app.listen(port, () => console.log(`Orbit API running at http://localhost:${port}`));
  } catch (error: any) {
    console.error("MongoDB connection failed. Verify MONGO_URI, credentials and Atlas network access:", error?.message || error);
    process.exit(1);
  }
}

void start();
