import { Schema, model, Types } from "mongoose";

export const User = model("User", new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true }));

export const Calendar = model("Calendar", new Schema({
  name: { type: String, required: true },
  description: String,
  cover: String,
  color: { type: String, default: "#a855f7" },
  location: String,
  slug: { type: String, unique: true, sparse: true },
  category: String,
  owner: { type: Types.ObjectId, ref: "User", required: true },
}, { timestamps: true }));

export const Event = model("Event", new Schema({
  calendar: { type: Types.ObjectId, ref: "Calendar", required: true },
  title: { type: String, required: true },
  isPublic: { type: Boolean, default: false, index: true },
  image: String,
  start: { type: Date, required: true },
  end: Date,
  timezone: { type: String, default: "Asia/Kolkata" },
  location: String,
  description: String,
  price: { type: Number, default: 0 }, // 0 = free
  requiresApproval: { type: Boolean, default: false },
  capacity: Number,
  registrationVersion: { type: Number, default: 0 },
}, { timestamps: true }));

// A person following / belonging to a calendar
export const Member = model("Member", new Schema({
  calendar: { type: Types.ObjectId, ref: "Calendar", required: true },
  user: { type: Types.ObjectId, ref: "User", required: true },
  tier: String,
}, { timestamps: true }).index({ calendar: 1, user: 1 }, { unique: true }));

export const Registration = model('Registration', new Schema({
  event: { type: Types.ObjectId, ref: 'Event', required: true },
  user: { type: Types.ObjectId, ref: 'User', required: true },
  ticket: { type: String, required: true, unique: true },
  status: { type: String, enum: ['pending','confirmed'], required: true },
  checkedInAt: Date,
}, { timestamps: true }).index({event:1,user:1},{unique:true}));

// Amounts are stored in integer paise. Only verified gateway operations may write payment records.
export const Payment = model('Payment', new Schema({
  calendar:{type:Types.ObjectId,ref:'Calendar',required:true,index:true},
  event:{type:Types.ObjectId,ref:'Event',required:true},
  user:{type:Types.ObjectId,ref:'User',required:true},
  amount:{type:Number,required:true,min:1,validate:Number.isSafeInteger},
  status:{type:String,enum:['pending','paid','failed','refunded'],required:true},
  gatewayOrderId:{type:String,unique:true,sparse:true},
  gatewayPaymentId:{type:String,unique:true,sparse:true},
},{timestamps:true}));
