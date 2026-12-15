import {request} from './api';
export const bookingsService={create:data=>request('/booking',{method:'POST',body:data,auth:true}),get:id=>request(`/booking/${id}`,{auth:true}),adminList:()=>request('/admin/booking',{auth:true}),adminGet:id=>request(`/admin/booking/${id}`,{auth:true}),status:(id,status)=>request(`/admin/booking/${id}/status`,{method:'PATCH',body:{status},auth:true})};
