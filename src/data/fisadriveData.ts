import type { PricingPlan, ServiceOption } from '../types/booking';

export const FISA_IMAGES = {
  heroRoad: '/src/assets/images/hero_driving_road_1797019723735.jpg',
  kazPortrait: '/kaz-instructor.jpg',
  carDashboard: '/src/assets/images/car_dashboard_lesson_1797019724001.jpg',
  theoryPrep: '/src/assets/images/theory_test_prep_1797019725165.jpg',
  instructorTeaching: '/assets/aistudio/IMG_1060_c72d45b7.jpeg',
  passedCelebration: '/assets/aistudio/IMG_1634_9a9c088f.jpeg',
} as const;

export interface StudentPassPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  area: string;
  objectPositionClass: string;
}

export const STUDENT_PASS_GALLERY: StudentPassPhoto[] = [
  {
    id: 'pass-1638',
    src: '/assets/aistudio/IMG_1638_1e5eb4d6.jpeg',
    alt: 'FisaDrive learner driver smiling with practical driving test pass certificate beside the red Toyota L-plate car',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_22%]',
  },
  {
    id: 'pass-1634',
    src: '/assets/aistudio/IMG_1634_9a9c088f.jpeg',
    alt: 'FisaDrive graduate holding a DVSA driving test pass certificate next to Kaz training car',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_20%]',
  },
  {
    id: 'pass-0281',
    src: '/assets/aistudio/IMG_0281_347ebd14.jpeg',
    alt: 'Smiling FisaDrive student holding practical driving test pass certificate by red Toyota Hybrid',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_22%]',
  },
  {
    id: 'pass-0039',
    src: '/assets/aistudio/IMG_0039_2dc8c092.jpeg',
    alt: 'FisaDrive learner celebrating passing her practical driving test at the test centre',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_22%]',
  },
  {
    id: 'pass-1632',
    src: '/assets/aistudio/IMG_1632_38bf663b.jpeg',
    alt: 'Happy student holding DVSA pass certificate in front of FisaDrive red training car',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_22%]',
  },
  {
    id: 'pass-0759',
    src: '/assets/aistudio/IMG_0759_f6945d97.jpeg',
    alt: 'FisaDrive learner holding practical driving test pass certificate outside test centre',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_18%]',
  },
  {
    id: 'pass-1105',
    src: '/assets/aistudio/IMG_1105_25df493a.jpeg',
    alt: 'Celebrating FisaDrive student holding practical test pass certificate beside the dual-control car',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_22%]',
  },
  {
    id: 'pass-9751',
    src: '/assets/aistudio/IMG_9751_4dd6e305.jpeg',
    alt: 'Smiling graduate showing UK driving test pass certificate next to red Toyota Hybrid',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_22%]',
  },
  {
    id: 'pass-0743',
    src: '/assets/aistudio/IMG_0743_7072861d.jpeg',
    alt: 'Successful FisaDrive learner with practical driving test pass certificate by training vehicle',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_22%]',
  },
  {
    id: 'pass-1060',
    src: '/assets/aistudio/IMG_1060_c72d45b7.jpeg',
    alt: 'Student smiling with DVSA practical driving test pass certificate next to FisaDrive red car',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_22%]',
  },
  {
    id: 'pass-0720',
    src: '/assets/aistudio/IMG_0720_f0c247b0.jpeg',
    alt: 'FisaDrive graduate holding driving test pass certificate by red Toyota L-plate vehicle',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_22%]',
  },
  {
    id: 'pass-1544',
    src: '/assets/aistudio/IMG_1544_54e3b2dc.png',
    alt: 'Smiling FisaDrive student holding practical driving test pass certificate next to the training car',
    caption: 'Practical Test Pass',
    area: 'Sheffield & Rotherham',
    objectPositionClass: 'object-[50%_26%]',
  },
];

export const CONTACT_INFO = {
  primaryPhone: '07429 494 921',
  primaryPhoneHref: 'tel:07429494921',
  secondaryPhone: '07533 322 689',
  secondaryPhoneHref: 'tel:07533322689',
  email: 'fisadrive@gmail.com',
  emailHref: 'mailto:fisadrive@gmail.com',
  whatsappBase: 'https://wa.me/447429494921',
  coverageSummary: 'Sheffield & Rotherham',
  instructorName: 'Kaz',
} as const;

export const HERO_METRICS = [
  { value: '1,000+', label: 'Students Passed' },
  { value: '98%', label: 'First-Time Pass Rate' },
  { value: '4.9/5', label: 'Google Rating (500+ Reviews)' },
  { value: '15+ Yrs', label: 'DVSA Approved Tuition' },
] as const;

