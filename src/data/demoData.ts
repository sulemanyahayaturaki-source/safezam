import type {
  Article,
  AwarenessProgram,
  Category,
  DrugRisk,
  FeedbackItem,
  HealthFacility,
  PreventionTip,
  SubstanceOverview,
  SupportService,
} from '../types/database';

export const ASSETS = {
  hero: '/src/assets/images/hero_zamfara_youth_1796661887537.jpg',
  onboardingWelcome: '/src/assets/images/onboarding_welcome_1796661888141.jpg',
  onboardingLearn: '/src/assets/images/onboarding_learn_1796661890177.jpg',
  onboardingCommunity: '/src/assets/images/onboarding_community_1796661891554.jpg',
  articleYouthPeer: '/src/assets/images/article_youth_peer_1796661893638.jpg',
  articleFamilySupport: '/src/assets/images/article_family_support_1796661893897.jpg',
} as const;

export const DEMO_CATEGORIES: Category[] = [
  {
    id: 'cat-foundations',
    name: 'Foundations',
    slug: 'foundations',
    description: 'Clear introductions to substance misuse, dependence, and public health.',
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'cat-youth-schools',
    name: 'Youth & Schools',
    slug: 'youth-schools',
    description: 'Peer pressure, campus wellbeing, and student leadership.',
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'cat-family',
    name: 'Family & Parenting',
    slug: 'family-parenting',
    description: 'Constructive dialogue, early recognition, and compassionate support at home.',
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'cat-substances',
    name: 'Medication Safety',
    slug: 'medication-safety',
    description: 'Safe use of prescription medicines and dangers of non-medical misuse.',
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'cat-recovery',
    name: 'Recovery & Wellbeing',
    slug: 'recovery-wellbeing',
    description: 'Reducing stigma, building healthy routines, and seeking professional care.',
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-01-10T08:00:00Z',
  },
];

export const COMMON_SUBSTANCES_OVERVIEW: SubstanceOverview[] = [
  {
    id: 'sub-prescription-opioids',
    name: 'Non-medical prescription painkillers',
    categoryLabel: 'Central nervous system depressants / opioids',
    educationalNote:
      'Strong pain-relieving medications prescribed by licensed doctors can be helpful for specific medical conditions, but taking them without a prescription, in higher doses, or mixing them with other substances carries high risk of dependence and breathing failure.',
    commonRisks: ['Rapid physical dependence', 'Extreme drowsiness and slowed breathing', 'Life-threatening overdose'],
    preventionReminder: 'Only use prescription medicines dispensed by a qualified pharmacist under medical supervision.',
  },
  {
    id: 'sub-cough-syrups',
    name: 'Sedative & codeine-containing syrups',
    categoryLabel: 'Misused over-the-counter / restricted medicines',
    educationalNote:
      'Certain restricted cough mixtures and sedating syrups are sometimes misused for euphoria or escape from stress. Repeated misuse impairs judgment, damages vital organs, and disrupts memory and sleep.',
    commonRisks: ['Impaired coordination and memory', 'Severe fatigue and mood swings', 'Dependence and withdrawal symptoms'],
    preventionReminder: 'Follow dosage labels strictly and safely dispose of expired or unused liquid medicines.',
  },
  {
    id: 'sub-cannabis',
    name: 'Cannabis (marijuana)',
    categoryLabel: 'Psychoactive plant substance',
    educationalNote:
      'Regular use during adolescence and early adulthood—while the brain is still developing—can interfere with concentration, learning, motivation, and emotional regulation.',
    commonRisks: ['Reduced attention and academic decline', 'Anxiety, paranoia, or mood disturbances', 'Respiratory irritation when smoked'],
    preventionReminder: 'Protect developing focus with structured study habits, sports, and supportive peer groups.',
  },
  {
    id: 'sub-sedatives',
    name: 'Unprescribed tranquilizers & sleeping pills',
    categoryLabel: 'Sedatives / benzodiazepines',
    educationalNote:
      'Used legitimately for specific medical issues under strict monitoring, unprescribed sedatives can cause severe memory lapses, tolerance, and dangerous withdrawal if stopped abruptly.',
    commonRisks: ['Memory impairment and confusion', 'High accident risk', 'Medical risk during sudden withdrawal'],
    preventionReminder: 'Discuss persistent sleep trouble or anxiety with a licensed healthcare worker instead of self-medicating.',
  },
  {
    id: 'sub-inhalants',
    name: 'Inhalants & volatile solvents',
    categoryLabel: 'Household and industrial chemicals',
    educationalNote:
      'Breathing fumes from glues, fuels, thinners, or aerosols starves the body of oxygen and can cause irreversible damage to the brain, lungs, liver, and kidneys—even after short-term exposure.',
    commonRisks: ['Sudden oxygen deprivation', 'Neurological and vision harm', 'Severe organ toxicity'],
    preventionReminder: 'Store household solvents safely and seek immediate medical help if toxic fumes are inhaled.',
  },
  {
    id: 'sub-tobacco-alcohol',
    name: 'Tobacco, shisha & unregulated stimulants',
    categoryLabel: 'Nicotine, alcohol & stimulants',
    educationalNote:
      'Often treated casually, nicotine products, shisha, and unregulated energy-boosting pills still drive addiction, cardiovascular strain, sleep loss, and heightened stress.',
    commonRisks: ['Addiction and elevated heart rate', 'Chronic lung and cardiovascular illness', 'Gateway to heavier substance misuse'],
    preventionReminder: 'Healthy rest, hydration, and balanced nutrition sustain energy safely without dependency.',
  },
];

