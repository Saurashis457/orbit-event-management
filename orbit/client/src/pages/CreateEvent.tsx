import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, Calendar } from "../api";
import { Err, Shell } from "../components/Shell";

export default function CreateEvent() {
  const nav = useNavigate(); const [params] = useSearchParams(); const [cals, setCals] = useState<Calendar[]>([]); const [err, setErr] = useState("");
  const [f, setF] = useState({ calendar: "", title: "", image: "", start: "", end: "", location: "", description: "", price: 0, requiresApproval: false, isPublic: false, capacity: "" });
  useEffect(() => { api<Calendar[]>("/calendars/mine").then(c => { setCals(c); if (c[0]) setF(p => ({ ...p, calendar: c.find(x=>x._id===params.get("calendar"))?._id || c[0]._id })); }); }, []);
  const set = (k: string, v: unknown) => setF(p => ({ ...p, [k]: v }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try { await api("/events", { body: { ...f, capacity: f.capacity ? Number(f.capacity) : undefined } }); nav(params.get("calendar") ? `/calendars/${f.calendar}/events` : "/events"); }
    catch (x) { setErr((x as Error).message); }
  };
  return (
    <Shell bg="blue">
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] gap-5 md:gap-8 max-w-3xl mx-auto">
        <div>
          <div className="aspect-square rounded-2xl bg-neutral-800 overflow-hidden"><img src={f.image || "/images/event-cover.jpg"} alt="Event cover" className="w-full h-full object-cover" /></div>
          <label htmlFor="img">Image URL</label><input id="img" className="field" value={f.image} onChange={e => set("image", e.target.value)} />
        </div>
        <div>
          {cals.length ? (
            <select aria-label="Calendar" className="field !w-auto !py-1.5 text-xs" value={f.calendar} onChange={e => set("calendar", e.target.value)}>
              {cals.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
          ) : <p className="text-sm text-mute">Create a <Link to="/calendars/new" className="underline">calendar</Link> first.</p>}
          <input aria-label="Event name" required placeholder="Event Name" className="bg-transparent text-2xl sm:text-3xl font-semibold my-4 w-full outline-none placeholder:text-neutral-500" value={f.title} onChange={e => set("title", e.target.value)} />
          <div className="card p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label htmlFor="s" className="!mt-0">Start</label><input id="s" required type="datetime-local" className="field" value={f.start} onChange={e => set("start", e.target.value)} /></div>
            <div><label htmlFor="e" className="!mt-0">End</label><input id="e" type="datetime-local" className="field" value={f.end} onChange={e => set("end", e.target.value)} /></div>
          </div>
          <label htmlFor="l">Add Event Location</label><input id="l" className="field" placeholder="Offline location or virtual link" value={f.location} onChange={e => set("location", e.target.value)} />
          <label htmlFor="d">Add Description</label><textarea id="d" rows={3} className="field" value={f.description} onChange={e => set("description", e.target.value)} />
          <h3 className="text-sm font-semibold mt-5">Event Options</h3>
          <label htmlFor="p">Ticket Price (₹, 0 = free)</label><input id="p" type="number" min={0} className="field" value={f.price} onChange={e => set("price", Number(e.target.value))} />
          <label htmlFor="c">Capacity</label><input id="c" type="number" min={1} className="field" placeholder="Unlimited" value={f.capacity} onChange={e => set("capacity", e.target.value)} />
          <label className="flex items-center gap-2 !text-sm"><input type="checkbox" checked={f.requiresApproval} onChange={e => set("requiresApproval", e.target.checked)} /> Required Approval</label>
          <label className="flex items-center gap-2 !text-sm"><input type="checkbox" checked={f.isPublic} onChange={e => set("isPublic", e.target.checked)} /> Publish on Discover (public event)</label>
          <Err msg={err} />
          <button className="btn !w-full !py-3 !text-sm mt-4" disabled={!cals.length}>Create Event</button>
        </div>
      </form>
    </Shell>
  );
}
