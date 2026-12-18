import NewsletterSubscription from "../components/NewsletterSubscription";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, Calendar, OrbitEvent } from "../api";
import { Shell } from "../components/Shell";

export default function Discover() {
  const [cats, setCats] = useState<{ name: string; color: string }[]>([]); const [cals, setCals] = useState<Calendar[]>([]); const [cat, setCat] = useState("");
  useEffect(() => { api<{ name: string; color: string }[]>("/discover/categories").then(setCats).catch(e => setError(e.message)); }, []);
  useEffect(() => { api<Calendar[]>("/discover/calendars" + (cat ? `?category=${encodeURIComponent(cat)}` : "")).then(setCals).catch(e => setError(e.message)); }, [cat]);
  const [events, setEvents] = useState<OrbitEvent[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ search, category: cat });
      api<OrbitEvent[]>("/discover/events?" + params, { auth: false })
        .then(data => { if (active) setEvents(data); })
        .catch(e => { if (active) { setEvents([]); setError(e.message); } })
        .finally(() => { if (active) setLoading(false); });
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [search, cat]);
  const follow = (id: string) => api(`/calendars/${id}/follow`, { method: "POST", body: {} }).catch(() => alert("Sign in to follow calendars."));
  return (
    <Shell bg="orange">
      <h1 className="text-3xl font-semibold">Discover Events</h1>
      <p className="text-xs text-mute mt-2 mb-6">Explore popular events near you, browse by category, or check out some of the great community calendars.</p>
      <h2 className="text-sm font-semibold mb-3">Browse by Category</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{cats.map(c => (
        <button key={c.name} onClick={() => setCat(cat === c.name ? "" : c.name)} aria-pressed={cat === c.name}
          className={`card text-left text-xs px-4 py-3 ${cat === c.name ? "border-white" : ""}`}>
          <span className="inline-block w-3.5 h-3.5 rounded mr-2 align-[-2px]" style={{ background: c.color }} />{c.name}</button>))}</div>
      <h2 className="text-sm font-semibold mt-8 mb-3">Upcoming Events</h2>
      <input className="field mb-4" aria-label="Search events" placeholder="Search events or locations" value={search} onChange={e => setSearch(e.target.value)} />
      {error ? <p role="alert" className="text-red-400 text-sm">{error}</p> : loading ? <p className="text-mute text-sm">Loading events…</p> : !events.length ? <p className="text-mute text-sm">No upcoming public events found.</p> :
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{events.map(event => (
        <Link key={event._id} to={`/discover/events/${event._id}`} className="card overflow-hidden block">
          <img src={event.image || "/images/event-cover.jpg"} onError={e => { if (!e.currentTarget.src.endsWith("/images/event-cover.jpg")) e.currentTarget.src = "/images/event-cover.jpg"; }} alt="" className="w-full aspect-video object-cover" />
          <div className="p-4 break-words"><p className="text-xs text-mute">{new Date(event.start).toLocaleString()}</p><h3 className="font-semibold mt-1">{event.title}</h3><p className="text-xs text-mute mt-2">{event.location || "Location to be announced"}</p><p className="text-sm mt-2">{event.price ? `₹${event.price}` : "Free"}</p></div>
        </Link>
      ))}</div>}
      <h2 className="text-sm font-semibold mt-8 mb-3">Featured Calendars</h2>
      <div className="grid sm:grid-cols-3 gap-4">{cals.map(c => (
        <div key={c._id} className="card h-28 p-3 flex flex-col justify-between"><b className="text-sm">{c.name}</b>
          <NewsletterSubscription id={c._id}/><button className="btn self-end !py-1 !px-3 !text-[10px]" onClick={() => follow(c._id)}>follow</button></div>))}</div>
    </Shell>
  );
}
