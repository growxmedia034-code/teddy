import { X, CheckCircle2, CircleDashed } from 'lucide-react';
import { BRAND_INFO } from '../data/landingData.ts';
import type { IntegrationStatus } from '../types.ts';

export type ActiveModalType = 'privacy' | 'terms' | 'integrations' | null;

interface LegalAndSetupModalsProps {
  activeModal: ActiveModalType;
  onClose: () => void;
  integrationStatus: IntegrationStatus | null;
}

export function LegalAndSetupModals({
  activeModal,
  onClose,
  integrationStatus,
}: LegalAndSetupModalsProps) {
  if (!activeModal) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202B3C]/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <h3 id="modal-title" className="font-display text-xl font-bold text-[#202B3C]">
            {activeModal === 'privacy' && 'Privacy Policy'}
            {activeModal === 'terms' && 'Terms & Conditions'}
            {activeModal === 'integrations' && 'Coach & CRM Integration Status'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-[#202B3C] hover:bg-[#F4F6F8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm text-[#202B3C]/80 leading-relaxed">
          {activeModal === 'privacy' && (
            <>
              <p>
                {BRAND_INFO.name} respects your privacy. Information submitted through the Free
                Consultation form (your name, email, phone number, fitness goals, and scheduling
                preferences) is used solely to coordinate your consultation and coaching options.
              </p>
              <p>
                We do not sell or rent your contact details. Sensitive medical records are not
                collected through this web form. If you opt in to SMS reminders, you can opt out at
                any time by replying STOP or contacting {BRAND_INFO.phoneDisplay}.
              </p>
              <p>
                Studio location: {BRAND_INFO.address}. For privacy inquiries, call{' '}
                {BRAND_INFO.phoneDisplay}.
              </p>
            </>
          )}

          {activeModal === 'terms' && (
            <>
              <p>
                By booking a complimentary intro consultation with {BRAND_INFO.name}, you agree to
                provide accurate contact details and understand that the Free Intro consultation is
                an informational fitness conversation—not medical advice or diagnosis.
              </p>
              <p>
                Before beginning any physical exercise program, consult your physician if you have
                pre-existing health considerations. All coaching programs are customized to your
                individual pace, goals, and consent.
              </p>
              <p>
                Consultations may be rescheduled or cancelled directly using your confirmation
                controls or by calling {BRAND_INFO.phoneDisplay}.
              </p>
            </>
          )}

          {activeModal === 'integrations' && (
            <>
              <p>
                This page connects directly to the built-in Express backend and persists leads in{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#F4F6F8] text-xs">
                  data/consultations.json
                </code>
                . Connect external tools by adding credentials to your environment variables:
              </p>

              <ul className="space-y-3 pt-1">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-[#4285E8] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[#202B3C]">
                      Consultation Database &amp; Calendar Export (.ics)
                    </p>
                    <p className="text-xs text-[#202B3C]/65">
                      {integrationStatus?.kvConfigured
                        ? 'Connected to persistent Redis/KV cloud storage with live slot conflict checks.'
                        : 'Active locally (set KV_REST_API_URL and KV_REST_API_TOKEN on Vercel for persistent cloud storage across serverless cold starts).'}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  {integrationStatus?.emailConfigured ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#4285E8] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <CircleDashed
                      className="w-4 h-4 text-slate-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p className="font-semibold text-[#202B3C]">
                      Email Notifications &amp; Reminders (Resend)
                    </p>
                    <p className="text-xs text-[#202B3C]/65">
                      {integrationStatus?.emailConfigured
                        ? 'Connected and dispatching emails.'
                        : 'Set RESEND_API_KEY and COACH_NOTIFICATION_EMAIL in Secrets/.env to notify Teddy and email clients automatically.'}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  {integrationStatus?.crmConfigured ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#4285E8] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <CircleDashed
                      className="w-4 h-4 text-slate-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p className="font-semibold text-[#202B3C]">
                      CRM Pipeline Webhook (HubSpot / GoHighLevel / Zapier)
                    </p>
                    <p className="text-xs text-[#202B3C]/65">
                      {integrationStatus?.crmConfigured
                        ? 'Connected and syncing consultation events.'
                        : 'Set CRM_WEBHOOK_URL (and optional CRM_WEBHOOK_SECRET) in Secrets/.env to push every lead to your CRM.'}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  {integrationStatus?.smsConfigured ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#4285E8] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <CircleDashed
                      className="w-4 h-4 text-slate-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p className="font-semibold text-[#202B3C]">SMS Reminders (Twilio)</p>
                    <p className="text-xs text-[#202B3C]/65">
                      {integrationStatus?.smsConfigured
                        ? 'Connected for opted-in visitors.'
                        : 'Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER in Secrets/.env.'}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  {integrationStatus?.googleReviewsLive ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#4285E8] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <CircleDashed
                      className="w-4 h-4 text-slate-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p className="font-semibold text-[#202B3C]">
                      Live Google Reviews Feed (Google Places API)
                    </p>
                    <p className="text-xs text-[#202B3C]/65">
                      {integrationStatus?.googleReviewsLive
                        ? 'Connected and streaming individual Google reviews.'
                        : 'Set GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID in Secrets/.env to stream individual Google reviews automatically.'}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <CircleDashed
                    className="w-4 h-4 text-slate-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[#202B3C]">
                      Google Analytics 4 &amp; Meta Pixel
                    </p>
                    <p className="text-xs text-[#202B3C]/65">
                      Set VITE_GA_MEASUREMENT_ID (G-...) and VITE_META_PIXEL_ID in .env to fire
                      real PageView and Lead conversion events.
                    </p>
                  </div>
                </li>
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