export const CONTRIBUTING_FACTORS = [
  {
    title: 'Peer pressure and desire to belong',
    description:
      'Young people often face subtle or direct encouragement from friends who claim a substance will help them relax, fit in, or stay awake for exams.',
  },
  {
    title: 'Unaddressed stress and emotional hardship',
    description:
      'Grief, displacement, family conflict, or anxiety without healthy coping outlets can lead individuals to search for temporary relief through self-medication.',
  },
  {
    title: 'Curiosity and misinformation',
    description:
      'Myths circulating online or in peer groups can downplay the addictive potential of misused prescription pills or herbal mixtures.',
  },
  {
    title: 'Limited structured youth engagement',
    description:
      'Long periods of unemployment, idleness, or lack of recreational, vocational, and mentoring opportunities can increase vulnerability.',
  },
  {
    title: 'Easy access to unregulated medicines',
    description:
      'Purchasing unprescribed tablets or syrups from unlicensed street vendors exposes communities to unsafe doses and counterfeit products.',
  },
  {
    title: 'Stigma delaying early support',
    description:
      'When people fear harsh judgment instead of compassionate guidance, they often hide early warning signs until dependence deepens.',
  },
];

export const DEMO_ARTICLES: Article[] = [
  {
    id: 'art-understanding-drug-abuse',
    category_id: 'cat-foundations',
    title: 'Understanding Drug Abuse: Facts Without Stigma',
    slug: 'understanding-drug-abuse-facts-without-stigma',
    summary:
      'A clear, respectful introduction to the difference between safe medical treatment, substance misuse, and dependence—and why prevention matters for every Zamfara household.',
    content: `Drug abuse—also referred to by public health specialists as substance misuse—occurs when a person uses an illegal substance or takes a legal, prescribed, or over-the-counter medication in a way other than recommended by a qualified healthcare professional. This includes taking higher doses than instructed, using someone else’s prescription, or taking medicines solely to alter mood or escape stress.

Understanding this distinction is important. Medicines prescribed by licensed doctors and dispensed by registered pharmacists save lives every day. Misuse begins when substances are used without proper medical guidance, exposing the body and brain to unpredictable harm.

Why does dependence happen?
Repeated substance misuse gradually changes how the brain responds to stress, sleep, motivation, and reward. Over time, a person may need larger amounts to feel the same effect (tolerance) and experience physical or emotional discomfort when trying to stop (withdrawal). This is why the World Health Organization and national health bodies recognize substance use disorder as a treatable health condition—not simply a moral failure.

Replacing stigma with informed action
In tight-knit communities across Zamfara State, strong family ties and mutual respect are powerful protective assets. However, fear of shame can sometimes prevent young people and parents from speaking up early. When families, schools, and community leaders respond with accurate knowledge and calm compassion, early prevention works far better and individuals are far more likely to seek professional care before crisis strikes.

Practical takeaways for readers
Never share prescribed tablets or syrups with friends or relatives. Verify health advice with qualified healthcare staff rather than hearsay. Most importantly, keep open, respectful conversations alive at home and in school so young people feel safe asking questions.`,
    cover_image_url: ASSETS.hero,
    author_name: 'SafeZam Editorial Team',
    reading_time_minutes: 5,
    language: 'en',
    is_featured: true,
    is_demo: true,
    status: 'published',
    published_at: '2026-02-12T09:00:00Z',
    created_by: null,
    created_at: '2026-02-12T09:00:00Z',
    updated_at: '2026-02-12T09:00:00Z',
  },
  {
    id: 'art-peer-pressure-students',
    category_id: 'cat-youth-schools',
    title: 'Standing Strong Against Peer Pressure in School and Campus',
    slug: 'standing-strong-against-peer-pressure-in-school',
    summary:
      'Practical, calm ways secondary school and tertiary students can say no confidently, protect their friendships, and focus on long-term goals.',
    content: `Transitioning through secondary school, college, or university brings independence, new friendships, and higher academic expectations. For many students, it is also the first time someone they know offers them an unprescribed tablet to "stay awake for exams" or a mixture to "forget worries."

Preparing your response before a pressured moment makes saying no far easier. You do not need to lecture anyone or start an argument to protect your health.

Calm refusal techniques that work
Keep it direct and steady: a simple "No, thank you—I do not take those" works better than a long apology. Use your priorities as a natural anchor, such as "I have morning reading tomorrow" or "I promised my family I would take care of my health." Suggest an alternative activity like grabbing a drink of water, heading to the study hall, or playing football. If someone keeps pushing after you refuse, exit the setting calmly—real friends respect your boundaries.

The myth of exam-night stimulants
A common misconception among students is that unprescribed pills improve exam performance. In reality, chemically forced wakefulness reduces memory consolidation, increases anxiety, causes heart palpitations, and leaves students exhausted when recalling answers. Consistent study blocks, revision groups, hydration, and regular sleep consistently produce better academic outcomes.

Choosing your circle intentionally
Join school health clubs, debate societies, community sports, religious study circles, or vocational workshops. Surrounding yourself with peers who share constructive ambitions dramatically lowers daily exposure to substance misuse.`,
    cover_image_url: ASSETS.articleYouthPeer,
    author_name: 'SafeZam Youth Desk',
    reading_time_minutes: 4,
    language: 'en',
    is_featured: true,
    is_demo: true,
    status: 'published',
    published_at: '2026-02-18T10:30:00Z',
    created_by: null,
    created_at: '2026-02-18T10:30:00Z',
    updated_at: '2026-02-18T10:30:00Z',
  },
  {
    id: 'art-supporting-loved-one',
    category_id: 'cat-family',
    title: 'How Families Can Start a Calm, Supportive Conversation',
    slug: 'how-families-can-start-a-supportive-conversation',
    summary:
      'Guidance for parents, guardians, and older siblings on noticing changes early, speaking with care, and encouraging professional health evaluation.',
    content: `When a parent or guardian suspects a young person may be experimenting with substances, fear and anger are natural first emotions. Yet shouting, public shaming, or harsh isolation often pushes the young person further away and deeper into secrecy.

Approaching the conversation constructively
Choose a quiet, private time when both of you are calm and the person is not visibly distressed or intoxicated. Lead with care and specific observations rather than labels. For example, say "I noticed you have been missing classes and seem very tired lately, and I care about your wellbeing" instead of accusing them with harsh names.

Listen more than you speak
Give your family member space to explain what pressures they are facing—whether academic stress, loneliness, grief, or difficult friendships. Listening does not mean approving unsafe behavior; it means building the trust needed to solve the problem together.

Setting healthy boundaries alongside care
Supportive families combine warmth with clear, consistent household expectations. Store any household prescription medicines securely, know who your children spend time with, and involve trusted mentors or licensed healthcare workers early.

When to seek professional help
If someone shows repeated inability to cut back, severe mood shifts, withdrawal symptoms, or physical distress, consult a qualified doctor, nurse, or counselor at an accredited health facility. Do not attempt forceful or unsupervised sudden detoxification for heavy sedative or opioid dependence without medical advice.`,
    cover_image_url: ASSETS.articleFamilySupport,
    author_name: 'SafeZam Family Guidance Group',
    reading_time_minutes: 6,
    language: 'en',
    is_featured: true,
    is_demo: true,
    status: 'published',
    published_at: '2026-02-24T11:00:00Z',
    created_by: null,
    created_at: '2026-02-24T11:00:00Z',
    updated_at: '2026-02-24T11:00:00Z',
  },
  {
    id: 'art-safe-medication-habits',
    category_id: 'cat-substances',
    title: 'Five Safe Medication Habits Every Household Should Practice',
    slug: 'five-safe-medication-habits-for-households',
    summary:
      'Why buying only from licensed pharmacies, checking dosages, and safely storing prescription drugs protects children and teenagers at home.',
    content: `Safe drug abuse prevention starts with everyday medicine cabinets. Around the world, misuse frequently involves leftover prescription painkillers, sedatives, or cough syrups purchased without guidance.

1. Use licensed pharmacies and health facilities
Avoid buying loose, unlabeled, or unsealed tablets from unauthorized street vendors. Counterfeit or degraded medicines can contain dangerous dosages or unexpected substances.

2. Never share prescriptions
A medicine dosage calculated for one adult’s body weight and diagnosis can seriously harm another adult or teenager.

3. Check labels and complete instructions
Read dosage amounts, frequency, and warnings carefully. If any instruction is unclear, ask the pharmacist or nurse before leaving the clinic.

4. Store medicines safely out of reach
Keep strong painkillers, sleeping pills, and syrups in a locked or high dry cabinet away from children and guests, and keep track of quantities.

5. Dispose of expired or leftover medicine properly
Ask your nearest licensed pharmacy or primary health centre for guidance on safe disposal rather than leaving unused strong medicines accessible at home.`,
    cover_image_url: null,
    author_name: 'SafeZam Editorial Team',
    reading_time_minutes: 3,
    language: 'en',
    is_featured: false,
    is_demo: true,
    status: 'published',
    published_at: '2026-03-01T08:30:00Z',
    created_by: null,
    created_at: '2026-03-01T08:30:00Z',
    updated_at: '2026-03-01T08:30:00Z',
  },
  {
    id: 'art-community-mentorship-zamfara',
    category_id: 'cat-recovery',
    title: 'Healthy Routines, Skills, and Community Mentorship in Recovery',
    slug: 'healthy-routines-skills-and-community-mentorship',
    summary:
      'How structured daily habits, vocational skills, physical activity, and respectful community inclusion help sustain long-term health and SDG 3 goals.',
    content: `Prevention and recovery are not just about what someone says no to—they are about what a person says yes to every day. When young people have purposeful work, supportive mentors, and safe places to gather, resilience grows naturally.

The pillars of everyday wellbeing
Consistent sleep schedules, regular physical movement, balanced meals, prayer or quiet reflection, and steady friendships create emotional balance. Even small daily commitments—attending a morning study group, learning tailoring, carpentry, farming innovation, or digital literacy—restore confidence and direction.

The role of educators and community leaders
Teachers, ward heads, youth coordinators, and faith leaders across Zamfara State hold trusted voices. Hosting respectful awareness sessions that focus on practical life skills, mental wellbeing, and referrals to qualified health facilities helps build lasting protection far beyond one-day speeches.

Recovery is a gradual journey
Just like managing other long-term health conditions, recovery requires patience, medical follow-up when needed, and encouragement from family and peers. Treating recovering youth with dignity strengthens the entire community.`,
    cover_image_url: null,
    author_name: 'SafeZam Community Desk',
    reading_time_minutes: 5,
    language: 'en',
    is_featured: false,
    is_demo: true,
    status: 'published',
    published_at: '2026-03-06T09:15:00Z',
    created_by: null,
    created_at: '2026-03-06T09:15:00Z',
    updated_at: '2026-03-06T09:15:00Z',
  },
];

