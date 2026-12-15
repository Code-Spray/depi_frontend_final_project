import 'dotenv/config';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { connectDB } from '../src/config/db.js';
import { Hotel } from '../src/models/Hotel.js';
import { Trip } from '../src/models/Trip.js';
import { Review } from '../src/models/Review.js';

const photo=id=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=85`;
const hotels=[
  {key:'luxor',name:'Sofitel Winter Palace Luxor',city:'الأقصر',country:'مصر',address:'الأقصر، مصر',stars:5,description:'فندق تاريخي على ضفاف النيل في الأقصر.',imageUrl:photo('photo-1566073771259-6a8506099945')},
  {key:'siwa',name:'Taziry Ecolodge',city:'سيوة',country:'مصر',address:'واحة سيوة، مصر',stars:4,description:'نُزل بيئي بطابع سيوي في واحة سيوة.',imageUrl:photo('photo-1445019980597-93fa8acb246c')},
  {key:'istanbul',name:'The Marmara Pera',city:'إسطنبول',country:'تركيا',address:'منطقة بيرا، إسطنبول',stars:4,description:'فندق في منطقة بيرا بالقرب من شارع الاستقلال.',imageUrl:photo('photo-1564501049412-61c2a3083791')},
  {key:'rome',name:'Hotel Artemide',city:'روما',country:'إيطاليا',address:'شارع ناشيونالي، روما',stars:4,description:'فندق في وسط روما بالقرب من معالم المدينة.',imageUrl:photo('photo-1542314831-068cd1dbfeeb')}
];

const trips=[
  {key:'luxor-aswan',title:'رحلة النيل: الأقصر وأسوان',destination:'الأقصر وأسوان، مصر',description:'خمسة أيام بين معابد الأقصر وضفاف النيل ومعالم أسوان، مع برنامج يومي واضح.',price:18500,durationDays:5,imageUrl:photo('photo-1568322445389-f64ac2515020'),hotelKey:'luxor',isVisible:true,isDemo:true,itinerary:[{day:1,title:'الوصول إلى الأقصر',description:'استقبال وتسجيل الدخول وجولة مسائية على كورنيش النيل.'},{day:2,title:'معابد الكرنك والأقصر',description:'زيارة مجمع الكرنك ومعبد الأقصر والتعرف على تاريخ المدينة.'},{day:3,title:'البر الغربي',description:'زيارة وادي الملوك ومعبد حتشبسوت وتمثالي ممنون.'},{day:4,title:'الانتقال إلى أسوان',description:'رحلة جنوباً على النيل مع توقفات في المعالم على الطريق.'},{day:5,title:'أسوان والعودة',description:'زيارة معالم أسوان ثم إنهاء الرحلة.'}]},
  {key:'siwa',title:'واحة سيوة والبحيرات المالحة',destination:'سيوة، مصر',description:'أربعة أيام لاكتشاف واحة سيوة وعمارتها القديمة وبحيراتها وسط الصحراء الغربية.',price:12750,durationDays:4,imageUrl:photo('photo-1500530855697-b586d89ba3ee'),hotelKey:'siwa',isVisible:true,isDemo:true,itinerary:[{day:1,title:'الوصول إلى الواحة',description:'استقبال وجولة تعريفية في البلدة القديمة.'},{day:2,title:'معالم سيوة',description:'زيارة جبل الموتى ومعبد الوحي ومناطق الواحة.'},{day:3,title:'البحيرات والواحات',description:'جولة في البحيرات المالحة والعيون الطبيعية.'},{day:4,title:'العودة',description:'وقت حر ثم الاستعداد للعودة.'}]},
  {key:'istanbul',title:'إسطنبول بين القارتين',destination:'إسطنبول، تركيا',description:'خمسة أيام بين آيا صوفيا والمنطقة التاريخية ومضيق البوسفور وأحياء المدينة.',price:27900,durationDays:5,imageUrl:photo('photo-1541432901042-2d8bd64b4a9b'),hotelKey:'istanbul',isVisible:true,isDemo:true,itinerary:[{day:1,title:'الوصول إلى إسطنبول',description:'استقبال وتسجيل الدخول وجولة خفيفة في المنطقة.'},{day:2,title:'المدينة القديمة',description:'زيارة السلطان أحمد وآيا صوفيا وميدان الهيبودروم.'},{day:3,title:'البوسفور',description:'جولة على المضيق واستكشاف الأحياء المطلة عليه.'},{day:4,title:'الأسواق والأحياء',description:'زيارة البازار الكبير والتجول في أحياء المدينة.'},{day:5,title:'المغادرة',description:'وقت حر ثم التوجه إلى المطار.'}]},
  {key:'rome',title:'روما: تاريخ وساحات إيطاليا',destination:'روما، إيطاليا',description:'ستة أيام لاستكشاف الكولوسيوم والمنتدى الروماني والفاتيكان وساحات وسط روما.',price:42500,durationDays:6,imageUrl:photo('photo-1516483638261-f4dbaf036963'),hotelKey:'rome',isVisible:true,isDemo:true,itinerary:[{day:1,title:'الوصول إلى روما',description:'استقبال وتسجيل الدخول والتعرف على الحي القريب.'},{day:2,title:'روما القديمة',description:'زيارة الكولوسيوم والمنتدى الروماني.'},{day:3,title:'الفاتيكان',description:'زيارة ساحة القديس بطرس ومتاحف الفاتيكان.'},{day:4,title:'ساحات المدينة',description:'جولة في نافورة تريفي وساحة نافونا والبانثيون.'},{day:5,title:'يوم مفتوح',description:'وقت حر لاستكشاف المدينة أو زيارة متحف.'},{day:6,title:'المغادرة',description:'تسجيل الخروج والعودة.'}]}
];

export async function seedDemoData(){
  if(await Trip.exists({isDemo:true})){console.log('Demo trips already exist; leaving existing database data unchanged.');return}
  try{
  const hotelIds={};
  for(const {key,...data} of hotels){
    const hotel=await Hotel.findOneAndUpdate({name:data.name,city:data.city},{$set:data},{new:true,upsert:true,setDefaultsOnInsert:true,runValidators:true});
    hotelIds[key]=hotel._id;
  }
  const tripDocs={};
  for(const {key,hotelKey,...data} of trips){
    const trip=await Trip.findOneAndUpdate({title:data.title},{$set:{...data,hotelId:hotelIds[hotelKey]}},{new:true,upsert:true,setDefaultsOnInsert:true,runValidators:true});
    tripDocs[key]=trip;
  }
  const demoReviews=[
    {tripId:tripDocs['luxor-aswan']._id,userId:null,fullName:'تقييم توضيحي',rating:5,comment:'مثال تجريبي لعرض شكل التقييمات. استبدله بتقييمات العملاء بعد التشغيل.',isVisible:true,isDemo:true},
    {tripId:tripDocs.istanbul._id,userId:null,fullName:'تقييم توضيحي',rating:4,comment:'هذا محتوى توضيحي فقط، وليس مراجعة من عميل حقيقي.',isVisible:true,isDemo:true}
  ];
  for(const review of demoReviews)await Review.findOneAndUpdate({tripId:review.tripId,isDemo:true},{$setOnInsert:review},{new:true,upsert:true,setDefaultsOnInsert:true});
  console.log(`Seeded ${hotels.length} hotels, ${trips.length} trips, and 2 clearly-labelled demo reviews.`);
}catch(error){
  throw new Error(`Demo seed failed: ${error.message}`,{cause:error});
}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{await connectDB();await seedDemoData()}catch(error){console.error(error.message);process.exitCode=1}finally{await mongoose.disconnect().catch(()=>{})}
}
