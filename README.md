# منصة إدارة المحتوى الرياضي - دوري روشن السعودي

منصة شاملة لإدارة المحتوى الرياضي تتيح إدارة الأخبار، الفرق، اللاعبين، المباريات، والانتقالات بسهولة مع إحصائيات متقدمة ولوحة تحكم تفاعلية.

## الميزات الرئيسية

### 🔐 نظام مصادقة متقدم
- تسجيل دخول آمن باستخدام JWT tokens
- نظام صلاحيات (Admin/Editor)
- إدارة المستخدمين والمحررين

### 📰 إدارة المحتوى
- محرر نصوص متقدم للأخبار
- دعم الصور والفيديو
- إدارة الفئات والعلامات
- جدولة النشر

### ⚽ إدارة الفرق واللاعبين
- قاعدة بيانات شاملة للفرق
- معلومات تفصيلية للاعبين
- إحصائيات الأداء
- صور رسمية

### 🏆 إدارة المباريات
- جدولة المباريات
- النتائج المباشرة
- أحداث المباراة (أهداف، بطاقات، تبديلات)
- إحصائيات المباريات

### 💰 إدارة الانتقالات
- متابعة انتقالات اللاعبين
- التفاصيل المالية
- عقود اللاعبين
- تاريخ الانتقالات

### 📊 لوحة تحكم تفاعلية
- إحصائيات شاملة
- رسوم بيانية تفاعلية
- تقارير مفصلة
- تحليلات الأداء

## التقنيات المستخدمة

### Backend
- **Node.js** + **Express.js**
- **PostgreSQL** مع **Drizzle ORM**
- **JWT** للمصادقة
- **bcryptjs** لتشفير كلمات المرور

### Frontend
- **React** + **TypeScript**
- **Tailwind CSS** للتصميم
- **Shadcn/ui** للمكونات
- **Wouter** للتوجيه
- **React Query** لإدارة الحالة

## التثبيت والتشغيل

### المتطلبات
- Node.js 18+
- PostgreSQL database

### خطوات التثبيت

1. **استنساخ المشروع**
```bash
git clone <repository-url>
cd SaudiLeague
```

2. **تثبيت التبعيات**
```bash
npm install
```

3. **إعداد متغيرات البيئة**
إنشاء ملف `.env` في المجلد الجذر:
```env
DATABASE_URL="postgresql://username:password@host:port/database?sslmode=require"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
```

4. **إعداد قاعدة البيانات**
```bash
npm run db:push
```

5. **إنشاء مستخدم admin**
```bash
npm run create-admin
```

6. **تشغيل المشروع**
```bash
npm run dev
```

### بيانات تسجيل الدخول الافتراضية
- **البريد الإلكتروني**: admin@saudileague.com
- **كلمة المرور**: admin123456
- **الصلاحية**: Admin

## هيكل المشروع

```
SaudiLeague/
├── client/                 # الواجهة الأمامية
│   ├── src/
│   │   ├── components/     # مكونات React
│   │   ├── pages/         # صفحات التطبيق
│   │   ├── hooks/         # React Hooks
│   │   └── lib/           # مكتبات مساعدة
├── server/                 # الخادم الخلفي
│   ├── auth.ts            # نظام المصادقة
│   ├── storage.ts         # إدارة قاعدة البيانات
│   ├── routes.ts          # مسارات API
│   └── createAdmin.ts     # إنشاء مستخدم admin
├── shared/                 # الملفات المشتركة
│   └── schema.ts          # مخطط قاعدة البيانات
└── package.json
```

## API Endpoints

### المصادقة
- `POST /api/auth/login` - تسجيل الدخول
- `POST /api/auth/register` - إنشاء مستخدم جديد (Admin only)
- `GET /api/auth/user` - معلومات المستخدم الحالي
- `POST /api/auth/change-password` - تغيير كلمة المرور

### إدارة المحتوى
- `GET /api/articles` - قائمة الأخبار
- `POST /api/articles` - إنشاء خبر جديد
- `PUT /api/articles/:id` - تحديث خبر
- `DELETE /api/articles/:id` - حذف خبر

### إدارة الفرق
- `GET /api/teams` - قائمة الفرق
- `POST /api/teams` - إنشاء فريق جديد
- `PUT /api/teams/:id` - تحديث فريق
- `DELETE /api/teams/:id` - حذف فريق

### إدارة اللاعبين
- `GET /api/players` - قائمة اللاعبين
- `POST /api/players` - إنشاء لاعب جديد
- `PUT /api/players/:id` - تحديث لاعب
- `DELETE /api/players/:id` - حذف لاعب

### إدارة المباريات
- `GET /api/matches` - قائمة المباريات
- `POST /api/matches` - إنشاء مباراة جديدة
- `PUT /api/matches/:id` - تحديث مباراة
- `DELETE /api/matches/:id` - حذف مباراة

### إدارة الانتقالات
- `GET /api/transfers` - قائمة الانتقالات
- `POST /api/transfers` - إنشاء انتقال جديد
- `PUT /api/transfers/:id` - تحديث انتقال
- `DELETE /api/transfers/:id` - حذف انتقال

## الأمان

- **JWT Tokens** للمصادقة
- **bcryptjs** لتشفير كلمات المرور
- **CORS** محمي
- **Input Validation** باستخدام Zod
- **SQL Injection Protection** عبر Drizzle ORM

## المساهمة

1. Fork المشروع
2. إنشاء branch جديد (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push إلى Branch (`git push origin feature/amazing-feature`)
5. فتح Pull Request

## الترخيص

هذا المشروع مرخص تحت رخصة MIT.

## الدعم

للدعم الفني أو الاستفسارات، يرجى التواصل عبر:
- البريد الإلكتروني: support@saudileague.com
- GitHub Issues

---

**تم التطوير بـ ❤️ للدوري السعودي** 