export const DEMO_RISKS: DrugRisk[] = [
  {
    id: 'risk-organs',
    title: 'Organ, heart, and respiratory harm',
    category: 'physical',
    severity: 'critical',
    summary: 'Repeated substance misuse places severe strain on the liver, kidneys, heart, and lungs.',
    details:
      'High doses of unprescribed painkillers or sedatives can slow breathing to dangerous levels. Smoking substances or inhaling solvents damages lung tissue and blood vessels, while counterfeit tablets can trigger sudden liver or kidney toxicity.',
    examples: ['Slowed or shallow breathing', 'Irregular heartbeat and high blood pressure', 'Liver and kidney strain'],
    display_order: 1,
    is_published: true,
    is_demo: true,
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-01-15T08:00:00Z',
  },
  {
    id: 'risk-overdose',
    title: 'Tolerance, dependence, and overdose risk',
    category: 'physical',
    severity: 'critical',
    summary: 'Mixing substances or taking unknown street doses dramatically increases medical emergencies.',
    details:
      'As the body adapts to a substance, a person requires larger amounts to feel the same effect. Combining sedatives, alcohol, or opioid painkillers multiplies the risk of unconsciousness, seizures, or fatal overdose.',
    examples: ['Unresponsiveness or collapse', 'Seizures and severe dehydration', 'Dangerous withdrawal without supervision'],
    display_order: 2,
    is_published: true,
    is_demo: true,
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-01-15T08:00:00Z',
  },
  {
    id: 'risk-mental-health',
    title: 'Anxiety, depression, and memory disruption',
    category: 'mental',
    severity: 'high',
    summary: 'Substance misuse alters developing brain chemistry linked to mood, sleep, and judgment.',
    details:
      'While some turn to substances hoping to relieve stress, ongoing misuse deepens anxiety, irritability, persistent sadness, sleep disorders, and in some cases confusion or hallucinations.',
    examples: ['Persistent anxiety or panic', 'Severe insomnia and fatigue', 'Difficulty remembering or making decisions'],
    display_order: 3,
    is_published: true,
    is_demo: true,
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-01-15T08:00:00Z',
  },
  {
    id: 'risk-impulse',
    title: 'Impaired decision-making and risk-taking',
    category: 'mental',
    severity: 'high',
    summary: 'Intoxication lowers judgment, raising exposure to road accidents and avoidable injuries.',
    details:
      'Psychoactive substances slow reaction times and distort risk perception, increasing the likelihood of motorcycle or road crashes, falls, and impulsive actions that individuals later regret.',
    examples: ['Delayed reaction times', 'Road and workplace accidents', 'Heightened irritability or conflict'],
    display_order: 4,
    is_published: true,
    is_demo: true,
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-01-15T08:00:00Z',
  },
  {
    id: 'risk-social-strain',
    title: 'Strained family trust and social isolation',
    category: 'social',
    severity: 'high',
    summary: 'Secrecy around substance use can distance individuals from caring relatives and positive peers.',
    details:
      'As dependence grows, people often withdraw from family gatherings, sports, and community activities, creating tension at home and increasing loneliness.',
    examples: ['Withdrawal from family meals and elders', 'Frequent conflicts over honesty or curfew', 'Loss of supportive friendships'],
    display_order: 5,
    is_published: true,
    is_demo: true,
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-01-15T08:00:00Z',
  },
  {
    id: 'risk-education',
    title: 'Academic decline and interrupted schooling',
    category: 'educational',
    severity: 'high',
    summary: 'Reduced concentration, fatigue, and absenteeism threaten exams and long-term opportunities.',
    details:
      'Regular substance misuse directly undermines working memory, classroom engagement, and study discipline—leading to falling grades, missed examinations, or dropping out of school or apprenticeship.',
    examples: ['Repeated truancy or late attendance', 'Sharp drop in assignment quality', 'Loss of interest in scholarships or skills'],
    display_order: 6,
    is_published: true,
    is_demo: true,
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-01-15T08:00:00Z',
  },
  {
    id: 'risk-economic',
    title: 'Household financial strain and lost livelihood',
    category: 'economic',
    severity: 'moderate',
    summary: 'Ongoing spending on substances drains personal savings, family income, and productivity.',
    details:
      'Funds needed for food, school fees, healthcare, or small business capital are diverted toward sustaining misuse. Illness or absenteeism also reduces employment stability for young workers.',
    examples: ['Unexplained borrowing or debt', 'Selling personal tools or books', 'Missed workdays and healthcare costs'],
    display_order: 7,
    is_published: true,
    is_demo: true,
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-01-15T08:00:00Z',
  },
  {
    id: 'risk-warning-behavioral',
    title: 'Early behavioral and physical warning signs',
    category: 'warning_signs',
    severity: 'moderate',
    summary: 'Recognizing sudden patterns early enables gentle, supportive intervention before harm grows.',
    details:
      'A single sign does not automatically prove substance misuse—illness, stress, or fatigue can look similar. Always observe patterns thoughtfully and initiate a private, respectful conversation or medical check-up.',
    examples: [
      'Sudden change in sleep or appetite',
      'Bloodshot eyes, slurred speech, or unusual drowsiness',
      'Unexplained drop in school attendance or hygiene',
      'Frequent secrecy or sudden shift in social circle',
    ],
    display_order: 8,
    is_published: true,
    is_demo: true,
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-01-15T08:00:00Z',
  },
];

