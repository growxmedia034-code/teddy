import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';

export interface ConsultationRecord {
  id: string;
  referenceCode: string;
  manageTokenHash: string;
  fullName: string;
  email: string;
  phone: string;
  goals: string[];
  goalDetails: string;
  trainingPreference: string;
  experienceLevel: string;
  preferredDate: string;
  preferredTime: string;
  timezone: string;
  additionalInfo: string;
  privacyConsent: boolean;
  smsConsent: boolean;
  source: string;
  status: 'confirmed' | 'rescheduled' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  integrations: {
    databaseSaved: boolean;
    coachNotified: boolean;
    clientEmailSent: boolean;
    crmSynced: boolean;
    smsReminderQueued: boolean;
  };
}

interface StoreFile {
  consultations: ConsultationRecord[];
}

const DATA_DIR = process.env.VERCEL
  ? path.resolve('/tmp', 'ttb-data')
  : path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'consultations.json');
const KV_KEY = 'ttb:consultations:v1';

function getKvConfig(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token && url.startsWith('https://')) {
    return { url: url.replace(/\/+$/, ''), token };
  }
  return null;
}

function readLocalStore(): StoreFile {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const empty: StoreFile = { consultations: [] };
    fs.writeFileSync(STORE_PATH, JSON.stringify(empty, null, 2), 'utf8');
    return empty;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoreFile;
    if (!Array.isArray(parsed.consultations)) {
      return { consultations: [] };
    }
    return parsed;
  } catch {
    return { consultations: [] };
  }
}

function writeLocalStore(store: StoreFile): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

async function readStore(): Promise<StoreFile> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const resp = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
      });
      if (resp.ok) {
        const data = (await resp.json()) as { result?: string | null };
        if (typeof data.result === 'string' && data.result.length > 0) {
          const parsed = JSON.parse(data.result) as StoreFile;
          if (Array.isArray(parsed.consultations)) {
            return parsed;
          }
        }
        return { consultations: [] };
      }
    } catch {
      // Fallback to local/tmp store if KV request fails
    }
  }
  return readLocalStore();
}

async function writeStore(store: StoreFile): Promise<void> {
  const kv = getKvConfig();
  if (kv) {
    try {
      await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${kv.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(JSON.stringify(store)),
      });
      return;
    } catch {
      // Fallback to local/tmp store if KV write fails
    }
  }
  writeLocalStore(store);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function verifyToken(provided: string, expectedHash: string): boolean {
  const providedHash = hashToken(provided);
  const a = Buffer.from(providedHash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const maxDate = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);
  return parsed >= today && parsed <= maxDate;
}

const VALID_TIMES = [
  '07:00 AM',
  '08:30 AM',
  '10:00 AM',
  '12:00 PM',
  '02:00 PM',
  '04:00 PM',
  '05:30 PM',
] as const;

const VALID_GOALS = new Set([
  'Fat loss',
  'Strength development',
  'General fitness',
  'Better fitness consistency',
  'Other',
]);

const VALID_PREFERENCES = new Set([
  'Personal training',
  'Group training',
  'Couples training',
  'Online coaching',
]);

const VALID_EXPERIENCE = new Set(['Beginner', 'Intermediate', 'Experienced']);

const rateLimiter = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimiter.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimiter.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 20) {
    return false;
  }
  entry.count += 1;
  return true;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function parseTimeTo24Hour(timeLabel: string): { hours: number; minutes: number } {
  const match = /^(\d{2}):(\d{2})\s(AM|PM)$/.exec(timeLabel);
  if (!match) return { hours: 10, minutes: 0 };
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3];
  if (meridiem === 'PM' && hours !== 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return { hours, minutes };
}

