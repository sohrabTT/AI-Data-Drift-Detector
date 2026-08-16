import { DatasetPreset } from '../types/drift';

// Deterministic PRNG for reproducible synthetic datasets
function pseudoRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function generateNormal(rand: () => number, mean: number, std: number): number {
  const u1 = Math.max(1e-6, rand());
  const u2 = Math.max(1e-6, rand());
  const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return mean + z * std;
}

// Generate Preset 1: Banking & Credit Behavior
function createBankingPreset(): DatasetPreset {
  const randB = pseudoRandom(101);
  const randC = pseudoRandom(202);

  const regionsB = ['تهران', 'اصفهان', 'شیراز', 'مشهد', 'تبریز'];
  const accountTypesB = ['استاندارد', 'حقوقی', 'ویژه'];
  const loanPurposesB = ['خرید مسکن', 'تجهیزات', 'سرمایه در گردش', 'خودرو'];

  const regionsC = ['تهران', 'اصفهان', 'شیراز', 'مشهد', 'تبریز', 'کرج']; // New region
  const accountTypesC = ['استاندارد', 'حقوقی', 'ویژه'];
  const loanPurposesC = ['خرید مسکن', 'تجهیزات', 'سرمایه در گردش', 'خودرو', 'کارت اعتباری'];

  const baselineData: Record<string, any>[] = [];
  const currentData: Record<string, any>[] = [];

  // Generate 250 Baseline rows
  for (let i = 0; i < 250; i++) {
    const age = Math.round(generateNormal(randB, 38, 8));
    const income = Math.round(Math.max(15, generateNormal(randB, 52, 14))); // Million Tomans
    const credit_score = Math.round(Math.min(850, Math.max(450, generateNormal(randB, 690, 45))));
    const login_frequency = Math.round(Math.max(1, generateNormal(randB, 11, 4)));
    const loan_to_income = Number((Math.max(0.1, generateNormal(randB, 0.32, 0.08))).toFixed(2));
    const card_transactions = Math.round(Math.max(5, generateNormal(randB, 42, 12)));
    const debt_ratio = Number((Math.max(0.05, generateNormal(randB, 0.28, 0.06))).toFixed(2));
    const employment_years = Math.round(Math.max(1, generateNormal(randB, 9, 4)));

    const region = regionsB[Math.floor(randB() * regionsB.length)];
    const account_type = accountTypesB[Math.floor(randB() * (randB() > 0.6 ? 3 : 2))];
    const loan_purpose = loanPurposesB[Math.floor(randB() * loanPurposesB.length)];

    baselineData.push({
      customer_id: `USR-${1000 + i}`,
      age,
      income,
      credit_score,
      login_frequency,
      loan_to_income,
      card_transactions,
      debt_ratio,
      employment_years,
      region,
      account_type,
      loan_purpose
    });
  }

  // Generate 250 Current/Production rows (With real drift in income, login_frequency, debt_ratio, loan_to_income, region)
  for (let i = 0; i < 250; i++) {
    const age = Math.round(generateNormal(randC, 37.5, 8.2)); // Minimal drift
    // DRIFT 1: Income shifted downward significantly (e.g. macro shift)
    const income = Math.round(Math.max(12, generateNormal(randC, 36, 11)));
    // DRIFT 2: Credit score slightly degraded
    const credit_score = Math.round(Math.min(850, Math.max(420, generateNormal(randC, 635, 60))));
    // DRIFT 3: Login frequency spiked (new mobile app release)
    const login_frequency = Math.round(Math.max(4, generateNormal(randC, 29, 9)));
    // DRIFT 4: Loan to income increased
    const loan_to_income = Number((Math.max(0.15, generateNormal(randC, 0.49, 0.12))).toFixed(2));
    const card_transactions = Math.round(Math.max(5, generateNormal(randC, 41, 14))); // Low drift
    // DRIFT 5: Debt ratio elevated
    const debt_ratio = Number((Math.max(0.1, generateNormal(randC, 0.44, 0.09))).toFixed(2));
    const employment_years = Math.round(Math.max(1, generateNormal(randC, 8.4, 4.1)));

    // Categorical shifts: new categories and skewed probabilities
    const region = randC() > 0.15 ? regionsC[Math.floor(randC() * regionsC.length)] : 'کرج';
    const account_type = randC() > 0.4 ? 'استاندارد' : (randC() > 0.5 ? 'حقوقی' : 'ویژه');
    const loan_purpose = randC() > 0.3 ? 'کارت اعتباری' : loanPurposesC[Math.floor(randC() * 3)];

    currentData.push({
      customer_id: `USR-${3000 + i}`,
      age,
      income,
      credit_score,
      login_frequency,
      loan_to_income,
      card_transactions,
      debt_ratio,
      employment_years,
      region,
      account_type,
      loan_purpose
    });
  }

  return {
    id: 'preset-banking',
    title: 'بانکداری و امتیاز اعتباری مشتریان (Credit Risk & Behavior)',
    category: 'Fintech / Banking',
    description: 'شبیه‌سازی دگرگونی الگوی درآمد، تکرار لاگین اپلیکیشن و نسبت بدهی مشتریان در محیط عملیاتی',
    baselineName: 'baseline_training_q1.csv',
    currentName: 'production_serving_q3.csv',
    baselineData,
    currentData
  };
}