export const SERVICES: ServiceOption[] = [
  {
    id: 'manual',
    title: 'Manual Driving Lessons',
    shortLabel: 'Manual Lessons',
    description:
      'Master the art of manual transmission with our expert instructors. Perfect for learners who want complete control.',
    price: 'From £35/hour',
    hourlyRate: 35,
  },
  {
    id: 'automatic',
    title: 'Automatic Driving Lessons',
    shortLabel: 'Automatic Lessons',
    description:
      'Learn to drive with ease using automatic transmission. Ideal for those who prefer a smoother learning experience.',
    price: 'From £36/hour',
    hourlyRate: 36,
  },
  {
    id: 'intensive',
    title: 'Intensive Driving Courses',
    shortLabel: 'Intensive Course',
    description:
      'Fast-track your driving skills with our intensive 5-day or 10-day programs. Perfect for busy schedules.',
    price: 'From £175 / 5 days',
    hourlyRate: 35,
  },
  {
    id: 'advanced',
    title: 'Advanced Driving Training',
    shortLabel: 'Advanced Training',
    description:
      'Master defensive driving techniques, motorway confidence, and advanced vehicle control for licensed drivers.',
    price: 'From £40/hour',
    hourlyRate: 40,
  },
];

export const INSTRUCTOR_CREDENTIALS = [
  {
    title: 'DVSA Approved',
    detail: 'Fully qualified ADI & DBS checked',
  },
  {
    title: 'High Pass Rate',
    detail: '98% first-time pass record',
  },
  {
    title: 'Flexible Hours',
    detail: '7 days including evenings',
  },
  {
    title: '5-Star Rated',
    detail: 'Trusted across South Yorkshire',
  },
] as const;

export const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Contact Us',
    desc: 'Get in touch via phone, WhatsApp, or our online schedule. Speak directly with Kaz to discuss your goals.',
    img: FISA_IMAGES.theoryPrep,
    imgAlt: 'UK Highway Code and driving theory preparation materials on desk',
  },
  {
    num: '02',
    title: 'Choose Your Package',
    desc: 'Select the lesson package that suits your budget and pace — from our 5-hour Starter pack to our 20-hour Intensive.',
    img: FISA_IMAGES.instructorTeaching,
    imgAlt: 'FisaDrive learner beside our red dual-control Toyota training car',
  },
  {
    num: '03',
    title: 'Start Your Lessons',
    desc: 'Door-to-door pick-up across Sheffield and Rotherham in modern dual-control vehicles at times that suit you.',
    img: null,
    imgAlt: '',
  },
  {
    num: '04',
    title: 'Pass Your Test',
    desc: 'With structured test-route practice and realistic mock exams, you arrive at the test centre calm and ready.',
    img: FISA_IMAGES.passedCelebration,
    imgAlt: 'FisaDrive student celebrating with her UK practical driving test pass certificate beside the red Toyota L-plate car',
  },
] as const;

export const FIRST_LESSON_STEPS = [
  {
    step: '1',
    title: 'License Check',
    desc: 'We verify your UK provisional driving licence and complete a standard eyesight check.',
  },
  {
    step: '2',
    title: 'Controls Briefing',
    desc: 'Parked on a quiet residential street, Kaz talks you through pedals, mirrors, and safety controls.',
  },
  {
    step: '3',
    title: 'Move Off & Stop',
    desc: 'You take the wheel at your own pace and practise your first smooth move-off and safe stop.',
  },
] as const;

export const WHY_CHOOSE_FEATURES = [
  {
    title: 'DVSA Approved',
    desc: 'Fully qualified, DVSA approved, and enhanced DBS checked instruction for complete peace of mind.',
  },
  {
    title: 'Flexible Scheduling',
    desc: 'Lessons available 7 days a week, including early mornings, evenings, and weekends.',
  },
  {
    title: 'Modern Dual-Control Cars',
    desc: 'Well-maintained, air-conditioned training vehicles fitted with dual controls for maximum safety.',
  },
  {
    title: '98% Pass Rate',
    desc: 'Structured lesson plans covering local Sheffield and Rotherham test routes deliver high first-time passes.',
  },
  {
    title: 'Door-to-Door Pick-Up',
    desc: 'Convenient pick-up and drop-off from home, college, university, or workplace.',
  },
  {
    title: 'Patient & Calm Approach',
    desc: 'Specialising in nervous beginners — calm guidance that turns anxiety into lasting confidence.',
  },
] as const;

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    hours: 5,
    price: '175',
    unit: '5 hours · £35/hr',
    autoPrice: '180',
    autoUnit: '5 hours · £36/hr',
    description: 'Ideal for getting comfortable behind the wheel and assessing your baseline.',
    features: [
      '5 one-hour driving lessons',
      'Flexible weekday or weekend slots',
      'Theory test study guide included',
    ],
    popular: false,
    serviceValue: 'Manual Lessons',
  },
  {
    id: 'popular',
    name: 'Popular',
    hours: 10,
    price: '332.50',
    unit: '10 hours · 5% saved',
    autoPrice: '342',
    autoUnit: '10 hours · 5% saved',
    description: 'Our most booked block package with meaningful savings and structured mock prep.',
    features: [
      '10 one-hour lessons (5% discount)',
      'Flexible scheduling across 7 days',
      'Theory test study guide included',
      'Realistic DVSA-style mock test',
    ],
    popular: true,
    serviceValue: 'Manual Lessons',
  },
  {
    id: 'intensive',
    name: 'Intensive',
    hours: 20,
    price: '630',
    unit: '20 hours · 10% saved',
    autoPrice: '648',
    autoUnit: '20 hours · 10% saved',
    description: 'Best value for beginners aiming to build rapid fluency toward test readiness.',
    features: [
      '20 one-hour lessons (10% discount)',
      'Priority calendar booking',
      'Theory & hazard perception guide',
      '2 full mock driving tests',
      'Dedicated 1-to-1 instruction with Kaz',
    ],
    popular: false,
    serviceValue: 'Intensive Course',
  },
];

