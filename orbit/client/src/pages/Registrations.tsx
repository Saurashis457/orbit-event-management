import QRCode from 'qrcode';
import {useEffect,useState} from 'react';
import {api,Registration} from '../api';
import {Shell} from '../components/Shell';
function TicketQR({ticket}:{ticket:string}){const [url,setUrl]=useState(''),[error,setError]=useState(false);useEffect(()=>{let active=true;QRCode.toDataURL(ticket,{width:240,margin:4}).then(v=>{if(active)setUrl(v);}).catch(()=>{if(active)setError(true);});return()=>{active=false;};},[ticket]);return url?<div className="space-y-2"><img src={url} alt="Ticket QR code" className="w-48 max-w-full rounded"/><a className="underline block" href={url} download="orbit-ticket.png">Save QR ticket</a></div>:<p>{error?'QR unavailable; use the ticket code.':'Generating QR…'}</p>;}
export default function Registrations(){
 const [rows,setRows]=useState<Registration[]|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const load=()=>api<Registration[]>('/registrations/me').then(setRows).catch(e=>setError(e.message));
 useEffect(()=>{void load();},[]);
 async function cancel(id:string){if(!confirm('Cancel this registration?'))return;setBusy(true);setError('');try{await api(`/registrations/${id}/register`,{method:'DELETE'});await load();}catch(e:any){setError(e.message);}finally{setBusy(false);}}
 return <Shell><h1 className="text-3xl font-semibold">My registrations</h1>{error&&<p role="alert" className="text-red-300">{error}</p>}{!rows?<p>Loading…</p>:!rows.length?<p className="mt-4">No registrations yet.</p>:rows.map(r=><div key={r._id} className="card p-4 mt-4 space-y-2 break-words"><h2 className="font-semibold">{r.event?.title||'Unavailable event'}</h2><p>{r.event&&new Date(r.event.start).toLocaleString()} · {r.status}</p>{r.status==='confirmed'&&<><p className="text-mute">Digital ticket code</p><code className="block break-all">{r.ticket}</code><TicketQR ticket={r.ticket}/></>}{r.checkedInAt?<p>Checked in</p>:r.event&&new Date(r.event.start)>new Date()&&<button disabled={busy} className="btn" onClick={()=>cancel(r.event!._id)}>Cancel registration</button>}</div>)}</Shell>;
}
