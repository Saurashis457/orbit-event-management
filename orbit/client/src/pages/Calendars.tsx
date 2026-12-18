import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, Calendar } from "../api";
import { Shell } from "../components/Shell";

export default function Calendars() {
  const nav = useNavigate(); const [cals, setCals] = useState<Calendar[] | null>(null);
  useEffect(() => { api<Calendar[]>("/calendars/mine").then(setCals); }, []);
  return (
    <Shell>
      <h1 className="text-3xl font-semibold mb-4">Calendars</h1>
      <div className="card p-4 flex items-center gap-4 responsive-stack">
        <div className="w-14 h-14 rounded-xl bg-neutral-800 shrink-0" />
        <div className="flex-1"><h2 className="text-sm font-semibold">Welcome to Orbit Calendar</h2>
          <p className="text-xs text-mute mt-1">Orbit Calendar lets you easily share and manage your events. Every event on Orbit is part of a calendar: create your first event.</p></div>
        <button className="btn mobile-full" onClick={() => nav("/calendars/new")}>Create Calendar</button>
      </div>
      <div className="flex justify-between items-center gap-3 mt-8 mb-3"><h2 className="font-semibold">My Calendar</h2>
        <Link to="/calendars/new" className="btn">+ Create</Link></div>
      {cals && !cals.length && <div className="card w-52 p-4 bg-fuchsia-900/30"><h3 className="text-sm font-semibold">No Calendars</h3><p className="text-xs text-mute mt-1">You are not an admin of any calendars.</p></div>}
      <div className="grid sm:grid-cols-3 gap-4">{cals?.map(c => (
        <Link key={c._id} to={`/calendars/${c._id}`} className="card p-4 hover:border-violet-500">
          <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ background: c.color }} /><b>{c.name}</b>
          <p className="text-xs text-mute mt-2">{c.description}</p></Link>))}</div>
    </Shell>
  );
}
