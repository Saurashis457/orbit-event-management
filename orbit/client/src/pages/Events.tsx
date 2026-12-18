import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, OrbitEvent } from "../api";
import { EmptyState, Shell } from "../components/Shell";

export default function Events() {
  const nav = useNavigate(); const [events, setEvents] = useState<OrbitEvent[] | null>(null);
  useEffect(() => { api<OrbitEvent[]>("/events/mine").then(setEvents); }, []);
  return (
    <Shell>
      <div className="flex justify-between items-center gap-3 flex-wrap"><h1 className="text-3xl font-semibold">Events</h1>
        {!!events?.length && <button className="btn" onClick={() => nav("/events/new")}>+ Create Event</button>}</div>
      {events && !events.length && <EmptyState onCreate={() => nav("/events/new")} />}
      <div className="mt-6 space-y-2">{events?.map(e => (
        <div key={e._id} className="card px-4 py-3 flex justify-between items-start gap-3 flex-wrap text-sm">
          <button className="font-semibold text-left" onClick={()=>nav(`/events/${e._id}/manage`)}>{e.title}</button><button className="btn" onClick={()=>nav(`/events/${e._id}/attendees`)}>Attendees</button><span className="text-mute">{new Date(e.start).toLocaleString()} · {e.price ? `₹${e.price}` : "Free"}</span>
        </div>))}</div>
    </Shell>
  );
}
