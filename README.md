# سَفَر — منصة حجز الرحلات السياحية

واجهة أمامية عربية (RTL) لمنصة حجز رحلات سياحية، مبنية بـ **React 18** و**Vite** و**React Router** و**Bootstrap 5**، ومتصلة بـ REST API خارجي (Express + PostgreSQL).

## التشغيل السريع

1. تثبيت الاعتماديات:
   ```powershell
   npm install
   ```
2. ضبط عنوان الـ API في ملف `.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:3000
   ```
3. تشغيل بيئة التطوير:
   ```powershell
   npm run dev
   ```
4. بناء نسخة الإنتاج:
   ```powershell
   npm run build
   ```

## الصفحات الرئيسية

- **الزوار:** الرئيسية (`/`)، الرحلات (`/trips`)، تفاصيل الرحلة والتقييمات (`/trips/:id`)، المعرض (`/gallery`)، من نحن (`/about`)، تواصل معنا (`/contact`)، الأسئلة الشائعة (`/faq`).
- **العملاء (بعد تسجيل الدخول):** الحجز (`/booking/:tripId`)، تأكيد الحجز (`/booking-confirmation/:bookingId`)، الملف الشخصي وحجوزاتي (`/profile`).
- **لوحة الإدارة (`/admin`):** نظرة عامة، إدارة الرحلات، الفنادق، الحجوزات، والتقييمات.

## توثيق الـ API

راجع [APIREADME.md](./APIREADME.md) لتفاصيل الـ endpoints، المصادقة (JWT)، وشكل الاستجابات والأخطاء.
