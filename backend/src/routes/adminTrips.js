import { Router } from 'express';
import { Trip } from '../models/Trip.js';
import { Booking } from '../models/Booking.js';
import { Hotel } from '../models/Hotel.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { asyncHandler, HttpError, pageParams, pick, requireId } from '../utils/http.js';

const router = Router();
router.use(requireAuth, requireAdmin);
const fields = ['title','destination','description','price','durationDays','imageUrl','hotelId','itinerary','isVisible','isDemo'];
function validateTrip(body) {
  const errors=[];
  for (const field of ['title','destination','description']) if (!String(body[field]||'').trim()) errors.push({field,message:'هذا الحقل مطلوب'});
  if (body.price===undefined || body.price==='' || !Number.isFinite(Number(body.price)) || Number(body.price)<0) errors.push({field:'price',message:'أدخل سعراً رقمياً غير سالب'});
  if (!Number.isInteger(Number(body.durationDays)) || Number(body.durationDays)<1 || Number(body.durationDays)>365) errors.push({field:'durationDays',message:'المدة يجب أن تكون عدداً صحيحاً موجباً'});
  if (body.imageUrl && !/^https?:\/\//i.test(body.imageUrl)) errors.push({field:'imageUrl',message:'رابط الصورة يجب أن يبدأ بـ http أو https'});
  if (body.isVisible!==undefined && typeof body.isVisible!=='boolean') errors.push({field:'isVisible',message:'قيمة الظهور غير صالحة'});
  if (body.isDemo!==undefined && typeof body.isDemo!=='boolean') errors.push({field:'isDemo',message:'قيمة المثال التوضيحي غير صالحة'});
  if (body.hotelId && !/^[a-f\d]{24}$/i.test(String(body.hotelId))) errors.push({field:'hotelId',message:'معرّف الفندق غير صالح'});
  if (body.itinerary!==undefined && !Array.isArray(body.itinerary)) errors.push({field:'itinerary',message:'برنامج الرحلة يجب أن يكون قائمة أيام'});
  if (Array.isArray(body.itinerary)) body.itinerary.forEach((day,i)=>{if(!Number.isInteger(Number(day.day))||Number(day.day)<1||!String(day.title||'').trim()||!String(day.description||'').trim())errors.push({field:`itinerary.${i}`,message:'كل يوم يحتاج رقماً وعنواناً ووصفاً'})});
  if(errors.length)throw new HttpError(400,'تحقق من بيانات الرحلة',errors);
  const data=pick(body,fields);
  if(data.price!==undefined)data.price=Number(data.price);
  if(data.durationDays!==undefined)data.durationDays=Number(data.durationDays);
  if(data.hotelId==='')data.hotelId=null;
  if(data.hotelId!==undefined&&data.hotelId!==null&&!data.hotelId)throw new HttpError(400,'الفندق المحدد غير موجود');
  return data;
}
async function ensureHotel(hotelId){if(hotelId&&!await Hotel.exists({_id:hotelId}))throw new HttpError(400,'الفندق المحدد غير موجود');}

router.get('/', asyncHandler(async (req,res)=>{
  const {page,limit,skip}=pageParams(req.query);const filter={};
  if(req.query.isVisible==='true')filter.isVisible=true;if(req.query.isVisible==='false')filter.isVisible=false;
  if(req.query.q)filter.$or=[{title:new RegExp(escapeRegex(req.query.q),'i')},{destination:new RegExp(escapeRegex(req.query.q),'i')}];
  const [trips,total]=await Promise.all([Trip.find(filter).populate('hotelId','name city country').sort({createdAt:-1}).skip(skip).limit(limit),Trip.countDocuments(filter)]);
  res.json({trips,pagination:{page,limit,total,pages:Math.ceil(total/limit)}});
}));
router.post('/',asyncHandler(async(req,res)=>{const data=validateTrip(req.body);await ensureHotel(data.hotelId);const trip=await Trip.create(data);res.status(201).json({trip})}));
router.put('/:id',asyncHandler(async(req,res)=>{requireId(req.params.id,'الرحلة');const data=validateTrip(req.body);await ensureHotel(data.hotelId);const trip=await Trip.findByIdAndUpdate(req.params.id,data,{new:true,runValidators:true}).populate('hotelId','name city country');if(!trip)throw new HttpError(404,'الرحلة غير موجودة');res.json({trip})}));
router.patch('/:id/visibility',asyncHandler(async(req,res)=>{requireId(req.params.id,'الرحلة');if(typeof req.body.isVisible!=='boolean')throw new HttpError(400,'أرسل isVisible بقيمة true أو false');const trip=await Trip.findByIdAndUpdate(req.params.id,{isVisible:req.body.isVisible},{new:true});if(!trip)throw new HttpError(404,'الرحلة غير موجودة');res.json({trip})}));
router.delete('/:id',asyncHandler(async(req,res)=>{requireId(req.params.id,'الرحلة');if(await Booking.exists({tripId:req.params.id}))throw new HttpError(409,'لا يمكن حذف رحلة لها حجوزات. أخفِ الرحلة بدلاً من ذلك.');const trip=await Trip.findByIdAndDelete(req.params.id);if(!trip)throw new HttpError(404,'الرحلة غير موجودة');res.json({message:'تم حذف الرحلة'})}));
function escapeRegex(value){return String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
export default router;
