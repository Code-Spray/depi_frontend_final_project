import { Router } from 'express';
import { Hotel } from '../models/Hotel.js';
import { Trip } from '../models/Trip.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { asyncHandler, HttpError, pageParams, pick, requireId } from '../utils/http.js';

const router=Router();router.use(requireAuth,requireAdmin);
const hotelFields=['name','city','country','address','stars','description','imageUrl'];
function hotelData(body,partial=false){
  const data=pick(body,hotelFields);const errors=[];
  if(!partial)for(const field of ['name','city','country'])if(!String(body[field]||'').trim())errors.push({field,message:'هذا الحقل مطلوب'});
  if(data.stars!==undefined&&data.stars!==''&&(Number(data.stars)<1||Number(data.stars)>5||!Number.isFinite(Number(data.stars))))errors.push({field:'stars',message:'عدد النجوم بين 1 و5'});
  if(data.imageUrl&&!/^https?:\/\//i.test(data.imageUrl))errors.push({field:'imageUrl',message:'رابط الصورة يجب أن يبدأ بـ http أو https'});
  if(errors.length)throw new HttpError(400,'تحقق من بيانات الفندق',errors);
  if(data.stars==='')data.stars=null;else if(data.stars!==undefined)data.stars=Number(data.stars);
  return data;
}
router.get('/',asyncHandler(async(req,res)=>{const {page,limit,skip}=pageParams(req.query);const filter={};if(req.query.q)filter.$or=['name','city','country'].map(field=>({[field]:new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i')}));const [hotels,total]=await Promise.all([Hotel.find(filter).sort({createdAt:-1}).skip(skip).limit(limit),Hotel.countDocuments(filter)]);res.json({hotels,pagination:{page,limit,total,pages:Math.ceil(total/limit)}})}));
router.post('/',asyncHandler(async(req,res)=>{const hotel=await Hotel.create(hotelData(req.body));res.status(201).json({hotel})}));
router.put('/:id',asyncHandler(async(req,res)=>{requireId(req.params.id,'الفندق');const hotel=await Hotel.findByIdAndUpdate(req.params.id,hotelData(req.body,true),{new:true,runValidators:true});if(!hotel)throw new HttpError(404,'الفندق غير موجود');res.json({hotel})}));
router.delete('/:id',asyncHandler(async(req,res)=>{requireId(req.params.id,'الفندق');const hotel=await Hotel.findByIdAndDelete(req.params.id);if(!hotel)throw new HttpError(404,'الفندق غير موجود');await Trip.updateMany({hotelId:hotel.id},{$set:{hotelId:null}});res.json({message:'تم حذف الفندق'})}));
export default router;
