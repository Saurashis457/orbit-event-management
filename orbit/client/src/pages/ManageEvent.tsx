import Insights from "../components/Insights";
import {useEffect,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {api,OrbitEvent} from '../api';
import {Shell,Err} from '../components/Shell';
const local=(v?:string)=>{if(!v)return '';const d=new Date(v);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);};
export default function ManageEvent(){
 const {id}=useParams(); const [event,setEvent]=useState<OrbitEvent|null>(null);const [err,setErr]=useState('');const [saved,setSaved]=useState(false);
 useEffect(()=>{api<OrbitEvent>(`/events/${id}`).then(setEvent).catch(e=>setErr(e.message));},[id]);
 return <Shell><h1 className="text-2xl font-semibold">Manage event</h1><Err msg={err}/>{event&&<><div className="flex gap-3 flex-wrap mt-4"><Link className="btn" to={`/events/${id}/attendees`}>Attendees & check-in</Link>{event.isPublic&&<Link className="btn" to={`/discover/events/${id}`}>Public event</Link>}</div><form className="card p-4 mt-5 max-w-xl" onSubmit={async e=>{e.preventDefault();setErr('');setSaved(false);try{setEvent(await api<OrbitEvent>(`/events/${id}`,{method:'PATCH',body:{title:event.title,image:event.image||'',location:event.location||'',description:event.description||'',start:event.start,end:event.end||'',isPublic:!!event.isPublic}}));setSaved(true);}catch(e){setErr((e as Error).message);}}}>
 {(['title','image','location','description'] as const).map(k=><label key={k} className="block capitalize">{k}<input className="field" required={k==='title'} value={event[k]||''} onChange={e=>{setSaved(false);setEvent({...event,[k]:e.target.value});}}/></label>)}
 {(['start','end'] as const).map(k=><label key={k} className="block capitalize">{k}<input className="field" type="datetime-local" required={k==='start'} value={local(event[k])} onChange={e=>{setSaved(false);setEvent({...event,[k]:e.target.value?new Date(e.target.value).toISOString():''});}}/></label>)}
 <label className="flex gap-2"><input type="checkbox" checked={!!event.isPublic} onChange={e=>{setSaved(false);setEvent({...event,isPublic:e.target.checked});}}/> Publish on Discover</label><p className="text-sm text-mute mt-3">Ticket price, capacity and approval terms are unchanged.</p>{saved&&<p className="mt-2">Event saved.</p>}<button className="btn mt-4">Save changes</button></form><Insights path={`/events/${id}`} /></>}</Shell>;
}