// Generate Preset 2: E-Commerce & User Sessions
function createEcommercePreset(): DatasetPreset {
  const randB = pseudoRandom(303);
  const randC = pseudoRandom(404);

  const trafficB = ['جستجوی ارگانیک', 'مستقیم', 'تبلیغات کلیکی', 'ایمیل مارکتینگ'];
  const trafficC = ['جستجوی ارگانیک', 'مستقیم', 'تبلیغات کلیکی', 'شبکه‌های اجتماعی', 'همکاری در فروش'];
  const deviceB = ['دسکتاپ', 'موبایل اندروید', 'موبایل iOS'];
  const paymentB = ['درگاه شتاب', 'کیف پول آنلاین', 'پرداخت در محل'];

  const baselineData: Record<string, any>[] = [];
  const currentData: Record<string, any>[] = [];

  for (let i = 0; i < 240; i++) {
    baselineData.push({
      session_id: `SES-B-${1000 + i}`,
      session_duration_sec: Math.round(Math.max(10, generateNormal(randB, 210, 65))),
      cart_value_thou: Math.round(Math.max(50, generateNormal(randB, 850, 220))),
      items_viewed: Math.round(Math.max(1, generateNormal(randB, 7, 3))),
      bounce_rate: Number((Math.max(0.05, generateNormal(randB, 0.22, 0.05))).toFixed(2)),
      discount_applied_pct: Math.round(Math.max(0, generateNormal(randB, 8, 4))),
      traffic_source: trafficB[Math.floor(randB() * trafficB.length)],
      device_category: randB() > 0.4 ? 'موبایل اندروید' : (randB() > 0.5 ? 'دسکتاپ' : 'موبایل iOS'),
      payment_method: paymentB[Math.floor(randB() * paymentB.length)]
    });
  }

  for (let i = 0; i < 240; i++) {
    currentData.push({
      session_id: `SES-C-${2000 + i}`,
      // Significant Drift in session_duration (dropped), cart_value (shifted lower), bounce_rate (surged)
      session_duration_sec: Math.round(Math.max(8, generateNormal(randC, 115, 45))),
      cart_value_thou: Math.round(Math.max(30, generateNormal(randC, 510, 180))),
      items_viewed: Math.round(Math.max(1, generateNormal(randC, 4, 2))),
      bounce_rate: Number((Math.max(0.1, generateNormal(randC, 0.51, 0.09))).toFixed(2)),
      discount_applied_pct: Math.round(Math.max(0, generateNormal(randC, 18, 7))),
      traffic_source: trafficC[Math.floor(randC() * trafficC.length)],
      device_category: randC() > 0.7 ? 'موبایل اندروید' : (randC() > 0.6 ? 'موبایل iOS' : 'دسکتاپ'),
      payment_method: randC() > 0.6 ? 'کیف پول آنلاین' : paymentB[Math.floor(randC() * paymentB.length)]
    });
  }

  return {
    id: 'preset-ecommerce',
    title: 'ترافیک و سبد خرید فروشگاه آنلاین (E-Commerce Analytics)',
    category: 'E-Commerce / Conversion',
    description: 'پایش کاهش میانگین ارزش سبد خرید، افت مدت زمان سشن و جهش نرخ خروج (Bounce Rate)',
    baselineName: 'ecommerce_train_2026_05.csv',
    currentName: 'ecommerce_prod_2026_08.csv',
    baselineData,
    currentData
  };
}

// Generate Preset 3: IoT Industrial Telemetry
function createIoTPreset(): DatasetPreset {
  const randB = pseudoRandom(505);
  const randC = pseudoRandom(606);

  const baselineData: Record<string, any>[] = [];
  const currentData: Record<string, any>[] = [];

  for (let i = 0; i < 220; i++) {
    baselineData.push({
      sensor_id: `IOT-${100 + i}`,
      temperature_c: Number((generateNormal(randB, 64.5, 3.2)).toFixed(2)),
      vibration_hz: Number((generateNormal(randB, 24.1, 2.5)).toFixed(2)),
      pressure_bar: Number((generateNormal(randB, 5.8, 0.4)).toFixed(2)),
      rpm: Math.round(generateNormal(randB, 1800, 75)),
      lubricant_index: Number((generateNormal(randB, 92.4, 4.1)).toFixed(2)),
      machine_state: randB() > 0.1 ? 'NORMAL' : 'STANDBY'
    });
  }

  for (let i = 0; i < 220; i++) {
    currentData.push({
      sensor_id: `IOT-${300 + i}`,
      // Drift in temperature (heating), vibration (bearing wear), pressure
      temperature_c: Number((generateNormal(randC, 78.9, 6.8)).toFixed(2)),
      vibration_hz: Number((generateNormal(randC, 38.6, 5.4)).toFixed(2)),
      pressure_bar: Number((generateNormal(randC, 6.7, 0.9)).toFixed(2)),
      rpm: Math.round(generateNormal(randC, 1780, 110)),
      lubricant_index: Number((generateNormal(randC, 68.2, 8.5)).toFixed(2)),
      machine_state: randC() > 0.4 ? 'WARNING' : (randC() > 0.3 ? 'NORMAL' : 'STANDBY')
    });
  }

  return {
    id: 'preset-iot',
    title: 'تله‌متری سنسورهای خط تولید (Industrial IoT)',
    category: 'Industrial / Predictive Maintenance',
    description: 'تشخیص افزایش ارتعاش یاتاقان‌ها و دمای عملکردی الکتروموتورها قبل از رخداد خرابی بحرانی',
    baselineName: 'sensor_baseline_calibrated.csv',
    currentName: 'sensor_live_telemetry.csv',
    baselineData,
    currentData
  };
}

export const PRESET_DATASETS: DatasetPreset[] = [
  createBankingPreset(),
  createEcommercePreset(),
  createIoTPreset()
];