export const DEMO_PREVENTION_TIPS: PreventionTip[] = [
  {
    id: 'tip-refusal',
    title: 'Prepare a calm, clear way to say no',
    audience: 'youth',
    category: 'refusal_skills',
    summary: 'Knowing what to say ahead of time removes hesitation when friends offer unprescribed pills or mixtures.',
    action_steps: [
      'Keep your answer short: "No thanks, I do not use that."',
      'Change the topic or suggest a healthy alternative right away.',
      'Step away calmly if someone continues pressuring you.',
    ],
    is_featured: true,
    is_published: true,
    is_demo: true,
    display_order: 1,
    created_at: '2026-01-20T08:00:00Z',
    updated_at: '2026-01-20T08:00:00Z',
  },
  {
    id: 'tip-study-rhythm',
    title: 'Build natural energy during exam weeks',
    audience: 'students',
    category: 'school_life',
    summary: 'Replace risky late-night stimulants with consistent revision blocks, proper sleep, and peer study groups.',
    action_steps: [
      'Break reading into focused 45-minute sessions with 10-minute stretches.',
      'Aim for 7 to 8 hours of sleep so your brain retains what you read.',
      'Drink clean water and eat balanced meals instead of relying on pills.',
    ],
    is_featured: true,
    is_published: true,
    is_demo: true,
    display_order: 2,
    created_at: '2026-01-20T08:00:00Z',
    updated_at: '2026-01-20T08:00:00Z',
  },
  {
    id: 'tip-family-dialogue',
    title: 'Hold regular, judgment-free check-ins at home',
    audience: 'families',
    category: 'family_support',
    summary: 'Warm everyday conversations make it far more likely that teenagers share pressures before turning to substances.',
    action_steps: [
      'Ask open questions about school, friendships, and daily challenges.',
      'Listen calmly before correcting or advising.',
      'Store household prescription medications safely and account for refills.',
    ],
    is_featured: true,
    is_published: true,
    is_demo: true,
    display_order: 3,
    created_at: '2026-01-20T08:00:00Z',
    updated_at: '2026-01-20T08:00:00Z',
  },
  {
    id: 'tip-healthy-stress',
    title: 'Practice healthy outlets for stress and sadness',
    audience: 'youth',
    category: 'mental_wellbeing',
    summary: 'Difficult days happen to everyone; safe coping routines build real strength without dependency.',
    action_steps: [
      'Go for a brisk walk, join football, or exercise with friends.',
      'Write down worries in a notebook or talk with a trusted elder or counselor.',
      'Use quiet breathing exercises or reflection during anxious moments.',
    ],
    is_featured: true,
    is_published: true,
    is_demo: true,
    display_order: 4,
    created_at: '2026-01-20T08:00:00Z',
    updated_at: '2026-01-20T08:00:00Z',
  },
  {
    id: 'tip-safe-activities',
    title: 'Invest free time in skills and community groups',
    audience: 'community',
    category: 'healthy_habits',
    summary: 'Purposeful hobbies, vocational training, and mentorship reduce boredom and build lasting independence.',
    action_steps: [
      'Join a school health club, library group, or youth sports team.',
      'Explore practical trades, digital skills, farming innovation, or tutoring.',
      'Volunteer in neighbourhood cleanliness or peer awareness activities.',
    ],
    is_featured: false,
    is_published: true,
    is_demo: true,
    display_order: 5,
    created_at: '2026-01-20T08:00:00Z',
    updated_at: '2026-01-20T08:00:00Z',
  },
  {
    id: 'tip-educators',
    title: 'Create respectful school prevention clubs',
    audience: 'educators',
    category: 'school_life',
    summary: 'Educators can guide students early through factual lessons, mentorship, and confidential referral pathways.',
    action_steps: [
      'Focus classroom talks on accurate health facts rather than fear tactics.',
      'Establish clear, confidential ways students can speak to a guidance counselor.',
      'Partner with parents early when attendance or wellbeing shifts.',
    ],
    is_featured: false,
    is_published: true,
    is_demo: true,
    display_order: 6,
    created_at: '2026-01-20T08:00:00Z',
    updated_at: '2026-01-20T08:00:00Z',
  },
];

