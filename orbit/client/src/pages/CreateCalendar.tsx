import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, Calendar } from "../api";
import { Err, Shell } from "../components/Shell";

const COLORS = ["#a855f7", "#2563eb", "#e11d48", "#f59e0b", "#16a34a"];
export default function CreateCalendar() {
  const nav = useNavigate(); const [err, setErr] = useState("");
  const [f, setF] = useState({ name: "", description: "", cover: "", color: COLORS[0], location: "", slug: "" });
  const set = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try { const c = await api<Calendar>("/calendars", { body: f }); nav(`/calendars/${c._id}`); } catch (x) { setErr((x as Error).message); }
  };
  return (
    <Shell>
      <form onSubmit={submit} className="max-w-xl mx-auto">
        <h1 className="text-lg font-semibold mb-3">Create Calendar</h1>
        <div className="card overflow-hidden">
          <div className="h-32 bg-neutral-500">{f.cover && <img src={f.cover} alt="Calendar cover" className="w-full h-full object-cover" />}</div>
          <div className="p-4">
            <input aria-label="Calendar Name" required placeholder="Calendar Name" className="bg-transparent text-xl font-semibold w-full outline-none" value={f.name} onChange={e => set("name", e.target.value)} />
            <input aria-label="Short description" placeholder="Add a short description" className="bg-transparent text-sm text-mute w-full outline-none mt-1" value={f.description} onChange={e => set("description", e.target.value)} />
          </div>
        </div>
        <div className="card p-4 mt-3">
          <h2 className="text-sm font-semibold">Customisation</h2>
          <label htmlFor="cv">Cover image URL</label><input id="cv" className="field" value={f.cover} onChange={e => set("cover", e.target.value)} />
          <label htmlFor="slug">Public URL</label><input id="slug" className="field" placeholder="orbit.io/your-name" value={f.slug} onChange={e => set("slug", e.target.value)} />
          <label htmlFor="loc">Location</label><input id="loc" className="field" value={f.location} onChange={e => set("location", e.target.value)} />
          <p className="text-xs text-neutral-300 mt-4 mb-2">Color</p>
          <div className="flex gap-2">{COLORS.map(c => (
            <button type="button" key={c} aria-label={`Color ${c}`} onClick={() => set("color", c)}
              className={`w-7 h-7 rounded-full ${f.color === c ? "ring-2 ring-white" : ""}`} style={{ background: c }} />))}</div>
        </div>
        <Err msg={err} /><button className="btn mt-3">Create Calendar</button>
      </form>
    </Shell>
  );
}
