import {request} from './api';
export const tripsService={list:()=>request('/trips'),get:id=>request(`/trips/${id}`)};
