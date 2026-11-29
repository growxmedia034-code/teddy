import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  BRAND_INFO,
  COMMON_TIMEZONES,
  CONSULTATION_TIME_SLOTS,
} from '../data/landingData.ts';
import type {
  BookingConfirmation,
  IntegrationStatus,
  TrainingPreference,
} from '../types.ts';
import { trackEvent } from '../utils/analytics.ts';

interface ConsultationFormProps {
  preselectedPreference?: TrainingPreference | null;
  preselectedProgramLabel?: string | null;
  integrationStatus: IntegrationStatus | null;
}

const GOAL_OPTIONS = [
  'Fat loss',
  'Strength development',
  'General fitness',
  'Better fitness consistency',
  'Other',
] as const;

const PREFERENCE_OPTIONS: {
  value: TrainingPreference;
  subtitle: string;
}[] = [
  {
    value: 'Personal training',
    subtitle: 'Private 1-on-1 coaching tailored to your pace and goals.',
  },
  {
    value: 'Group training',
    subtitle: 'Supportive small-group sessions & specialized classes.',
  },
  {
    value: 'Couples training',
    subtitle: 'Train together with a partner with individual adjustments.',
  },
  {
    value: 'Online coaching',
    subtitle: 'Remote structured workouts, check-ins, and nutrition guidance.',
  },
];

const EXPERIENCE_OPTIONS = [
  {
    value: 'Beginner',
    subtitle: 'New to structured workouts or returning after time away.',
  },
  {
    value: 'Intermediate',
    subtitle: 'Active occasionally or familiar with basic exercises.',
  },
  {
    value: 'Experienced',
    subtitle: 'Train regularly and ready for structured progression.',
  },
] as const;

const STEP_LABELS = [
  'Personal Info',
  'Fitness Goals',
  'Training Style',
  'Experience',
  'Date & Time',
] as const;

function getTomorrowIso(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + 1);
  return dt.toISOString().split('T')[0];
}

function getMaxDateIso(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + 85);
  return dt.toISOString().split('T')[0];
}

