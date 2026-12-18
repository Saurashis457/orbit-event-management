import { Router } from 'express';
import { Calendar, Payment } from '../models';
import { requireAuth } from '../auth';
const r = Router();
r.use(requireAuth);
r.get('/calendars/:id', async (req,res)=>{
  if (!await Calendar.exists({_id:req.params.id,owner:req.userId})) return res.status(404).json({error:'Calendar not found.'});
  const rows = await Payment.find({calendar:req.params.id}).populate('event','title').select('event amount status createdAt').sort('-createdAt').lean();
  const total = (status:string) => rows.filter(x=>x.status===status).reduce((sum,x)=>sum+x.amount,0);
  res.json({configured:Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_WEBHOOK_SECRET),checkoutEnabled:false,currency:'INR',paid:total('paid'),pending:total('pending'),refunded:total('refunded'),rows});
});
export default r;
