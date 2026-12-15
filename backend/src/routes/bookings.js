import { Router } from 'express';
import { Booking } from '../models/Booking.js';
import { Trip } from '../models/Trip.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { asyncHandler, HttpError, pageParams, requireId } from '../utils/http.js';

const router=Router();
router.post('/',requireAuth,asyncHandler(async(req,res)=>{
  const tripId=String(req.body.tripId||'');requireId(tripId,'الرحلة');
  const trip=await Trip.findOne({_id:tripId,isVisible:true});
  if(!trip)throw new HttpError(404,'هذه الرحلة غير متاحة للحجز');
  const fullName=String(req.body.fullName||'').trim();const email=String(req.body.email||'').trim().toLowerCase();const phone=String(req.body.phone||'').trim();const travelDate=new Date(req.body.travelDate);
  const travelersCount=req.body.travelersCount===undefined||req.body.travelersCount===''?1:Number(req.body.travelersCount);
  const errors=[];
  if(fullName.length<2||fullName.length>100)errors.push({field:'fullName',message:'أدخل الاسم كاملاً'});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))errors.push({field:'email',message:'البريد الإلكتروني غير صالح'});
  if(phone.length<6||phone.length>40)errors.push({field:'phone',message:'أدخل رقم هاتف صالحاً'});
  if(!Number.isInteger(travelersCount)||travelersCount<1||travelersCount>50)errors.push({field:'travelersCount',message:'عدد المسافرين بين 1 و50'});
  if(!req.body.travelDate||Number.isNaN(travelDate.getTime()))errors.push({field:'travelDate',message:'اختر تاريخ سفر صالحاً'});
  else if(travelDate.getTime()<new Date(new Date().toDateString()).getTime())errors.push({field:'travelDate',message:'تاريخ السفر يجب ألا يكون في الماضي'});
  if(String(req.body.notes||'').length>2000)errors.push({field:'notes',message:'الملاحظات طويلة جداً'});
  if(errors.length)throw new HttpError(400,'تحقق من بيانات الحجز',errors);
  const booking=await Booking.create({tripId,userId:req.user.id,fullName,email,phone,travelersCount,travelDate,notes:String(req.body.notes||'').trim()});
  res.status(201).json({booking});
}));

router.get('/:id',requireAuth,asyncHandler(async(req,res)=>{
  requireId(req.params.id,'الحجز');
  const query=Booking.findById(req.params.id).populate('tripId','title destination price durationDays imageUrl');
  if(req.user.role!=='admin')query.where({userId:req.user.id});
  const booking=await query;
  if(!booking)throw new HttpError(404,'الحجز غير موجود');
  res.json({booking});
}));

export const adminBookingsRouter=Router();
adminBookingsRouter.use(requireAuth,requireAdmin);
adminBookingsRouter.get('/',asyncHandler(async(req,res)=>{
  const {page,limit,skip}=pageParams(req.query);const filter={};
  if(req.query.status){if(!['New','Contacted','Confirmed','Cancelled'].includes(req.query.status))throw new HttpError(400,'حالة الحجز غير صالحة');filter.status=req.query.status}
  if(req.query.q){const q=String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');filter.$or=[{fullName:new RegExp(q,'i')},{email:new RegExp(q,'i')},{phone:new RegExp(q,'i')}]}
  const [bookings,total]=await Promise.all([Booking.find(filter).populate('tripId','title destination').populate('userId','fullName email').sort({createdAt:-1}).skip(skip).limit(limit),Booking.countDocuments(filter)]);
  res.json({bookings,pagination:{page,limit,total,pages:Math.ceil(total/limit)}});
}));
adminBookingsRouter.get('/:id',asyncHandler(async(req,res)=>{requireId(req.params.id,'الحجز');const booking=await Booking.findById(req.params.id).populate('tripId','title destination price durationDays imageUrl').populate('userId','fullName email');if(!booking)throw new HttpError(404,'الحجز غير موجود');res.json({booking})}));
adminBookingsRouter.patch('/:id/status',asyncHandler(async(req,res)=>{requireId(req.params.id,'الحجز');const {status}=req.body;if(!['New','Contacted','Confirmed','Cancelled'].includes(status))throw new HttpError(400,'حالة الحجز يجب أن تكون New أو Contacted أو Confirmed أو Cancelled');const booking=await Booking.findByIdAndUpdate(req.params.id,{status},{new:true,runValidators:true}).populate('tripId','title destination');if(!booking)throw new HttpError(404,'الحجز غير موجود');res.json({booking})}));
export default router;
