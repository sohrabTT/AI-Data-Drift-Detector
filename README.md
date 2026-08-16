# 📊 AI Data Drift Detector (سامانه پایشگر تغییر توزیع داده‌ها)

<div align="center">

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6.svg?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18+-61DAFB.svg?logo=react&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC.svg?logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933.svg?logo=node.js&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Google%20GenAI-Gemini%203.7%20Flash-8E75B2.svg?logo=google&logoColor=white)

**یک پلتفرم کامل، پیشرفته و صنعتی برای پایش پیوسته (Continuous Monitoring)، ارزیابی پایداری آماری و تشخیص Data Drift در خطوط لوله یادگیری ماشین (MLOps)**

[امکانات کلیدی](#-امکانات-کلیدی) •
[موتور محاسبات آماری](#-موتور-محاسبات-آماری) •
[نصب و راه‌اندازی](#-نصب-و-راه‌اندازی) •
[ساختار پروژه](#-ساختار-پروژه) •
[راهنمای گیت](#-راهنمای-پوش-به-گیت‌هاب)

</div>

---

## 📖 معرفی سامانه

در چرخه‌های عملیاتی هوش مصنوعی و یادگیری ماشین (Production ML)، تغییرات رفتاری در دنیای واقعی و تغییر توزیع ویژگی‌های ورودی (Covariate Shift / Data Drift) بزرگ‌ترین عامل افت دقت، بی‌اعتباری پیش‌بینی‌ها و شکست مدل‌ها محسوب می‌شوند.

**AI Data Drift Detector** سامانه‌ای مهندسی، سریع و مجهز به آزمون‌های ناپارامتریک، شاخص‌های پایداری جمعیت و یکپارچه‌سازی با هوش مصنوعی مولد (Gemini 3.7) برای تحلیل خودکار، تشخیص مغایرت‌های آماری بین داده‌های **مبنا (Baseline/Training)** و داده‌های **عملیاتی (Production/Serving)** و صدور گزارش‌های فنی جامع است.

---

## ✨ امکانات کلیدی

- **داشبورد عملیاتی متمرکز (Data Ops Console):**
  - شاخص کلی شدت رانش داده‌ها (`OVERALL DRIFT LEVEL`) با ۴ وضعیت بحرانی، هشدار، خفیف و پایدار.
  - سنجش سلامت جامع داده‌ها (`Data Health Score`)، نرخ تغییر مقادیر تهی ($\Delta\text{Null Rate}$) و ردیابی مقادیر پرت (Outliers).
  - تایم‌لاین ۳۰ روزه رانش تجمعی داده‌ها (`30-Day Cumulative Drift Timeline`).

- **پایپ‌لاین پنج‌مرحله‌ای ارزیابی (Workflow Stepper):**
  - **گام ۱:** انتخاب دیتاست‌های نمونه استاندارد یا بارگذاری مستقیم فایل‌های CSV با موتور قدرتمند PapaParse.
  - **گام ۲:** انطباق خودکار ساختار ستون‌ها (`Schema Comparison`) و شناسایی ستون‌های مفقود یا جدید.
  - **گام ۳:** کالیبراسیون و تنظیم دقیق آستانه‌های آماری (PSI، KS $\alpha$، JSD و...).
  - **گام ۴:** اجرای بلادرنگ محاسبات آماری با پیشرفت تصویری و پردازش در کلاینت.
  - **گام ۵:** صدور کارنامه و خلاصه استنتاج آماری.

- **بازرس عمیق توزیع ویژگی‌ها (Deep Feature Inspector):**
  - **نمودار هیستوگرام مقایسه‌ای:** مقایسه سهم فراوانی نسبی ویژگی‌ها با ستون‌های توپر (Solid) و راه‌راه (Striped Patterns).
  - **منحنی تجربی ECDF:** رسم توابع توزیع تجمعی و محاسبه فاصله ماکزیمم عمودی ($D$).
  - **جدول کوانتایل‌ها:** محاسبه و نمایش $Q_1$, $\text{Median}$, $Q_3$, $\text{IQR}$, دامنه، میانگین، انحراف معیار و چولگی ($\text{Skewness}$).
  - **تحلیل متغیرهای دسته‌ای (Categorical):** محاسبه جابجایی سهم دسته‌ها ($\Delta\text{Share}$) و شناسایی دسته‌های نامشاهده‌شده (`NEW`).

- **ماتریس رتبه‌بندی رانش (Drift Ranking Matrix):**
  - جدول سورت و فیلتر شونده ویژگی‌ها بر اساس نمره رانش و امتیاز پایداری (PSI) جهت اولویت‌بندی بازآموزی.

- **دفترچه هشدارهای سیستمی (Alert Ledger):**
  - ثبت هوشمند نقض آستانه‌های بحرانی همراه با دستور اقدام‌های عملیاتی مشخص برای مهندسین داده و MLOps.

- **گزارش تخصصی با هوش مصنوعی (AI & Executive Report):**
  - سنتز گزارش‌های فنی آکادمیک به زبان فارسی رسمی با اتصال به مدل‌های سرور `Gemini 3.7 Flash`.
  - خروجی ساختاریافته JSON و قابلیت چاپ مستقیم / خروجی PDF استاندارد.

- **دیتاست‌های نمونه تعبیه‌شده (Built-in Datasets):**
  - 🏦 سامانه ریسک اعتباری و تسهیلات بانکی (Financial Credit Risk)
  - 🛒 رفتار کاربران و نرخ تبدیل تجارت الکترونیک (E-Commerce Behavior)
  - ⚙️ پایش سنسورهای اینترنت اشیاء صنعتی (Industrial IoT Sensors)

---

## 📐 موتور محاسبات آماری (Statistical Reliability Engine)

این سامانه از متدهای ریاضیاتی و استاندارد صنعت داده بهره می‌برد:

| آزمون آماری / شاخص | نوع متغیر | فرمول / منطق ریاضیاتی | آستانه تصمیم‌گیری |
| :--- | :--- | :--- | :--- |
| **شاخص پایداری جمعیت (PSI)** | عددی و دسته‌ای | $\text{PSI} = \sum (P_i - Q_i) \times \ln\left(\frac{P_i}{Q_i}\right)$ | $<0.10$: پایدار<br>$0.10-0.25$: هشدار<br>$>0.25$: بحرانی |
| **کولموگروف-اسمیرنوف (KS-Test)** | عددی پیوسته | $D = \sup_x \|F_1(x) - F_2(x)\|$ | $p\text{-value} < 0.05$ |
| **فاصله واسرشتاین (Wasserstein)** | عددی | $W_1(P, Q) = \int \|F_P(x) - F_Q(x)\| dx$ | Earth Mover's Distance |
| **کای‌اسکوئر ($\chi^2$)** | دسته‌ای | $\chi^2 = \sum \frac{(O_i - E_i)^2}{E_i}$ | $p\text{-value} < 0.05$ |
| **واگرایی ینسن-شانون (JSD)** | دسته‌ای | $\text{JSD}(P \parallel Q) = \frac{1}{2} D_{KL}(P \parallel M) + \frac{1}{2} D_{KL}(Q \parallel M)$ | $>0.10$: رانش دسته‌ای |

---

## 🛠️ نصب و راه‌اندازی محلی

### پیش‌نیازها
- **Node.js**: نسخه 18 یا بالاتر
- **npm** یا **pnpm** یا **yarn**

### ۱. کلون کردن مخزن
```bash
git clone https://github.com/sohrabTT/AI-Data-Drift-Detector.git
cd AI-Data-Drift-Detector
```

### ۲. نصب وابستگی‌ها
```bash
npm install
```

### ۳. تنظیم متغیرهای محیطی (اختیاری برای تحلیل هوش مصنوعی)
یک فایل `.env` در ریشه پروژه ایجاد کنید:
```env
PORT=3000
GEMINI_API_KEY=your_gemini_api_key_here
```

### ۴. اجرای برنامه در محیط توسعه
```bash
npm run dev
```
اکنون برنامه روی آدرس `http://localhost:3000` در دسترس خواهد بود.

### ۵. بیلد نسخه پروداکشن
```bash
npm run build
npm start
```

---

## 📂 ساختار پروژه

```text
├── src/
│   ├── components/            # کامپوننت‌های رابط کاربری
│   │   ├── Sidebar.tsx        # منوی کناری مانیتورینگ
│   │   ├── Header.tsx         # هدر و سوییچ سریع دیتاست
│   │   ├── DashboardView.tsx  # نمای کلی داشبورد
│   │   ├── AnalysisStepperView.tsx # فرآیند ۵ مرحله‌ای
│   │   ├── DatasetsView.tsx   # مشخصات و مقایسه Schema
│   │   ├── FeatureAnalysisView.tsx # بررسی عمیق توزیع ویژگی‌ها
│   │   ├── DriftRankingView.tsx # رتبه‌بندی و سورت Drift
│   │   ├── AlertsView.tsx     # لاگ و مدیریت هشدارها
│   │   ├── ReportView.tsx     # تولید گزارش فنی و AI
│   │   └── SettingsView.tsx   # کالیبراسیون آستانه‌های آماری
│   ├── data/
│   │   └── presets.ts         # مجموعه‌داده‌های آماده با سناریوهای واقعی
│   ├── types/
│   │   └── drift.ts           # تایپ‌ها و اینترفیس‌های کامل سیستم
│   ├── utils/
│   │   ├── statistics.ts      # محاسبات ریاضیاتی (KS, PSI, Wasserstein, JSD)
│   │   └── analysisEngine.ts  # پایپ‌لاین اجرای تحلیل Drift و تولید هشدارها
│   ├── App.tsx                # کامپوننت اصلی و مدیریت وضعیت
│   ├── main.tsx               # نقطه ورودی کلاینت
│   └── index.css              # استایل‌های Tailwind و فونت‌ها
├── server.ts                  # سرور Express + پراکسی ایمن Gemini API
├── vite.config.ts             # تنظیمات Vite
└── package.json
```

---

## 🚀 راهنمای پوش به گیت‌هاب

برای ارسال کدهای پروژه به مخزن [AI-Data-Drift-Detector](https://github.com/sohrabTT/AI-Data-Drift-Detector.git)، مراحل زیر را در ترمینال سیستم خود اجرا کنید:

### گام ۱: مقداردهی اولیه گیت (در صورت نیاز)
اگر در پوشه پروژه گیت راه‌اندازی نشده:
```bash
git init
```

### گام ۲: اضافه کردن فایل‌ها
```bash
git add .
```

### گام ۳: ثبت کامیت (Commit)
```bash
git commit -m "feat: complete AI Data Drift Detector with statistical engine and UI"
```

### گام ۴: تغییر شاخه پیش‌فرض به `main`
```bash
git branch -M main
```

### گام ۵: اتصال به مخزن گیت‌هاب شما
```bash
git remote add origin https://github.com/sohrabTT/AI-Data-Drift-Detector.git
```
*(اگر قبلاً `origin` ست شده بود، برای اطمینان دستور `git remote set-url origin https://github.com/sohrabTT/AI-Data-Drift-Detector.git` را بزنید)*

### گام ۶: ارسال کدها (Push)
```bash
git push -u origin main
```
*(اگر مخزن دارای فایل‌های پیش‌فرض مثل License یا Readme اولیه بود، در صورت بروز تضاد می‌توانید با `git push -u origin main --force` مخزن را به‌روزرسانی نمایید)*

---

<div align="center">
طراحی و پیاده‌سازی شده با رعایت اصول مهندسی قابلیت‌اطمینان سیستم‌های هوش مصنوعی (Statistical Reliability & MLOps)
</div>