/**
 * IMPORTANT: All demonstration support services below strictly avoid inventing
 * phone numbers, email addresses, or fabricated operational claims. Administrators
 * replace these with verified public records in Supabase before official launch.
 */
export const DEMO_SUPPORT_SERVICES: SupportService[] = [
  {
    id: 'sup-primary-clinic',
    name: 'Public Hospital Outpatient & Mental Health Consultation',
    service_type: 'counseling',
    description:
      'Licensed doctors, nurses, and behavioral health staff at accredited public hospitals can assess substance-related health concerns confidentially and coordinate safe care.',
    how_to_access:
      'Visit the general outpatient desk at the nearest accredited public hospital in your LGA and request a confidential consultation regarding stress or medication misuse.',
    contact_phone: null,
    contact_email: null,
    website_url: null,
    availability: 'Hours pending official facility verification',
    lga: 'Gusau',
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-25T08:00:00Z',
    updated_at: '2026-01-25T08:00:00Z',
  },
  {
    id: 'sup-helpline-placeholder',
    name: 'Verified National / State Drug Counseling Helpline Slot',
    service_type: 'helpline',
    description:
      'Reserved directory entry for officially confirmed toll-free drug counseling and crisis support lines in Nigeria and Zamfara State once verified by SafeZam administrators.',
    how_to_access:
      'Contact details are intentionally omitted until verified directly with the relevant public health or drug control authority.',
    contact_phone: null,
    contact_email: null,
    website_url: null,
    availability: 'Schedule pending official verification',
    lga: null,
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-25T08:00:00Z',
    updated_at: '2026-01-25T08:00:00Z',
  },
  {
    id: 'sup-family-desk',
    name: 'School Guidance & Family Counseling Pathway',
    service_type: 'family_support',
    description:
      'Secondary schools and tertiary institutions with guidance counselors offer first-line listening, student welfare support, and coordination with parents and health staff.',
    how_to_access:
      'Students or guardians may schedule a private meeting with the school guidance counselor, dean of student affairs, or campus clinic nurse.',
    contact_phone: null,
    contact_email: null,
    website_url: null,
    availability: 'Academic term hours (confirm locally)',
    lga: 'Kaura Namoda',
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-25T08:00:00Z',
    updated_at: '2026-01-25T08:00:00Z',
  },
  {
    id: 'sup-rehab-referral',
    name: 'Structured Recovery & Rehabilitation Referral Pathway',
    service_type: 'rehabilitation',
    description:
      'For moderate to severe dependence, safe medically supervised recovery plans are coordinated through accredited tertiary hospitals and licensed rehabilitation providers.',
    how_to_access:
      'Request an official referral letter from a licensed physician or State Ministry of Health focal desk to confirm accreditation before enrolling.',
    contact_phone: null,
    contact_email: null,
    website_url: null,
    availability: 'Referral details pending verification',
    lga: 'Talata Mafara',
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-25T08:00:00Z',
    updated_at: '2026-01-25T08:00:00Z',
  },
];

