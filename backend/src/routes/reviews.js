import { Router } from 'express';
import { Review } from '../models/Review.js';
import { Trip } from '../models/Trip.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { asyncHandler, HttpError, pageParams, requireId } from '../utils/http.js';

const router=Router();
router.get('/:tripId',asyncHandler(async(req,res)=>{
  requireId(req.params.tripId,'الرحلة');
  if(!await Trip.exists({_id:req.params.tripId,isVisible:true}))throw new HttpError(404,'الرحلة غير موجودة أو غير متاحة');
  const {page,limit,skip}=pageParams(req.query);const filter={tripId:req.params.tripId,isVisible:true};
  const [reviews,total]=await Promise.all([Review.find(filter).populate('userId','fullName').sort({createdAt:-1}).skip(skip).limit(limit),Review.countDocuments(filter)]);
  res.json({reviews,pagination:{page,limit,total,pages:Math.ceil(total/limit)}});
}));
router.post('/',requireAuth,asyncHandler(async(req,res)=>{
  const tripId=String(req.body.tripId||'');requireId(tripId,'الرحلة');
  if(!await Trip.exists({_id:tripId,isVisible:true}))throw new HttpError(404,'الرحلة غير موجودة أو غير متاحة للتقييم');
  const rating=Number(req.body.rating);const comment=String(req.body.comment||'').trim();
  const errors=[];if(!Number.isInteger(rating)||rating<1||rating>5)errors.push({field:'rating',message:'التقييم من 1 إلى 5'});if(!comment||comment.length>2000)errors.push({field:'comment',message:'اكتب تعليقاً لا يتجاوز 2000 حرف'});
  if(errors.length)throw new HttpError(400,'تحقق من التقييم',errors);
  const review=await Review.create({tripId,userId:req.user.id,fullName:req.user.fullName,rating,comment});
  res.status(201).json({review});
}));

export const adminReviewsRouter=Router();
adminReviewsRouter.use(requireAuth,requireAdmin);
adminReviewsRouter.get('/',asyncHandler(async(req,res)=>{
  const {page,limit,skip}=pageParams(req.query);const filter={};
  if(req.query.isVisible==='true')filter.isVisible=true;if(req.query.isVisible==='false')filter.isVisible=false;
  const [reviews,total]=await Promise.all([Review.find(filter).populate('userId','fullName email').populate('tripId','title destination').sort({createdAt:-1}).skip(skip).limit(limit),Review.countDocuments(filter)]);
  res.json({reviews,pagination:{page,limit,total,pages:Math.ceil(total/limit)}});
}));
adminReviewsRouter.patch('/:id/visibility',asyncHandler(async(req,res)=>{requireId(req.params.id,'التقييم');if(typeof req.body.isVisible!=='boolean')throw new HttpError(400,'أرسل isVisible بقيمة true أو false');const review=await Review.findByIdAndUpdate(req.params.id,{isVisible:req.body.isVisible},{new:true});if(!review)throw new HttpError(404,'التقييم غير موجود');res.json({review})}));
adminReviewsRouter.delete('/:id',asyncHandler(async(req,res)=>{requireId(req.params.id,'التقييم');const review=await Review.findByIdAndDelete(req.params.id);if(!review)throw new HttpError(404,'التقييم غير موجود');res.json({message:'تم حذف التقييم'})}));
export default router;
