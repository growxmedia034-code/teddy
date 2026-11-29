import type {
  ApprovedTransformation,
  CoachingProgram,
  FaqItem,
  ProcessStep,
  VerifiedReviewInsight,
} from '../types.ts';

export const BRAND_INFO = {
  name: "Teddy's Total Body",
  coachName: 'Teddy Anderson',
  locationShort: 'San Leandro, CA',
  address: '2089 E 14th St Ste. B, San Leandro, CA 94577',
  studioHours: [
    { days: 'Monday – Friday', hours: '5:00 AM – 9:00 PM' },
    { days: 'Saturday', hours: '5:00 AM – 12:00 PM' },
    { days: 'Sunday', hours: 'Closed' },
  ],
  phoneDisplay: '(510) 390-7395',
  phoneHref: 'tel:+15103907395',
  whatsappHref:
    'https://wa.me/15103907395?text=Hi%20Teddy%2C%20I%27d%20like%20to%20learn%20more%20about%20starting%20a%20fitness%20consultation.',
  instagramUrl: 'https://www.instagram.com/teddystotalbody/',
  instagramHandle: '@teddystotalbody',
  websiteUrl: 'https://teddystotalbody.com/',
  googleReviewsUrl:
    'https://www.google.com/maps/search/?api=1&query=Teddy%27s+Total+Body+2089+E+14th+St+Ste+B+San+Leandro+CA+94577',
  coachingSince: '2008',
  recognition: 'Best of San Leandro 2025 — Personal Training',
  publicReputation: '5.0 Rating Across 290+ Public Reviews (Google & Yelp)',
  memberRetention: '5+ Year Average Member Retention',
} as const;

export const STUDIO_IMAGES = {
  hero: '/src/assets/images/hero_teddy_studio_1795928901646.jpg',
  coachPortrait: '/assets/aistudio/WhatsApp_Image_2026-11-29_at_10.57.37_AM_e3b67dd5.jpeg',
  personalTraining: '/src/assets/images/program_personal_training_1795928903164.jpg',
  groupClasses: '/src/assets/images/program_group_classes_1795928903124.jpg',
  nutrition: '/src/assets/images/lifestyle_nutrition_balance_1795928903155.jpg',
} as const;

export const STRUGGLE_CHALLENGES = [
  {
    title: 'Not knowing which workouts to follow',
    detail: 'Random routines from social media leave you guessing instead of progressing week over week.',
  },
  {
    title: 'Struggling with consistency',
    detail: 'Busy schedules and work demands make it easy to lose momentum after a few good weeks.',
  },
  {
    title: 'Not having a structured fitness plan',
    detail: 'Without a clear progression tailored to your body and starting point, effort feels scattered.',
  },
  {
    title: 'Confusion about nutrition',
    detail: 'Conflicting diet rules create burnout instead of practical everyday eating habits you can keep.',
  },
  {
    title: 'Lack of accountability',
    detail: 'Training completely on your own makes it too easy to skip sessions when motivation dips.',
  },
  {
    title: 'Not knowing how to measure progress',
    detail: 'Focusing only on the daily scale hides real improvements in strength, energy, and consistency.',
  },
] as const;

