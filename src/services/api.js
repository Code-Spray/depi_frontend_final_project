const base = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
export async function request(path, { method='GET', body, auth=false }={}) {
  if (!base) throw new Error('عنوان الـ API غير مضبوط. انسخ .env.example إلى .env وضع عنوان الـ Backend في VITE_API_BASE_URL ثم أعد تشغيل Vite.');
  const token = localStorage.getItem('safar_token');
  let response;
  try {
    response = await fetch(`${base}${path}`, { method, headers:{"ngrok-skip-browser-warning":"true", ...(body ? {'Content-Type':'application/json'} : {}), ...(auth && token ? {Authorization:`Bearer ${token}`} : {})}, ...(body ? {body:JSON.stringify(body)} : {}) });
  } catch {
    throw new Error(`تعذر الاتصال بالخادم على ${base}. شغّل npm run dev:all واترك الطرفية مفتوحة. أول تشغيل قد يحتاج تنزيل قاعدة البيانات المحلية.`);
  }
  const raw = await response.text();
  let payload={};
  if(raw){try{payload=JSON.parse(raw)}catch{payload={message:raw.slice(0,240)}}}
  if (!response.ok) { if(response.status===401){localStorage.removeItem('safar_token');localStorage.removeItem('safar_user');window.dispatchEvent(new Event('safar:session-expired'));} throw new Error(payload.message || payload.error || payload.errors?.[0]?.message || `تعذر إكمال الطلب (${response.status})`); }
  if (typeof payload?.message==='string' && /<!doctype html|<html/i.test(payload.message)) throw new Error(`عنوان الـ API غير صحيح؛ أعاد الخادم صفحة HTML بدلاً من JSON (${base}${path}).`);
  return payload;
}

