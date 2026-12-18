import { Router } from "express";
import { Calendar, Event } from "../models";

const r = Router();
export const CATEGORIES = [
  { name: "Tech events", color: "#f5b800" }, { name: "Sports", color: "#e11d1d" }, { name: "Gaming", color: "#7c3aed" },
  { name: "Annual fest", color: "#16a34a" }, { name: "AI events", color: "#c2410c" }, { name: "Seminars", color: "#2563eb" },
];
r.get("/categories", (_q, res) => res.json(CATEGORIES));
r.get("/calendars", async (req, res) => {
  const filter = req.query.category ? { category: req.query.category } : {};
  res.json(await Calendar.find(filter).sort("-createdAt").limit(12));
});
const publicFields = "title image start end timezone location description price requiresApproval capacity calendar";
r.get("/events", async (req, res) => {
  const filter: Record<string, any> = { isPublic: true, start: { $gte: new Date() } };
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ title: { $regex: escaped, $options: "i" } }, { location: { $regex: escaped, $options: "i" } }];
  }
  if (typeof req.query.category === "string" && req.query.category) {
    const calendars = await Calendar.find({ category: req.query.category }).select("_id");
    filter.calendar = { $in: calendars.map(c => c._id) };
  }
  res.json(await Event.find(filter).select(publicFields).populate("calendar", "name category").sort("start").limit(100));
});
r.get("/events/:id", async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, isPublic: true }).select(publicFields).populate("calendar", "name category");
  if (!event) return res.status(404).json({ error: "Event not found." });
  return res.json(event);
});
export default r;