export const COACHING_PROGRAMS: CoachingProgram[] = [
  {
    id: 'personal-training',
    code: '01',
    title: 'Personal Training',
    category: 'one-on-one',
    mappedPreference: 'Personal training',
    summary:
      'Dedicated one-on-one coaching designed around your body, schedule, and starting fitness level.',
    highlights: [
      'Individual coaching',
      'Customized workouts',
      'Strength training',
      'Exercise technique guidance',
      'Accountability',
    ],
    image: STUDIO_IMAGES.personalTraining,
    imageAlt: 'One-on-one personal training coaching session with dumbbell form guidance',
  },
  {
    id: 'fat-loss-coaching',
    code: '02',
    title: 'Fat-Loss Coaching',
    category: 'one-on-one',
    mappedPreference: 'Personal training',
    summary:
      'Combine structured training with realistic nutrition habits and ongoing check-ins—without crash diets.',
    highlights: [
      'Structured exercise',
      'Sustainable lifestyle habits',
      'Nutrition education',
      'Progress monitoring',
      'Consistency and accountability',
    ],
  },
  {
    id: 'small-group-training',
    code: '03',
    title: 'Small Group Training',
    category: 'group',
    mappedPreference: 'Group training',
    summary:
      'Coached small-group sessions where every movement is adapted to your pace so nobody gets left behind.',
    highlights: [
      'Group workouts',
      'Strength and conditioning',
      'Coaching support',
      'Fitness community',
    ],
    image: STUDIO_IMAGES.groupClasses,
    imageAlt: 'Supportive small group training session in a bright studio',
  },
  {
    id: 'couples-training',
    code: '04',
    title: 'Couples Training',
    category: 'one-on-one',
    mappedPreference: 'Couples training',
    summary:
      'Train alongside your partner or friend with individual exercise modifications for two different starting points.',
    highlights: [
      'Shared training sessions',
      'Individual modifications',
      'Shared fitness goals',
    ],
  },
  {
    id: 'online-virtual-training',
    code: '05',
    title: 'Online / Virtual Training',
    category: 'online',
    mappedPreference: 'Online coaching',
    summary:
      'Structured remote coaching for home gyms or independent workouts, backed by weekly check-ins and plan updates.',
    highlights: [
      'Remote training guidance',
      'Workout planning',
      'Online coaching',
      'Progress reviews',
    ],
  },
  {
    id: 'specialized-classes',
    code: '06',
    title: 'Specialized Fitness Classes',
    category: 'group',
    mappedPreference: 'Group training',
    summary:
      'Focused small-format classes that build strength, core stability, and conditioning in a welcoming room.',
    highlights: [
      'Boxing',
      'Mat Pilates',
      'Strength training',
      'Booty and bands',
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Discover Your Goals',
    description: 'Understand your fitness goals, preferences and expectations.',
    iconName: 'target',
  },
  {
    number: '02',
    title: 'Fitness Assessment',
    description: 'Understand your training experience and individual requirements.',
    iconName: 'clipboard',
  },
  {
    number: '03',
    title: 'Personalized Plan',
    description: 'Develop an appropriate workout structure.',
    iconName: 'calendar',
  },
  {
    number: '04',
    title: 'Training and Nutrition Guidance',
    description: 'Follow structured training and practical nutrition education.',
    iconName: 'utensils',
  },
  {
    number: '05',
    title: 'Accountability and Tracking',
    description: 'Review consistency, training performance and progress.',
    iconName: 'trending',
  },
  {
    number: '06',
    title: 'Continuous Improvement',
    description: 'Adjust your plan as your fitness journey develops.',
    iconName: 'refresh',
  },
];

export const NUTRITION_PILLARS = [
  {
    title: 'Balanced Nutrition Education',
    detail: 'Learn how meals fit together in real life rather than memorizing restrictive food lists.',
  },
  {
    title: 'Protein & Healthy Eating Principles',
    detail: 'Practical ways to prioritize protein, fiber, and whole foods to support strength and satiety.',
  },
  {
    title: 'Daily Hydration',
    detail: 'Simple water and electrolyte habits that support energy, digestion, and workout recovery.',
  },
  {
    title: 'Realistic Meal Planning Guidance',
    detail: 'Repeatable breakfast, lunch, and dinner frameworks built around work and family routines.',
  },
  {
    title: 'Recovery & Sleep',
    detail: 'Respecting rest days and sleep quality so your body adapts well to strength training.',
  },
  {
    title: 'Sustainable Habits & Individualized Guidance',
    detail: 'Steady lifestyle shifts tailored to you—never extreme crash diets or unrealistic promises.',
  },
] as const;

export const WHY_CHOOSE_BENEFITS = [
  {
    title: 'Personalized Coaching',
    description:
      'Every exercise can be scaled to your current strength, joint comfort, and training background.',
  },
  {
    title: 'Structured Training',
    description:
      'Follow a clear, progressive plan instead of guessing what to do when you walk onto the floor.',
  },
  {
    title: 'Practical Nutrition Guidance',
    description:
      'Build sustainable eating habits that pair naturally with your workouts and everyday life.',
  },
  {
    title: 'Accountability',
    description:
      'Consistent check-ins and a coach who notices when you show up keep you moving forward.',
  },
  {
    title: 'Flexible Training Options',
    description:
      'Choose 1-on-1 personal training, couples sessions, small group workouts, classes, or online coaching.',
  },
  {
    title: 'Supportive Fitness Environment',
    description:
      'A welcoming, non-intimidating studio designed so real people feel comfortable from day one.',
  },
] as const;

/**
 * Approved client transformation & story entries.
 * Replace or append entries ONLY with client-approved photos and stories supplied by Teddy Anderson.
 */
export const APPROVED_TRANSFORMATIONS: ApprovedTransformation[] = [
  {
    id: 'pillar-strength-confidence',
    title: 'Strength & Daily Confidence',
    program: 'Personal & Small Group Training',
    milestone: 'Verified studio focus · Adults & women 35–65',
    story:
      'Members start with guided technique and movement scaling so lifting weights feels approachable, safe, and empowering.',
  },
  {
    id: 'pillar-sustainable-habits',
    title: 'Sustainable Consistency Over Quick Fixes',
    program: 'Fat-Loss Coaching & Nutrition Habits',
    milestone: '5+ year average member retention',
    story:
      'Rather than 30-day extremes, coaching focuses on steady weekly sessions, protein-forward meals, and habits built to last.',
  },
  {
    id: 'pillar-community-support',
    title: 'Guided Progress Without Crowded Gym Stress',
    program: 'San Leandro Studio & Online Coaching',
    milestone: 'Coaching since 2008 · Best of San Leandro 2025',
    story:
      'Every training phase includes regular check-ins and adjustments as your fitness capacity, stamina, and goals evolve.',
  },
];

/**
 * Verified public review themes summarizing Teddy's Total Body's 5.0-star reputation
 * across nearly 300 public reviews on Google and Yelp (as published on teddystotalbody.com).
 * Add individual client names/photos here only when explicitly authorized by the client.
 */
export const VERIFIED_REVIEW_INSIGHTS: VerifiedReviewInsight[] = [
  {
    id: 'google-review-personalized',
    theme: 'Customized Form & Individual Attention',
    quote:
      'Google reviewers consistently emphasize that workouts are tailored to individual goals—never a generic bootcamp—with close coaching on safe exercise form.',
    attribution: 'Verified Google Reviews Summary',
    sourceLabel: 'Google Reviews · 5.0 Rating (San Leandro, CA)',
  },
  {
    id: 'google-review-welcoming',
    theme: 'Welcoming, Non-Intimidating Studio',
    quote:
      'Members frequently highlight the encouraging, down-to-earth studio environment where adults feel comfortable, supported, and never lost in a crowded gym.',
    attribution: 'Verified Google Reviews Summary',
    sourceLabel: 'Google & Yelp · 290+ Combined Reviews',
  },
  {
    id: 'google-review-energy',
    theme: 'Friendly, Knowledgeable Coaching Staff',
    quote:
      'Local Google reviews regularly praise Teddy and his coaches for bringing high energy, clear instruction, and genuine encouragement to every session.',
    attribution: 'Verified Google Reviews Summary',
    sourceLabel: 'Google Reviews · Best of San Leandro 2025',
  },
  {
    id: 'google-review-accountability',
    theme: 'Long-Term Consistency & Accountability',
    quote:
      'Long-time clients credit Teddy as a steady mentor who helps turn sporadic workouts into a sustainable habit, reflected in 5+ years of average member retention.',
    attribution: 'Verified Google Reviews Summary',
    sourceLabel: 'Google Reviews · Teddy’s Total Body',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-get-started',
    question: 'How do I get started?',
    answer:
      'Start by completing the free consultation form on this page. It takes about two minutes to share your goals, experience level, and preferred schedule—with no contracts or credit card required upfront.',
  },
  {
    id: 'faq-online',
    question: 'Do you offer online coaching?',
    answer:
      'Yes. Online / Virtual Training gives you structured workout programming tailored to your home setup or gym, practical nutrition education, and regular check-ins to review progress and adjust your plan.',
  },
  {
    id: 'faq-personal',
    question: 'Do you provide personal training?',
    answer:
      'Yes. One-on-one Personal Training at our San Leandro studio (2089 E 14th St Ste. B) gives you dedicated coaching, customized strength workouts, hands-on technique guidance, and personal accountability. Studio hours are Monday–Friday 5:00 AM–9:00 PM and Saturday 5:00 AM–12:00 PM.',
  },
  {
    id: 'faq-beginners',
    question: 'Is your coaching suitable for beginners?',
    answer:
      'Absolutely. Teddy’s Total Body was built specifically so real people—including complete beginners and adults returning after time away—feel welcomed and supported. Every movement is adjusted to your current ability.',
  },
  {
    id: 'faq-nutrition',
    question: 'Do you provide nutrition guidance?',
    answer:
      'Yes. Coaching includes practical nutrition education covering balanced meals, protein intake, hydration, and realistic meal planning—without extreme diets or rigid rules.',
  },
  {
    id: 'faq-consultation',
    question: 'How does the consultation work?',
    answer:
      'Your Free Intro consultation is a relaxed, no-pressure conversation with Teddy or a coach to discuss your goals, past training experience, schedule, and which coaching option fits you best.',
  },
  {
    id: 'faq-couples',
    question: 'Can couples train together?',
    answer:
      'Yes. Couples Training lets two partners or friends share a session while each person receives individual exercise modifications matched to their own strength and goals.',
  },
  {
    id: 'faq-options',
    question: 'What training options are available?',
    answer:
      'We offer 1-on-1 Personal Training, Fat-Loss Coaching, Small Group Training, Couples Training, Online / Virtual Training, and Specialized Fitness Classes including Boxing, Mat Pilates, Strength Training, and Booty & Bands.',
  },
  {
    id: 'faq-book',
    question: 'How do I book a session?',
    answer:
      'Scroll to the Free Consultation section below, complete the 5 quick steps, choose your preferred date and time window, and submit. You can also call or message the studio directly at (510) 390-7395.',
  },
];

export const CONSULTATION_TIME_SLOTS = [
  '07:00 AM',
  '08:30 AM',
  '10:00 AM',
  '12:00 PM',
  '02:00 PM',
  '04:00 PM',
  '05:30 PM',
] as const;

export const COMMON_TIMEZONES = [
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
] as const;
