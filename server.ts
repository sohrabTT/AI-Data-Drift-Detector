import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'AI Data Drift Detector Engine',
      time: new Date().toISOString()
    });
  });

  // Server-side AI Report enhancement via Gemini if API key is provided
  app.post('/api/drift/ai-report', async (req, res) => {
    try {
      const { driftSummary, featureStats, baselineName, currentName } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.status(200).json({
          success: false,
          message: 'GEMINI_API_KEY not configured, using built-in deterministic statistical synthesis.',
          report: null
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const prompt = `شما یک دانشمند ارشد داده (Lead Data Scientist) و مهندس پایش سیستم‌های یادگیری ماشین (MLOps & Statistical Reliability Engineer) هستید.
وظیفه شما تدوین یک گزارش فنی، آکادمیک، دقیق و کاملاً ساختاریافته به زبان فارسی درباره نتایج آزمون‌های Data Drift بین دو مجموعه داده زیر است:

مجموعه داده مبنا (Training/Baseline): ${baselineName}
مجموعه داده عملیاتی (Production/Current): ${currentName}

خلاصه داده‌های آماری ورودی:
${JSON.stringify(driftSummary, null, 2)}

ویژگی‌های با بیشترین تغییر آماری (KS Statistic, PSI, Wasserstein, Chi-Square, JSD):
${JSON.stringify(featureStats, null, 2)}

قوانین الزامی نگارش:
۱. از لحن کاملاً جدی، ریاضیاتی، مهندسی و حرفه‌ای استفاده کنید.
۲. هیچ‌گونه سلام، خوش‌آمدگویی، ایموجی، اصطلاحات غیرعلمی، یا عبارات محاوره‌ای به کار نبرید.
۳. گزارش شامل بخش‌های زیر باشد:
   - خلاصه اجرایی و شاخص کلی پایداری توزیع داده‌ها (Population Stability Assessment)
   - تحلیل تفکیکی مهم‌ترین متغیرهای دچار رانش (Root-Cause Hypothesis & Distribution Shifts)
   - ارزیابی ریسک استنباط مدل یادگیری ماشین و ریسک‌های تجاری (ML Model Inference Risks)
   - دستورالعمل‌های عملیاتی و مهندسی رفع مشکل (Data Engineering & Retraining Recommendations)
۴. کاملاً به زبان فارسی تخصصی و روان باشد.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt
      });

      const reportText = response.text || '';

      return res.status(200).json({
        success: true,
        report: reportText,
        generatedBy: 'gemini-3.7-flash'
      });
    } catch (error: any) {
      console.error('Gemini API call failed:', error);
      return res.status(200).json({
        success: false,
        error: error.message || 'Unknown error',
        report: null
      });
    }
  });

  // Vite middleware in dev / static in prod
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Data Drift Detector Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