/**
 * IMPORTANT: All facility records below are clearly flagged as demonstration entries
 * (`is_demo: true`, `is_verified: false`) without fabricated street numbers or phone numbers.
 */
export const DEMO_HEALTH_FACILITIES: HealthFacility[] = [
  {
    id: 'fac-gusau-tertiary',
    name: 'Federal / Specialist Referral Hospital Listing (Gusau)',
    facility_type: 'hospital',
    lga: 'Gusau',
    zone: 'Central',
    address: null,
    services_offered: ['General outpatient care', 'Emergency stabilization', 'Medical referrals'],
    contact_phone: null,
    operating_hours: 'Pending official verification',
    latitude: null,
    longitude: null,
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-28T08:00:00Z',
  },
  {
    id: 'fac-gusau-counseling',
    name: 'Community Youth Health & Counseling Desk (Gusau)',
    facility_type: 'counseling_centre',
    lga: 'Gusau',
    zone: 'Central',
    address: null,
    services_offered: ['Confidential listening', 'Family guidance', 'Health literacy'],
    contact_phone: null,
    operating_hours: 'Pending official verification',
    latitude: null,
    longitude: null,
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-28T08:00:00Z',
  },
  {
    id: 'fac-kaura-general',
    name: 'Public Hospital Listing (Kaura Namoda)',
    facility_type: 'hospital',
    lga: 'Kaura Namoda',
    zone: 'North',
    address: null,
    services_offered: ['Primary medical assessment', 'Emergency response', 'Health referrals'],
    contact_phone: null,
    operating_hours: 'Pending official verification',
    latitude: null,
    longitude: null,
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-28T08:00:00Z',
  },
  {
    id: 'fac-talata-hospital',
    name: 'Public Hospital Listing (Talata Mafara)',
    facility_type: 'hospital',
    lga: 'Talata Mafara',
    zone: 'West',
    address: null,
    services_offered: ['Outpatient care', 'Basic counseling referral', 'Community health education'],
    contact_phone: null,
    operating_hours: 'Pending official verification',
    latitude: null,
    longitude: null,
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-28T08:00:00Z',
  },
  {
    id: 'fac-bungudu-phc',
    name: 'Primary Health Centre Listing (Bungudu)',
    facility_type: 'primary_health_centre',
    lga: 'Bungudu',
    zone: 'Central',
    address: null,
    services_offered: ['First-contact health advice', 'Family health support', 'Hospital referrals'],
    contact_phone: null,
    operating_hours: 'Pending official verification',
    latitude: null,
    longitude: null,
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-28T08:00:00Z',
  },
  {
    id: 'fac-tsafe-phc',
    name: 'Primary Health Centre Listing (Tsafe)',
    facility_type: 'primary_health_centre',
    lga: 'Tsafe',
    zone: 'Central',
    address: null,
    services_offered: ['Community health outreach', 'Initial medical screening', 'Referrals'],
    contact_phone: null,
    operating_hours: 'Pending official verification',
    latitude: null,
    longitude: null,
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-28T08:00:00Z',
  },
  {
    id: 'fac-anka-clinic',
    name: 'Community Health Facility Listing (Anka)',
    facility_type: 'community_clinic',
    lga: 'Anka',
    zone: 'West',
    address: null,
    services_offered: ['General health consultation', 'Preventive education', 'Referral pathway'],
    contact_phone: null,
    operating_hours: 'Pending official verification',
    latitude: null,
    longitude: null,
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-28T08:00:00Z',
  },
  {
    id: 'fac-gummi-phc',
    name: 'Primary Health Centre Listing (Gummi)',
    facility_type: 'primary_health_centre',
    lga: 'Gummi',
    zone: 'West',
    address: null,
    services_offered: ['Outpatient assessment', 'Medication safety education', 'Referral desk'],
    contact_phone: null,
    operating_hours: 'Pending official verification',
    latitude: null,
    longitude: null,
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-28T08:00:00Z',
  },
  {
    id: 'fac-shinkafi-clinic',
    name: 'Community Health Facility Listing (Shinkafi)',
    facility_type: 'community_clinic',
    lga: 'Shinkafi',
    zone: 'North',
    address: null,
    services_offered: ['Primary health guidance', 'Youth wellness education', 'Referrals'],
    contact_phone: null,
    operating_hours: 'Pending official verification',
    latitude: null,
    longitude: null,
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-28T08:00:00Z',
  },
  {
    id: 'fac-zurmi-phc',
    name: 'Primary Health Centre Listing (Zurmi)',
    facility_type: 'primary_health_centre',
    lga: 'Zurmi',
    zone: 'North',
    address: null,
    services_offered: ['First-line care', 'Family consultation', 'Medical referrals'],
    contact_phone: null,
    operating_hours: 'Pending official verification',
    latitude: null,
    longitude: null,
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-01-28T08:00:00Z',
    updated_at: '2026-01-28T08:00:00Z',
  },
];