function formatIcsLocalDateTime(dateStr: string, timeLabel: string, addMinutes = 0): string {
  const { hours, minutes } = parseTimeTo24Hour(timeLabel);
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, hours, minutes + addMinutes, 0));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00`;
}

function buildIcsInvite(record: ConsultationRecord): string {
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const start = formatIcsLocalDateTime(record.preferredDate, record.preferredTime, 0);
  const end = formatIcsLocalDateTime(record.preferredDate, record.preferredTime, 30);
  const summary = escapeIcsText("Free Fitness Consultation — Teddy's Total Body");
  const description = escapeIcsText(
    `Reference: ${record.referenceCode}\nProgram Interest: ${record.trainingPreference}\nGoals: ${record.goals.join(', ')}\nCoach: Teddy Anderson\nStudio: 2089 E 14th St Ste. B, San Leandro, CA 94577\nPhone: (510) 390-7395`
  );
  const location = escapeIcsText(
    record.trainingPreference === 'Online coaching'
      ? 'Online Video / Phone Consultation'
      : "Teddy's Total Body — 2089 E 14th St Ste. B, San Leandro, CA 94577"
  );

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    "PRODID:-//Teddy's Total Body//Consultation Booking//EN",
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${record.id}@teddystotalbody.com`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

async function dispatchExternalIntegrations(record: ConsultationRecord): Promise<{
  coachNotified: boolean;
  clientEmailSent: boolean;
  crmSynced: boolean;
  smsReminderQueued: boolean;
}> {
  const result = {
    coachNotified: false,
    clientEmailSent: false,
    crmSynced: false,
    smsReminderQueued: false,
  };

  const resendApiKey = process.env.RESEND_API_KEY;
  const coachEmail = process.env.COACH_NOTIFICATION_EMAIL;
  const emailFrom = process.env.EMAIL_FROM || "Teddy's Total Body <onboarding@resend.dev>";

  if (resendApiKey && coachEmail) {
    try {
      const coachResp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: emailFrom,
          to: [coachEmail],
          subject: `New Free Consultation Lead: ${record.fullName} (${record.trainingPreference})`,
          text: [
            `New consultation request submitted on Teddy's Total Body landing page.`,
            `Reference: ${record.referenceCode}`,
            `Name: ${record.fullName}`,
            `Email: ${record.email}`,
            `Phone: ${record.phone}`,
            `Goals: ${record.goals.join(', ')}${record.goalDetails ? ` (${record.goalDetails})` : ''}`,
            `Training Preference: ${record.trainingPreference}`,
            `Experience: ${record.experienceLevel}`,
            `Preferred Slot: ${record.preferredDate} at ${record.preferredTime} (${record.timezone})`,
            `Additional Notes: ${record.additionalInfo || 'None'}`,
            `SMS Reminders Consented: ${record.smsConsent ? 'Yes' : 'No'}`,
          ].join('\n'),
        }),
      });
      result.coachNotified = coachResp.ok;

      const clientResp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: emailFrom,
          to: [record.email],
          subject: `Your Free Consultation Request — Teddy's Total Body (${record.referenceCode})`,
          text: [
            `Hi ${record.fullName},`,
            '',
            `Thank you for reaching out to Teddy's Total Body. Your free consultation request has been received.`,
            '',
            `Booking Reference: ${record.referenceCode}`,
            `Date & Time: ${record.preferredDate} at ${record.preferredTime} (${record.timezone})`,
            `Focus: ${record.trainingPreference}`,
            '',
            `Studio Location: 2089 E 14th St Ste. B, San Leandro, CA 94577`,
            `Questions before your intro? Call or text (510) 390-7395.`,
            '',
            `— Teddy Anderson & the Teddy's Total Body Team`,
          ].join('\n'),
        }),
      });
      result.clientEmailSent = clientResp.ok;
    } catch {
      // Non-fatal
    }
  }

  const crmWebhookUrl = process.env.CRM_WEBHOOK_URL;
  if (crmWebhookUrl && crmWebhookUrl.startsWith('https://')) {
    try {
      const payload = JSON.stringify({
        event: `consultation.${record.status}`,
        referenceCode: record.referenceCode,
        lead: {
          fullName: record.fullName,
          email: record.email,
          phone: record.phone,
          goals: record.goals,
          goalDetails: record.goalDetails,
          trainingPreference: record.trainingPreference,
          experienceLevel: record.experienceLevel,
          preferredDate: record.preferredDate,
          preferredTime: record.preferredTime,
          timezone: record.timezone,
          smsConsent: record.smsConsent,
          source: record.source,
          createdAt: record.createdAt,
        },
      });
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (process.env.CRM_WEBHOOK_SECRET) {
        headers['X-Webhook-Signature'] = crypto
          .createHmac('sha256', process.env.CRM_WEBHOOK_SECRET)
          .update(payload)
          .digest('hex');
      }
      const webhookResp = await fetch(crmWebhookUrl, {
        method: 'POST',
        headers,
        body: payload,
      });
      result.crmSynced = webhookResp.ok;
    } catch {
      // Non-fatal
    }
  }

  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_FROM_NUMBER;
  if (record.smsConsent && twilioSid && twilioToken && twilioFrom) {
    try {
      const digits = record.phone.replace(/\D/g, '');
      const e164 = digits.length === 10 ? `+1${digits}` : `+${digits}`;
      const body = new URLSearchParams({
        To: e164,
        From: twilioFrom,
        Body: `Teddy's Total Body: Confirmed! Your free consultation (${record.referenceCode}) is requested for ${record.preferredDate} at ${record.preferredTime}. Studio: 2089 E 14th St Ste. B, San Leandro. Questions? (510) 390-7395`,
      });
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const smsResp = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        }
      );
      result.smsReminderQueued = smsResp.ok;
    } catch {
      // Non-fatal
    }
  }

  return result;
}

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'teddys-total-body-api' });
  });

  app.get('/api/integrations/status', (_req, res) => {
    res.json({
      databaseReady: true,
      kvConfigured: Boolean(getKvConfig()),
      emailConfigured: Boolean(process.env.RESEND_API_KEY && process.env.COACH_NOTIFICATION_EMAIL),
      crmConfigured: Boolean(process.env.CRM_WEBHOOK_URL),
      smsConfigured: Boolean(
        process.env.TWILIO_ACCOUNT_SID &&
          process.env.TWILIO_AUTH_TOKEN &&
          process.env.TWILIO_FROM_NUMBER
      ),
      externalBookingUrl: process.env.CALENDLY_BOOKING_URL || null,
      googleReviewsLive: Boolean(process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID),
    });
  });

  app.get('/api/google-reviews', async (_req, res) => {
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    const placeId = process.env.GOOGLE_PLACE_ID;
    if (!apiKey || !placeId) {
      res.json({ live: false, reviews: [] });
      return;
    }
    try {
      const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(
        placeId
      )}?fields=rating,userRatingCount,reviews`;
      const resp = await fetch(url, {
        headers: {
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'rating,userRatingCount,reviews',
        },
      });
      if (!resp.ok) {
        res.json({ live: false, reviews: [] });
        return;
      }
      const data = (await resp.json()) as {
        rating?: number;
        userRatingCount?: number;
        reviews?: Array<{
          authorAttribution?: { displayName?: string };
          rating?: number;
          relativePublishTimeDescription?: string;
          text?: { text?: string };
        }>;
      };
      const reviews = (data.reviews || [])
        .filter((r) => r.text?.text)
        .slice(0, 6)
        .map((r, idx) => ({
          id: `google-live-${idx}`,
          author: r.authorAttribution?.displayName || 'Google Reviewer',
          rating: typeof r.rating === 'number' ? r.rating : 5,
          relativeTime: r.relativePublishTimeDescription || 'Google Review',
          text: r.text?.text || '',
        }));
      res.json({
        live: reviews.length > 0,
        rating: data.rating ?? 5.0,
        userRatingCount: data.userRatingCount ?? null,
        reviews,
      });
    } catch {
      res.json({ live: false, reviews: [] });
    }
  });

  app.get('/api/consultations/booked-slots', async (req, res) => {
    const dateParam = typeof req.query.date === 'string' ? req.query.date.trim() : '';
    if (!isValidDateString(dateParam)) {
      res.status(400).json({ error: 'Invalid date format. Expected YYYY-MM-DD within next 90 days.' });
      return;
    }
    const store = await readStore();
    const bookedTimes = store.consultations
      .filter((c) => c.preferredDate === dateParam && c.status !== 'cancelled')
      .map((c) => c.preferredTime);
    res.json({ date: dateParam, bookedTimes });
  });

  app.post('/api/consultations', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a few minutes before trying again.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(400).json({ error: 'Spam check failed.' });
      return;
    }

    const fullName = cleanText(body.fullName, 100);
    const email = cleanText(body.email, 160).toLowerCase();
    const phone = cleanText(body.phone, 32);
    const goalsRaw = Array.isArray(body.goals) ? body.goals : [];
    const goals = goalsRaw
      .filter((g): g is string => typeof g === 'string' && VALID_GOALS.has(g))
      .slice(0, 5);
    const goalDetails = cleanText(body.goalDetails, 240);
    const trainingPreference = cleanText(body.trainingPreference, 60);
    const experienceLevel = cleanText(body.experienceLevel, 40);
    const preferredDate = cleanText(body.preferredDate, 20);
    const preferredTime = cleanText(body.preferredTime, 20);
    const timezone = cleanText(body.timezone, 80) || 'America/Los_Angeles';
    const additionalInfo = cleanText(body.additionalInfo, 600);
    const privacyConsent = body.privacyConsent === true;
    const smsConsent = body.smsConsent === true;
    const source = cleanText(body.source, 60) || 'landing_page';

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid 10-digit phone number.' });
      return;
    }
    if (goals.length === 0) {
      res.status(400).json({ error: 'Please select at least one fitness goal.' });
      return;
    }
    if (!VALID_PREFERENCES.has(trainingPreference)) {
      res.status(400).json({ error: 'Please choose a training preference.' });
      return;
    }
    if (!VALID_EXPERIENCE.has(experienceLevel)) {
      res.status(400).json({ error: 'Please select your training experience level.' });
      return;
    }
    if (!isValidDateString(preferredDate)) {
      res.status(400).json({ error: 'Please select a valid upcoming consultation date.' });
      return;
    }
    if (!VALID_TIMES.includes(preferredTime as (typeof VALID_TIMES)[number])) {
      res.status(400).json({ error: 'Please select a valid consultation time window.' });
      return;
    }
    if (!privacyConsent) {
      res.status(400).json({ error: 'Please accept the privacy policy to book your consultation.' });
      return;
    }

    const store = await readStore();
    const conflict = store.consultations.find(
      (c) =>
        c.preferredDate === preferredDate &&
        c.preferredTime === preferredTime &&
        c.status !== 'cancelled'
    );
    if (conflict) {
      res.status(409).json({
        error: 'That time slot was just reserved. Please select another available time.',
      });
      return;
    }

    const id = crypto.randomUUID();
    const manageToken = crypto.randomBytes(16).toString('hex');
    const referenceCode = `TTB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const nowIso = new Date().toISOString();

    const record: ConsultationRecord = {
      id,
      referenceCode,
      manageTokenHash: hashToken(manageToken),
      fullName,
      email,
      phone,
      goals,
      goalDetails,
      trainingPreference,
      experienceLevel,
      preferredDate,
      preferredTime,
      timezone,
      additionalInfo,
      privacyConsent,
      smsConsent,
      source,
      status: 'confirmed',
      createdAt: nowIso,
      updatedAt: nowIso,
      integrations: {
        databaseSaved: true,
        coachNotified: false,
        clientEmailSent: false,
        crmSynced: false,
        smsReminderQueued: false,
      },
    };

    const integrationResults = await dispatchExternalIntegrations(record);
    record.integrations = {
      databaseSaved: true,
      ...integrationResults,
    };

    store.consultations.push(record);
    await writeStore(store);

    res.status(201).json({
      booking: {
        id: record.id,
        referenceCode: record.referenceCode,
        manageToken,
        fullName: record.fullName,
        email: record.email,
        trainingPreference: record.trainingPreference,
        goals: record.goals,
        preferredDate: record.preferredDate,
        preferredTime: record.preferredTime,
        timezone: record.timezone,
        status: record.status,
        smsConsent: record.smsConsent,
        integrations: record.integrations,
        externalBookingUrl: process.env.CALENDLY_BOOKING_URL || null,
      },
    });
  });

  app.patch('/api/consultations/:id', async (req, res) => {
    const id = cleanText(req.params.id, 64);
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request body.' });
      return;
    }
    const token = cleanText(body.manageToken, 64);
    const preferredDate = cleanText(body.preferredDate, 20);
    const preferredTime = cleanText(body.preferredTime, 20);
    const timezone = cleanText(body.timezone, 80);

    if (!token || !isValidDateString(preferredDate)) {
      res.status(400).json({ error: 'Valid booking token and date are required.' });
      return;
    }
    if (!VALID_TIMES.includes(preferredTime as (typeof VALID_TIMES)[number])) {
      res.status(400).json({ error: 'Valid consultation time is required.' });
      return;
    }

    const store = await readStore();
    const record = store.consultations.find((c) => c.id === id);
    if (!record || !verifyToken(token, record.manageTokenHash)) {
      res.status(404).json({ error: 'Consultation booking not found or token invalid.' });
      return;
    }
    if (record.status === 'cancelled') {
      res.status(400).json({ error: 'Cancelled consultations cannot be rescheduled.' });
      return;
    }

    const conflict = store.consultations.find(
      (c) =>
        c.id !== id &&
        c.preferredDate === preferredDate &&
        c.preferredTime === preferredTime &&
        c.status !== 'cancelled'
    );
    if (conflict) {
      res.status(409).json({ error: 'That time slot is already booked. Please choose another.' });
      return;
    }

    record.preferredDate = preferredDate;
    record.preferredTime = preferredTime;
    if (timezone) record.timezone = timezone;
    record.status = 'rescheduled';
    record.updatedAt = new Date().toISOString();

    await dispatchExternalIntegrations(record);
    await writeStore(store);

    res.json({
      booking: {
        id: record.id,
        referenceCode: record.referenceCode,
        preferredDate: record.preferredDate,
        preferredTime: record.preferredTime,
        timezone: record.timezone,
        status: record.status,
      },
    });
  });

  app.delete('/api/consultations/:id', async (req, res) => {
    const id = cleanText(req.params.id, 64);
    const token = cleanText(req.query.token, 64);
    if (!token) {
      res.status(400).json({ error: 'Booking token is required.' });
      return;
    }

    const store = await readStore();
    const record = store.consultations.find((c) => c.id === id);
    if (!record || !verifyToken(token, record.manageTokenHash)) {
      res.status(404).json({ error: 'Consultation booking not found or token invalid.' });
      return;
    }

    record.status = 'cancelled';
    record.updatedAt = new Date().toISOString();
    await writeStore(store);

    res.json({
      id: record.id,
      referenceCode: record.referenceCode,
      status: record.status,
    });
  });

  app.get('/api/consultations/:id/calendar.ics', async (req, res) => {
    const id = cleanText(req.params.id, 64);
    const token = cleanText(req.query.token, 64);
    const store = await readStore();
    const record = store.consultations.find((c) => c.id === id);
    if (!record || !token || !verifyToken(token, record.manageTokenHash)) {
      res.status(404).send('Not found');
      return;
    }
    const ics = buildIcsInvite(record);
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="teddys-total-body-${record.referenceCode}.ics"`
    );
    res.send(ics);
  });

  return app;
}