export const TESTIMONIALS = [
  {
    name: 'Sarah Jenkins',
    location: 'Sheffield',
    result: 'Passed 1st time · 2 minors',
    text: 'Kaz was incredibly patient and calm. I was so nervous about my first lesson, but he made me feel at ease immediately. Passed first time with only 2 minors!',
  },
  {
    name: 'David Thompson',
    location: 'Rotherham',
    result: 'Intensive Course Graduate',
    text: 'Highly recommend FisaDrive. The intensive course was exactly what I needed to get my license quickly for a new job. Great value for money and zero stress.',
  },
  {
    name: 'Emma Wilson',
    location: 'Sheffield',
    result: 'Passed 1st time · Manual',
    text: 'The best driving instructor in Sheffield. Kaz explains everything clearly and does not just teach you to pass the test, but how to be a safe driver for life.',
  },
] as const;

export const COVERAGE_AREAS = [
  {
    name: 'Sheffield',
    testCentres: 'Handsworth & Middlewood Test Routes',
    description:
      'Door-to-door driving lessons across Sheffield, covering major roundabouts, city junctions, and local DVSA test routes.',
    suburbs: [
      'City Centre',
      'Hillsborough',
      'Ecclesall',
      'Dore',
      'Woodseats',
      'Gleadless',
      'Manor',
      'Firth Park',
      'Burngreave',
      'Crookes',
    ],
  },
  {
    name: 'Rotherham',
    testCentres: 'Rotherham Practical Test Routes',
    description:
      'Full coverage throughout Rotherham and surrounding South Yorkshire towns with flexible pick-ups from home or work.',
    suburbs: [
      'Town Centre',
      'Brinsworth',
      'Wickersley',
      'Maltby',
      'Rawmarsh',
      'Wath-upon-Dearne',
      'Swinton',
      'Catcliffe',
    ],
  },
] as const;

export const FAQS = [
  {
    q: 'What is your cancellation policy?',
    a: 'We ask for at least 48 hours notice for cancellations or rescheduling. Lessons cancelled with less than 48 hours notice may be charged at the full lesson rate so we can keep slots fair for all learners.',
  },
  {
    q: 'Do you provide theory test support?',
    a: 'Yes. All lesson packages include a structured theory test guide covering road signs and hazard perception. Kaz also integrates Highway Code scenarios directly into practical lessons.',
  },
  {
    q: 'How long does it take to pass my driving test?',
    a: 'Every learner progresses differently, though most learners benefit from 30–45 hours of professional tuition alongside private practice where possible. Our 20-hour intensive blocks help build momentum fast.',
  },
  {
    q: 'Do you cover both Manual and Automatic tuition?',
    a: 'Yes — manual lessons are £35/hour and automatic lessons are £36/hour, with block discounts of 5% on 10 hours and 10% on 20 hours.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept bank transfer and cash payments. You can speak directly with Kaz when confirming your booking to choose whichever option works best for you.',
  },
  {
    q: 'What happens if I am nervous before my first lesson?',
    a: 'Nervous learners are our speciality. We start on quiet residential streets around Sheffield or Rotherham with dual controls fitted, moving at a pace that keeps you relaxed and in control.',
  },
] as const;

export const TURNAROUND_GAP_MINUTES = 30;

export const SESSION_DURATION_OPTIONS = [
  { hours: 1 as const, label: '1 Hour', sublabel: 'Standard lesson' },
  { hours: 2 as const, label: '2 Hours', sublabel: 'Extended practice' },
  { hours: 3 as const, label: '3 Hours', sublabel: 'Intensive block' },
] as const;

export const LESSON_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
  '18:00',
] as const;
