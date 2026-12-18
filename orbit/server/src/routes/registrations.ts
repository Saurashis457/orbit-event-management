import { Router } from 'express';
import mongoose from 'mongoose';
import { randomUUID } from 'crypto';
import { Calendar, Event, Registration } from '../models';
import { requireAuth } from '../auth';
const r = Router();
r.use(requireAuth);
r.get('/me', async (req,res) => res.json((await Registration.find({user:req.userId}).populate('event','title start location').sort('-createdAt').lean()).map(row=>row.status==='pending'?{...row,ticket:undefined}:row)));
r.post('/:id/register', async (req,res) => {
  const session = await mongoose.startSession();
  try {
    const result = await session.withTransaction(async () => {
      // Serialize seat allocation and cancellation on the event document.
      const event = await Event.findOneAndUpdate({_id:req.params.id,isPublic:true,start:{$gt:new Date()}},{$inc:{registrationVersion:1}},{session,new:true});
      if (!event) return {code:404,error:'Upcoming public event not found.'};
      if (event.price !== 0) return {code:400,error:'Paid registration is not available yet.'};
      if (await Registration.exists({event:event._id,user:req.userId}).session(session)) return {code:409,error:'You are already registered.'};
      const count = await Registration.countDocuments({event:event._id}).session(session);
      if (event.capacity != null && count >= event.capacity) return {code:409,error:'Event is full.'};
      const [registration] = await Registration.create([{event:event._id,user:req.userId,ticket:randomUUID(),status:event.requiresApproval?'pending':'confirmed'}],{session});
      return {code:201,registration};
    });
    return res.status(result.code).json(result.error?{error:result.error}:result.registration?.status==='pending'?{...result.registration.toObject(),ticket:undefined}:result.registration);
  } finally { await session.endSession(); }
});
r.delete('/:id/register', async (req,res) => {
  const session = await mongoose.startSession();
  try {
    const removed = await session.withTransaction(async () => {
      const event = await Event.findOneAndUpdate({_id:req.params.id,start:{$gt:new Date()}},{$inc:{registrationVersion:1}},{session});
      if (!event) return null;
      return Registration.findOneAndDelete({event:event._id,user:req.userId,checkedInAt:{$exists:false}},{session});
    });
    return removed?res.json({ok:true}):res.status(409).json({error:'Registration cannot be cancelled.'});
  } finally { await session.endSession(); }
});
async function owned(id:string,user?:string) {
  const event = await Event.findById(id);
  return event && await Calendar.exists({_id:event.calendar,owner:user}) ? event : null;
}
r.get('/:id/attendees', async (req,res) => {
  const event=await owned(req.params.id,req.userId);
  if(!event) return res.status(404).json({error:'Event not found.'});
  return res.json({capacity:event.capacity,attendees:await Registration.find({event:event._id}).select('-ticket').populate('user','name email')});
});
r.post('/:id/approve/:registration', async (req,res) => {
  const event=await owned(req.params.id,req.userId);
  if(!event) return res.status(404).json({error:'Event not found.'});
  const row=await Registration.findOneAndUpdate({_id:req.params.registration,event:event._id,status:'pending'},{$set:{status:'confirmed'}},{new:true});
  return row?res.json({ok:true}):res.status(404).json({error:'Pending registration not found.'});
});
r.post('/:id/check-in', async (req,res) => {
  const event=await owned(req.params.id,req.userId);
  if(!event) return res.status(404).json({error:'Event not found.'});
  if(typeof req.body?.ticket !== 'string') return res.status(400).json({error:'Enter a ticket code.'});
  const row=await Registration.findOneAndUpdate({event:event._id,ticket:req.body.ticket.trim(),status:'confirmed',checkedInAt:{$exists:false}},{$set:{checkedInAt:new Date()}},{new:true});
  return row?res.json({ok:true}):res.status(409).json({error:'Invalid, pending or already used ticket.'});
});
export default r;
