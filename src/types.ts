export type ProgramCategory = 'all' | 'one-on-one' | 'group' | 'online';

export type TrainingPreference =
  | 'Personal training'
  | 'Group training'
  | 'Couples training'
  | 'Online coaching';

export interface CoachingProgram {
  id: string;
  code: string;
  title: string;
  category: Exclude<ProgramCategory, 'all'>;
  mappedPreference: TrainingPreference;
  summary: string;
  highlights: string[];
  image?: string;
  imageAlt?: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  iconName: 'target' | 'clipboard' | 'calendar' | 'utensils' | 'trending' | 'refresh';
}

export interface ApprovedTransformation {
  id: string;
  title: string;
  program: string;
  story: string;
  milestone: string;
  approvedImage?: string;
  approvedAlt?: string;
}

export interface VerifiedReviewInsight {
  id: string;
  theme: string;
  quote: string;
  attribution: string;
  sourceLabel: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface BookingConfirmation {
  id: string;
  referenceCode: string;
  manageToken: string;
  fullName: string;
  email: string;
  trainingPreference: string;
  goals: string[];
  preferredDate: string;
  preferredTime: string;
  timezone: string;
  status: 'confirmed' | 'rescheduled' | 'cancelled';
  smsConsent: boolean;
  integrations: {
    databaseSaved: boolean;
    coachNotified: boolean;
    clientEmailSent: boolean;
    crmSynced: boolean;
    smsReminderQueued: boolean;
  };
  externalBookingUrl: string | null;
}

export interface LiveGoogleReview {
  id: string;
  author: string;
  rating: number;
  relativeTime: string;
  text: string;
}

export interface IntegrationStatus {
  databaseReady: boolean;
  kvConfigured?: boolean;
  emailConfigured: boolean;
  crmConfigured: boolean;
  smsConfigured: boolean;
  externalBookingUrl: string | null;
  googleReviewsLive?: boolean;
}
