import NewsletterSubscription from "../components/NewsletterSubscription";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, OrbitEvent, Registration } from "../api";
import { useAuth } from "../auth";
import { Shell } from "../components/Shell";

export default function DiscoverEvent() {
  const { id } = useParams();
  const {user,loading} = useAuth();
  const [registration,setRegistration] = useState<Registration|null>(null);
  const [busy,setBusy] = useState(false);
  const [ready,setReady] = useState(false);
  const [message,setMessage] = useState('');
  useEffect(()=>{ let active=true; setRegistration(null); setReady(false); setMessage(''); if(user) api<Registration[]>('/registrations/me').then(rows=>{if(active){setRegistration(rows.find(r=>r.event?._id===id)||null);setReady(true);}}).catch(e=>{if(active)setMessage(e.message);}); return ()=>{active=false;}; },[user,id]);
  async function register(){setBusy(true);setMessage('');try{await api(`/registrations/${id}/register`,{method:'POST'}); const rows=await api<Registration[]>('/registrations/me');setRegistration(rows.find(r=>r.event?._id===id)||null);}catch(e:any){setMessage(e.message);}finally{setBusy(false);}}
  const [event, setEvent] = useState<OrbitEvent | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setEvent(null); setError("");
    api<OrbitEvent>(`/discover/events/${id}`, { auth: false })
      .then(data => { if (active) setEvent(data); })
      .catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [id]);
  return <Shell bg="orange">
    <Link to="/discover" className="text-sm text-mute">← Back to Discover</Link>
    {error ? <p role="alert" className="mt-6 text-red-400">{error}</p> : !event ? <p className="mt-6">Loading event…</p> :
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] gap-6 mt-6 max-w-4xl">
        <img src={event.image || "/images/event-cover.jpg"} onError={e => { if (!e.currentTarget.src.endsWith("/images/event-cover.jpg")) e.currentTarget.src = "/images/event-cover.jpg"; }} alt="Event cover" className="w-full aspect-square object-cover rounded-2xl" />
        <div className="min-w-0 break-words">
          <p className="text-sm text-mute">{event.calendar?.name} · {event.calendar?.category}</p>
          <h1 className="text-3xl font-semibold my-3">{event.title}</h1>
          <div className="card p-4 space-y-3 text-sm">
            <p>Starts: {new Date(event.start).toLocaleString()}</p>
            {event.end && <p>Ends: {new Date(event.end).toLocaleString()}</p>}
            <p>Location: {event.location || "To be announced"}</p>
            <p>Ticket: {event.price ? `₹${event.price}` : "Free"}</p>
            <p>Capacity: {event.capacity ?? "Unlimited"}</p>
            {event.requiresApproval && <p>Approval required</p>}
          </div>
          <div className="card p-4 mt-4 space-y-2">
          {loading ? <p>Checking session…</p> : !user ? <Link className="btn inline-block" to="/login">Sign in to register</Link> : registration ? <><p>Registration: {registration.status}</p><Link to="/registrations" className="btn inline-block">My registrations</Link></> : event.price ? <p>Paid checkout is currently unavailable.</p> : <button className="btn" disabled={busy||!ready||new Date(event.start)<=new Date()} onClick={register}>{busy?'Registering…':'Register for event'}</button>}
          {message && <p role="alert" className="text-red-300">{message}</p>}
          </div>
          {event.calendar?._id && <NewsletterSubscription id={event.calendar._id} />}
          <h2 className="font-semibold mt-6 mb-2">About this event</h2>
          <p className="text-sm whitespace-pre-wrap">{event.description || "No description provided."}</p>
        </div>
      </div>}
  </Shell>;
}