function buildGoogleCalendarUrl(booking: BookingConfirmation): string {
  const match = /^(\d{2}):(\d{2})\s(AM|PM)$/.exec(booking.preferredTime);
  let hours = match ? Number(match[1]) : 10;
  const minutes = match ? Number(match[2]) : 0;
  if (match && match[3] === 'PM' && hours !== 12) hours += 12;
  if (match && match[3] === 'AM' && hours === 12) hours = 0;

  const [y, m, d] = booking.preferredDate.split('-').map(Number);
  const start = new Date(Date.UTC(y, m - 1, d, hours, minutes, 0));
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const fmt = (date: Date) =>
    date.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, '');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: "Free Fitness Consultation — Teddy's Total Body",
    dates: `${fmt(start)}/${fmt(end)}`,
    ctz: booking.timezone,
    details: `Reference: ${booking.referenceCode}\nFocus: ${booking.trainingPreference}\nGoals: ${booking.goals.join(', ')}\nStudio: ${BRAND_INFO.address}\nPhone: ${BRAND_INFO.phoneDisplay}`,
    location:
      booking.trainingPreference === 'Online coaching'
        ? 'Online Consultation'
        : BRAND_INFO.address,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function ConsultationForm({
  preselectedPreference,
  preselectedProgramLabel,
  integrationStatus,
}: ConsultationFormProps) {
  const detectedTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';
    } catch {
      return 'America/Los_Angeles';
    }
  }, []);

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  const [goals, setGoals] = useState<string[]>([]);
  const [goalDetails, setGoalDetails] = useState('');
  const [trainingPreference, setTrainingPreference] = useState<TrainingPreference>(
    preselectedPreference || 'Personal training'
  );
  const [experienceLevel, setExperienceLevel] = useState<string>('');

  const [preferredDate, setPreferredDate] = useState(getTomorrowIso);
  const [preferredTime, setPreferredTime] = useState<string>('10:00 AM');
  const [timezone, setTimezone] = useState<string>(detectedTimezone);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [smsConsent, setSmsConsent] = useState(false);

  const [bookedTimesForDate, setBookedTimesForDate] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [stepError, setStepError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  // Reschedule / Cancel controls state
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState(getTomorrowIso);
  const [rescheduleTime, setRescheduleTime] = useState('10:00 AM');
  const [rescheduleBookedTimes, setRescheduleBookedTimes] = useState<string[]>([]);
  const [managingBooking, setManagingBooking] = useState(false);
  const [manageMessage, setManageMessage] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedPreference) {
      setTrainingPreference(preselectedPreference);
    }
  }, [preselectedPreference]);

  useEffect(() => {
    let active = true;
    async function loadBookedSlots() {
      if (!preferredDate) return;
      setLoadingSlots(true);
      try {
        const res = await fetch(
          `/api/consultations/booked-slots?date=${encodeURIComponent(preferredDate)}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as { bookedTimes?: string[] };
        if (active && Array.isArray(data.bookedTimes)) {
          setBookedTimesForDate(data.bookedTimes);
        }
      } catch {
        // Non-fatal
      } finally {
        if (active) setLoadingSlots(false);
      }
    }
    loadBookedSlots();
    return () => {
      active = false;
    };
  }, [preferredDate]);

  useEffect(() => {
    if (!rescheduleOpen || !rescheduleDate) return;
    let active = true;
    fetch(`/api/consultations/booked-slots?date=${encodeURIComponent(rescheduleDate)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { bookedTimes?: string[] } | null) => {
        if (active && data && Array.isArray(data.bookedTimes)) {
          setRescheduleBookedTimes(data.bookedTimes);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [rescheduleOpen, rescheduleDate]);

  const timezoneOptions = useMemo(() => {
    const exists = COMMON_TIMEZONES.some((tz) => tz.value === detectedTimezone);
    if (exists) return COMMON_TIMEZONES;
    return [
      { value: detectedTimezone, label: `${detectedTimezone} (Detected)` },
      ...COMMON_TIMEZONES,
    ];
  }, [detectedTimezone]);

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
    setStepError(null);
  };

  const validateCurrentStep = (): boolean => {
    setStepError(null);
    if (step === 1) {
      if (fullName.trim().length < 2) {
        setStepError('Please enter your full name.');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
        setStepError('Please enter a valid email address.');
        return false;
      }
      if (phone.replace(/\D/g, '').length < 10) {
        setStepError('Please enter a valid 10-digit phone number.');
        return false;
      }
    }
    if (step === 2 && goals.length === 0) {
      setStepError('Please select at least one primary fitness goal.');
      return false;
    }
    if (step === 3 && !trainingPreference) {
      setStepError('Please select a training preference.');
      return false;
    }
    if (step === 4 && !experienceLevel) {
      setStepError('Please select your current experience level.');
      return false;
    }
    if (step === 5) {
      if (!preferredDate) {
        setStepError('Please choose a preferred consultation date.');
        return false;
      }
      if (!preferredTime || bookedTimesForDate.includes(preferredTime)) {
        setStepError('Please select an available consultation time slot.');
        return false;
      }
      if (!privacyConsent) {
        setStepError('Please confirm the privacy consent checkbox to submit.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    trackEvent('consultation_step_complete', { step });
    setStep((s) => Math.min(5, s + 1));
  };

  const handleBack = () => {
    setStepError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    setSubmitting(true);
    setStepError(null);
    try {
      const response = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          website: websiteHoneypot,
          goals,
          goalDetails: goalDetails.trim(),
          trainingPreference,
          experienceLevel,
          preferredDate,
          preferredTime,
          timezone,
          additionalInfo: additionalInfo.trim(),
          privacyConsent,
          smsConsent,
          source: preselectedProgramLabel
            ? `program:${preselectedProgramLabel}`
            : 'landing_page',
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        booking?: BookingConfirmation;
      };

      if (!response.ok || !data.booking) {
        setStepError(data.error || 'Could not complete your booking. Please try again.');
        return;
      }

      setConfirmation(data.booking);
      setRescheduleDate(data.booking.preferredDate);
      setRescheduleTime(data.booking.preferredTime);
      trackEvent('consultation_booked', {
        preference: data.booking.trainingPreference,
        experience: experienceLevel,
      });
    } catch {
      setStepError('Network error while submitting your consultation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReschedule = async () => {
    if (!confirmation) return;
    if (rescheduleBookedTimes.includes(rescheduleTime)) {
      setManageMessage('That time slot is already booked. Please choose another.');
      return;
    }
    setManagingBooking(true);
    setManageMessage(null);
    try {
      const res = await fetch(`/api/consultations/${encodeURIComponent(confirmation.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          manageToken: confirmation.manageToken,
          preferredDate: rescheduleDate,
          preferredTime: rescheduleTime,
          timezone,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        booking?: {
          preferredDate: string;
          preferredTime: string;
          timezone: string;
          status: 'rescheduled';
        };
      };
      if (!res.ok || !data.booking) {
        setManageMessage(data.error || 'Unable to reschedule right now.');
        return;
      }
      setConfirmation((prev) =>
        prev
          ? {
              ...prev,
              preferredDate: data.booking!.preferredDate,
              preferredTime: data.booking!.preferredTime,
              timezone: data.booking!.timezone,
              status: data.booking!.status,
            }
          : prev
      );
      setRescheduleOpen(false);
      setManageMessage('Your consultation time has been updated.');
    } catch {
      setManageMessage('Connection error while updating your appointment.');
    } finally {
      setManagingBooking(false);
    }
  };

  const handleCancel = async () => {
    if (!confirmation) return;
    setManagingBooking(true);
    setManageMessage(null);
    try {
      const res = await fetch(
        `/api/consultations/${encodeURIComponent(confirmation.id)}?token=${encodeURIComponent(
          confirmation.manageToken
        )}`,
        { method: 'DELETE' }
      );
      if (!res.ok) {
        setManageMessage('Unable to cancel automatically. Please call (510) 390-7395.');
        return;
      }
      setConfirmation((prev) => (prev ? { ...prev, status: 'cancelled' } : prev));
      setRescheduleOpen(false);
      setManageMessage('Your consultation request has been cancelled.');
    } catch {
      setManageMessage('Connection error while cancelling.');
    } finally {
      setManagingBooking(false);
    }
  };

  const handleBookAnother = () => {
    setConfirmation(null);
    setStep(1);
    setGoals([]);
    setGoalDetails('');
    setAdditionalInfo('');
    setPrivacyConsent(false);
    setSmsConsent(false);
    setManageMessage(null);
    setStepError(null);
  };

  return (
    <section
      id="consultation"
      className="py-20 sm:py-28 bg-gradient-to-b from-white via-[#EAF4FF]/45 to-[#FAFAF5]"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-sm font-semibold text-[#4285E8] tracking-wide mb-3">
            Free Intro Consultation
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#202B3C] headline-balance">
            Ready to Start Your Fitness Journey?
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#202B3C]/75 leading-relaxed">
            Take the first step. Tell us about your goals, and let&apos;s explore the right
            coaching approach for you. No contracts or credit card required.
          </p>
          {preselectedProgramLabel && !confirmation && (
            <p className="mt-3 text-sm font-medium text-[#4285E8]">
              Selected interest: {preselectedProgramLabel}
            </p>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_18px_50px_rgb(32,43,60,0.07)] overflow-hidden">
          {confirmation ? (
            <div className="p-6 sm:p-10 lg:p-12">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      confirmation.status === 'cancelled'
                        ? 'bg-slate-100 text-[#202B3C]/70'
                        : 'bg-[#EAF4FF] text-[#4285E8]'
                    }`}
                  >
                    {confirmation.status === 'cancelled' ? (
                      <XCircle className="w-6 h-6" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#4285E8] uppercase tracking-wider">
                      {confirmation.status === 'cancelled'
                        ? 'Consultation Cancelled'
                        : confirmation.status === 'rescheduled'
                          ? 'Consultation Rescheduled'
                          : 'Consultation Booked'}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[#202B3C] mt-0.5">
                      {confirmation.status === 'cancelled'
                        ? `Request ${confirmation.referenceCode} Cancelled`
                        : `Thank You, ${confirmation.fullName}`}
                    </h3>
                    <p className="text-sm text-[#202B3C]/70 mt-1">
                      Reference{' '}
                      <span className="font-semibold text-[#202B3C] tabular-nums">
                        {confirmation.referenceCode}
                      </span>{' '}
                      · Sent for {confirmation.email}
                    </p>
                  </div>
                </div>

                {confirmation.status !== 'cancelled' && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={`/api/consultations/${encodeURIComponent(
                        confirmation.id
                      )}/calendar.ics?token=${encodeURIComponent(confirmation.manageToken)}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4285E8] hover:bg-[#3170D1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Download Calendar (.ics)</span>
                    </a>
                    <a
                      href={buildGoogleCalendarUrl(confirmation)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F4F6F8] hover:bg-[#EAF4FF] text-[#202B3C] text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      <Calendar className="w-4 h-4 text-[#4285E8]" aria-hidden="true" />
                      <span>Add to Google Calendar</span>
                    </a>
                  </div>
                )}
              </div>

              {manageMessage && (
                <div
                  role="status"
                  className="mt-5 px-4 py-3 rounded-xl bg-[#EAF4FF] text-[#202B3C] text-sm font-medium flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#4285E8] shrink-0" aria-hidden="true" />
                  <span>{manageMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-7">
                <div className="bg-[#FAFAF5] rounded-2xl border border-slate-200/80 p-5 space-y-3">
                  <h4 className="font-display font-bold text-base text-[#202B3C]">
                    Consultation Summary
                  </h4>
                  <dl className="space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#202B3C]/65">Preferred Date</dt>
                      <dd className="font-semibold text-[#202B3C] tabular-nums">
                        {confirmation.preferredDate}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#202B3C]/65">Time Window</dt>
                      <dd className="font-semibold text-[#202B3C] tabular-nums">
                        {confirmation.preferredTime}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#202B3C]/65">Time Zone</dt>
                      <dd className="font-semibold text-[#202B3C]">{confirmation.timezone}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#202B3C]/65">Program Focus</dt>
                      <dd className="font-semibold text-[#202B3C]">
                        {confirmation.trainingPreference}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#202B3C]/65">Goals</dt>
                      <dd className="font-semibold text-[#202B3C] text-right">
                        {confirmation.goals.join(', ')}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="bg-[#F4F6F8] rounded-2xl border border-slate-200/80 p-5 space-y-3">
                  <h4 className="font-display font-bold text-base text-[#202B3C]">
                    Lead &amp; Reminder Status
                  </h4>
                  <ul className="space-y-2.5 text-sm text-[#202B3C]/85">
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#4285E8] shrink-0" aria-hidden="true" />
                      <span>Lead &amp; consultation saved to studio booking record</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#4285E8] shrink-0" aria-hidden="true" />
                      <span>
                        {confirmation.integrations.coachNotified
                          ? 'Coach email notification sent to Teddy'
                          : 'Queued for studio follow-up (connect RESEND_API_KEY for instant email)'}
                      </span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#4285E8] shrink-0" aria-hidden="true" />
                      <span>
                        {confirmation.integrations.crmSynced
                          ? 'Synced to external CRM pipeline'
                          : 'CRM webhook ready (connect CRM_WEBHOOK_URL in .env)'}
                      </span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#4285E8] shrink-0" aria-hidden="true" />
                      <span>
                        {confirmation.smsConsent
                          ? confirmation.integrations.smsReminderQueued
                            ? 'SMS confirmation reminder sent'
                            : 'SMS consent recorded (connect Twilio env vars for automated texts)'
                          : 'Email / calendar reminders active'}
                      </span>
                    </li>
                  </ul>

                  {confirmation.externalBookingUrl && (
                    <a
                      href={confirmation.externalBookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#4285E8] hover:underline"
                    >
                      <span>Open External Calendar Scheduler</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              {confirmation.status !== 'cancelled' && (
                <div className="mt-7 pt-6 border-t border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setRescheduleOpen((o) => !o)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-[#F4F6F8] text-sm font-semibold text-[#202B3C] transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4 text-[#4285E8]" aria-hidden="true" />
                        <span>{rescheduleOpen ? 'Close Reschedule' : 'Reschedule Time'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={managingBooking}
                        onClick={handleCancel}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-sm font-semibold text-[#202B3C]/75 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <span>Cancel Request</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleBookAnother}
                      className="text-sm font-semibold text-[#4285E8] hover:underline cursor-pointer"
                    >
                      Submit another inquiry
                    </button>
                  </div>

                  {rescheduleOpen && (
                    <div className="mt-5 p-5 rounded-2xl bg-[#FAFAF5] border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                      <div>
                        <label
                          htmlFor="reschedule-date"
                          className="block text-xs font-semibold text-[#202B3C]/75 mb-1.5"
                        >
                          New Preferred Date
                        </label>
                        <input
                          id="reschedule-date"
                          type="date"
                          min={getTomorrowIso()}
                          max={getMaxDateIso()}
                          value={rescheduleDate}
                          onChange={(e) => setRescheduleDate(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#202B3C]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="reschedule-time"
                          className="block text-xs font-semibold text-[#202B3C]/75 mb-1.5"
                        >
                          New Time Window
                        </label>
                        <select
                          id="reschedule-time"
                          value={rescheduleTime}
                          onChange={(e) => setRescheduleTime(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#202B3C]"
                        >
                          {CONSULTATION_TIME_SLOTS.map((slot) => {
                            const taken = rescheduleBookedTimes.includes(slot);
                            return (
                              <option key={slot} value={slot} disabled={taken}>
                                {slot} {taken ? '(Booked)' : ''}
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <button
                        type="button"
                        disabled={managingBooking}
                        onClick={handleReschedule}
                        className="py-2.5 px-5 rounded-xl bg-[#4285E8] hover:bg-[#3170D1] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {managingBooking ? 'Updating...' : 'Confirm New Time'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {confirmation.status === 'cancelled' && (
                <div className="mt-6 pt-6 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={handleBookAnother}
                    className="px-5 py-3 rounded-xl bg-[#4285E8] hover:bg-[#3170D1] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Book a New Consultation
                  </button>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {/* Progress Header */}
              <div className="px-6 sm:px-10 pt-7 pb-6 bg-[#FAFAF5] border-b border-slate-200/80">
                <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#202B3C] mb-3">
                  <span className="tabular-nums">
                    Step {step} of 5 · {STEP_LABELS[step - 1]}
                  </span>
                  <span className="text-[#4285E8] tabular-nums">
                    {Math.round((step / 5) * 100)}% Complete
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {STEP_LABELS.map((label, idx) => {
                    const stepNum = idx + 1;
                    const done = stepNum < step;
                    const active = stepNum === step;
                    return (
                      <button
                        key={label}
                        type="button"
                        disabled={stepNum > step}
                        onClick={() => {
                          if (stepNum < step) {
                            setStepError(null);
                            setStep(stepNum);
                          }
                        }}
                        aria-label={`Step ${stepNum}: ${label}`}
                        className={`h-2 rounded-full transition-colors ${
                          done || active ? 'bg-[#4285E8]' : 'bg-slate-200'
                        } ${stepNum < step ? 'cursor-pointer' : 'cursor-default'}`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="p-6 sm:p-10">
                {/* Hidden anti-spam honeypot field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website-field">Website</label>
                  <input
                    id="website-field"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteHoneypot}
                    onChange={(e) => setWebsiteHoneypot(e.target.value)}
                  />
                </div>

                {/* STEP 1: PERSONAL INFORMATION */}
                {step === 1 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#202B3C]">
                        Personal Information
                      </h3>
                      <p className="text-sm text-[#202B3C]/70 mt-1">
                        Where should Teddy&apos;s team send your consultation confirmation?
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="consult-name"
                          className="block text-sm font-semibold text-[#202B3C] mb-1.5"
                        >
                          Full Name <span className="text-[#4285E8]">*</span>
                        </label>
                        <input
                          id="consult-name"
                          type="text"
                          required
                          autoComplete="name"
                          placeholder="Enter your full name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#F4F6F8]/60 focus:bg-white focus:border-[#4285E8] focus:outline-none text-base text-[#202B3C]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="consult-email"
                          className="block text-sm font-semibold text-[#202B3C] mb-1.5"
                        >
                          Email Address <span className="text-[#4285E8]">*</span>
                        </label>
                        <input
                          id="consult-email"
                          type="email"
                          required
                          autoComplete="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#F4F6F8]/60 focus:bg-white focus:border-[#4285E8] focus:outline-none text-base text-[#202B3C]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="consult-phone"
                          className="block text-sm font-semibold text-[#202B3C] mb-1.5"
                        >
                          Phone Number <span className="text-[#4285E8]">*</span>
                        </label>
                        <input
                          id="consult-phone"
                          type="tel"
                          required
                          autoComplete="tel"
                          placeholder="(510) 555-0199"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#F4F6F8]/60 focus:bg-white focus:border-[#4285E8] focus:outline-none text-base text-[#202B3C]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: FITNESS GOALS */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#202B3C]">
                        What Are Your Fitness Goals?
                      </h3>
                      <p className="text-sm text-[#202B3C]/70 mt-1">
                        Select all goals you want to focus on during your consultation.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {GOAL_OPTIONS.map((goal) => {
                        const selected = goals.includes(goal);
                        return (
                          <button
                            key={goal}
                            type="button"
                            onClick={() => toggleGoal(goal)}
                            aria-pressed={selected}
                            className={`flex items-center justify-between gap-3 px-4 py-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#EAF4FF] border-[#4285E8] text-[#202B3C]'
                                : 'bg-white border-slate-200 hover:bg-[#F4F6F8] text-[#202B3C]'
                            }`}
                          >
                            <span className="font-semibold text-sm sm:text-base">{goal}</span>
                            <span
                              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                                selected
                                  ? 'bg-[#4285E8] border-[#4285E8] text-white'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {goals.includes('Other') && (
                      <div>
                        <label
                          htmlFor="goal-details"
                          className="block text-sm font-semibold text-[#202B3C] mb-1.5"
                        >
                          Tell us briefly about your goal
                        </label>
                        <input
                          id="goal-details"
                          type="text"
                          maxLength={240}
                          placeholder="e.g., Prepare for an upcoming milestone or rebuild daily energy"
                          value={goalDetails}
                          onChange={(e) => setGoalDetails(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#F4F6F8]/60 focus:bg-white focus:border-[#4285E8] focus:outline-none text-base text-[#202B3C]"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 3: TRAINING PREFERENCES */}
                {step === 3 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#202B3C]">
                        Training Preferences
                      </h3>
                      <p className="text-sm text-[#202B3C]/70 mt-1">
                        Which coaching format fits your schedule and lifestyle best?
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {PREFERENCE_OPTIONS.map((option) => {
                        const selected = trainingPreference === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => {
                              setTrainingPreference(option.value);
                              setStepError(null);
                            }}
                            aria-pressed={selected}
                            className={`p-5 rounded-2xl border text-left transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#EAF4FF] border-[#4285E8]'
                                : 'bg-white border-slate-200 hover:bg-[#F4F6F8]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display font-bold text-base text-[#202B3C]">
                                {option.value}
                              </span>
                              <span
                                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                                  selected
                                    ? 'border-[#4285E8] bg-[#4285E8] text-white'
                                    : 'border-slate-300'
                                }`}
                              >
                                {selected && <Check className="w-3 h-3" aria-hidden="true" />}
                              </span>
                            </div>
                            <p className="mt-1.5 text-sm text-[#202B3C]/70">{option.subtitle}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 4: EXPERIENCE */}
                {step === 4 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#202B3C]">
                        Current Training Experience
                      </h3>
                      <p className="text-sm text-[#202B3C]/70 mt-1">
                        All levels are welcome. This helps Teddy prepare the right conversation.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {EXPERIENCE_OPTIONS.map((option) => {
                        const selected = experienceLevel === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => {
                              setExperienceLevel(option.value);
                              setStepError(null);
                            }}
                            aria-pressed={selected}
                            className={`p-5 rounded-2xl border text-left transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#EAF4FF] border-[#4285E8]'
                                : 'bg-white border-slate-200 hover:bg-[#F4F6F8]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display font-bold text-base text-[#202B3C]">
                                {option.value}
                              </span>
                              <span
                                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                                  selected
                                    ? 'border-[#4285E8] bg-[#4285E8] text-white'
                                    : 'border-slate-300'
                                }`}
                              >
                                {selected && <Check className="w-3 h-3" aria-hidden="true" />}
                              </span>
                            </div>
                            <p className="mt-2 text-sm text-[#202B3C]/70 leading-relaxed">
                              {option.subtitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 5: CONSULTATION DATE, TIME & CONSENT */}
                {step === 5 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#202B3C]">
                        Schedule Your Free Consultation
                      </h3>
                      <p className="text-sm text-[#202B3C]/70 mt-1">
                        Choose your preferred date, time window, and time zone. Real-time studio
                        conflict checking ensures your chosen time isn&apos;t double-booked.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="consult-date"
                          className="block text-sm font-semibold text-[#202B3C] mb-1.5"
                        >
                          Preferred Consultation Date <span className="text-[#4285E8]">*</span>
                        </label>
                        <input
                          id="consult-date"
                          type="date"
                          required
                          min={getTomorrowIso()}
                          max={getMaxDateIso()}
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#F4F6F8]/60 focus:bg-white focus:border-[#4285E8] focus:outline-none text-base text-[#202B3C]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="consult-timezone"
                          className="block text-sm font-semibold text-[#202B3C] mb-1.5"
                        >
                          Your Time Zone
                        </label>
                        <select
                          id="consult-timezone"
                          value={timezone}
                          onChange={(e) => setTimezone(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#F4F6F8]/60 focus:bg-white focus:border-[#4285E8] focus:outline-none text-base text-[#202B3C]"
                        >
                          {timezoneOptions.map((tz) => (
                            <option key={tz.value} value={tz.value}>
                              {tz.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-[#202B3C]">
                          Preferred Time Window <span className="text-[#4285E8]">*</span>
                        </span>
                        {loadingSlots && (
                          <span className="text-xs text-[#202B3C]/60">Checking bookings...</span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {CONSULTATION_TIME_SLOTS.map((slot) => {
                          const isBooked = bookedTimesForDate.includes(slot);
                          const isSelected = preferredTime === slot && !isBooked;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isBooked}
                              onClick={() => {
                                setPreferredTime(slot);
                                setStepError(null);
                              }}
                              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-sm font-semibold tabular-nums transition-colors ${
                                isBooked
                                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through'
                                  : isSelected
                                    ? 'bg-[#4285E8] border-[#4285E8] text-white cursor-pointer'
                                    : 'bg-white border-slate-200 text-[#202B3C] hover:bg-[#EAF4FF] cursor-pointer'
                              }`}
                            >
                              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{slot}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="consult-notes"
                        className="block text-sm font-semibold text-[#202B3C] mb-1.5"
                      >
                        Additional Information (Optional)
                      </label>
                      <textarea
                        id="consult-notes"
                        rows={3}
                        maxLength={600}
                        placeholder="Share scheduling availability, preferred days, or coaching questions. Please avoid sharing sensitive medical details here."
                        value={additionalInfo}
                        onChange={(e) => setAdditionalInfo(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#F4F6F8]/60 focus:bg-white focus:border-[#4285E8] focus:outline-none text-sm sm:text-base text-[#202B3C]"
                      />
                    </div>

                    <div className="space-y-3 pt-2">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={privacyConsent}
                          onChange={(e) => {
                            setPrivacyConsent(e.target.checked);
                            setStepError(null);
                          }}
                          className="mt-1 w-4 h-4 rounded border-slate-300 text-[#4285E8] focus:ring-[#4285E8]"
                        />
                        <span className="text-sm text-[#202B3C]/80 leading-relaxed">
                          I agree to be contacted by Teddy&apos;s Total Body regarding my
                          consultation request and accept the Privacy Policy.{' '}
                          <span className="text-[#4285E8]">*</span>
                        </span>
                      </label>

                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={smsConsent}
                          onChange={(e) => setSmsConsent(e.target.checked)}
                          className="mt-1 w-4 h-4 rounded border-slate-300 text-[#4285E8] focus:ring-[#4285E8]"
                        />
                        <span className="text-sm text-[#202B3C]/75 leading-relaxed">
                          Send me helpful SMS consultation reminders at the phone number provided
                          (optional; message rates may apply).
                        </span>
                      </label>
                    </div>

                    {integrationStatus?.externalBookingUrl && (
                      <p className="text-xs text-[#202B3C]/65 flex items-center gap-1.5">
                        <CalendarCheck className="w-4 h-4 text-[#4285E8]" aria-hidden="true" />
                        <span>
                          Direct external scheduler also linked after confirmation.
                        </span>
                      </p>
                    )}
                  </div>
                )}

                {stepError && (
                  <div
                    role="alert"
                    className="mt-6 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium flex items-center gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{stepError}</span>
                  </div>
                )}

                {/* Navigation Controls */}
                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-[#F4F6F8] text-[#202B3C] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Previous Step</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-[#202B3C]/60">
                      <ShieldCheck className="w-4 h-4 text-[#4285E8] shrink-0" aria-hidden="true" />
                      <span>Private &amp; secure · No spam or obligations</span>
                    </div>
                  )}

                  {step < 5 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#4285E8] hover:bg-[#3170D1] text-white text-sm font-semibold transition-colors cursor-pointer shadow-xs"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#4285E8] hover:bg-[#3170D1] text-white text-sm sm:text-base font-semibold transition-colors cursor-pointer shadow-xs disabled:opacity-60"
                    >
                      <span>{submitting ? 'Booking...' : 'BOOK MY FREE CONSULTATION'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