export const DEMO_AWARENESS_PROGRAMS: AwarenessProgram[] = [
  {
    id: 'prog-school-dialogue',
    title: 'Secondary School Drug-Free Peer Dialogue (Sample Programme)',
    organizer: 'Demonstration Listing — Local School Health Initiative',
    lga: 'Gusau',
    target_audience: 'Secondary school students and guidance counselors',
    schedule_info: 'Schedule pending official organizer confirmation',
    description:
      'Interactive classroom sessions covering refusal skills, exam stress management, and myth-busting around unprescribed medicines.',
    location_note: 'Participating school halls (Gusau LGA)',
    status: 'upcoming',
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-02-01T08:00:00Z',
    updated_at: '2026-02-01T08:00:00Z',
  },
  {
    id: 'prog-parent-forum',
    title: 'Parents & Guardians Early Prevention Forum (Sample Programme)',
    organizer: 'Demonstration Listing — Community Family Network',
    lga: 'Kaura Namoda',
    target_audience: 'Parents, guardians, and ward leaders',
    schedule_info: 'Schedule pending official organizer confirmation',
    description:
      'Respectful bilingual forum helping families recognize early behavioral changes, store household medicines safely, and seek care without stigma.',
    location_note: 'Community town hall (Kaura Namoda LGA)',
    status: 'ongoing',
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-02-05T08:00:00Z',
    updated_at: '2026-02-05T08:00:00Z',
  },
  {
    id: 'prog-campus-wellness',
    title: 'Youth Wellness, Sports & Skills Outreach (Sample Programme)',
    organizer: 'Demonstration Listing — Zamfara Youth Health Circle',
    lga: 'Talata Mafara',
    target_audience: 'Tertiary students and young adults',
    schedule_info: 'Schedule pending official organizer confirmation',
    description:
      'Weekend awareness gathering combining sports, vocational mentorship, and open Q&A sessions on healthy stress coping.',
    location_note: 'Community field & civic venue (Talata Mafara LGA)',
    status: 'upcoming',
    is_verified: false,
    is_demo: true,
    is_published: true,
    created_at: '2026-02-09T08:00:00Z',
    updated_at: '2026-02-09T08:00:00Z',
  },
];

export const DEMO_FEEDBACK: FeedbackItem[] = [
  {
    id: 'fb-sample-1',
    user_id: null,
    sender_name: 'Sample Educator Submission',
    sender_email: null,
    category: 'resource_update',
    subject: 'Sample entry: Request to verify secondary school club guide',
    message:
      'This is a demonstration feedback item showing how community educators and families can suggest verified Zamfara State resources for administrator review.',
    status: 'new',
    admin_notes: null,
    created_at: '2026-02-20T14:10:00Z',
    updated_at: '2026-02-20T14:10:00Z',
  },
];
