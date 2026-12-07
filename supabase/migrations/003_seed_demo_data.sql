-- ============================================================================
-- SafeZam — Initial Demonstration Seed Data
-- Note: All facility, service, and programme rows are explicitly flagged
-- is_demo = true, is_verified = false, with NULL contact details until
-- officially verified by SafeZam administrators.
-- ============================================================================

insert into public.categories (name, slug, description)
values
  ('Foundations', 'foundations', 'Clear introductions to substance misuse, dependence, and public health.'),
  ('Youth & Schools', 'youth-schools', 'Peer pressure, campus wellbeing, and student leadership.'),
  ('Family & Parenting', 'family-parenting', 'Constructive dialogue, early recognition, and compassionate support at home.'),
  ('Medication Safety', 'medication-safety', 'Safe use of prescription medicines and dangers of non-medical misuse.'),
  ('Recovery & Wellbeing', 'recovery-wellbeing', 'Reducing stigma, building healthy routines, and seeking professional care.')
on conflict (slug) do nothing;

insert into public.articles (
  category_id, title, slug, summary, content, author_name,
  reading_time_minutes, language, is_featured, is_demo, status, published_at
)
select
  c.id,
  'Understanding Drug Abuse: Facts Without Stigma',
  'understanding-drug-abuse-facts-without-stigma',
  'A clear, respectful introduction to the difference between safe medical treatment, substance misuse, and dependence—and why prevention matters for every Zamfara household.',
  'Drug abuse—also referred to as substance misuse—occurs when a person uses an illegal substance or takes a prescribed or over-the-counter medication in a way other than recommended by a qualified healthcare professional.' || E'\n\n' ||
  'Understanding this distinction protects households. Medicines prescribed by licensed doctors and dispensed by registered pharmacists save lives every day. Misuse begins when substances are taken without proper medical guidance.' || E'\n\n' ||
  'Repeated misuse alters how the brain manages stress, motivation, and sleep. Public health agencies recognize substance use disorder as a treatable health condition. Replacing stigma with calm, accurate knowledge encourages early support across communities in Zamfara State.',
  'SafeZam Editorial Team',
  5,
  'en',
  true,
  true,
  'published',
  timezone('utc', now())
from public.categories c
where c.slug = 'foundations'
on conflict (slug) do nothing;

insert into public.articles (
  category_id, title, slug, summary, content, author_name,
  reading_time_minutes, language, is_featured, is_demo, status, published_at
)
select
  c.id,
  'Standing Strong Against Peer Pressure in School and Campus',
  'standing-strong-against-peer-pressure-in-school',
  'Practical, calm ways secondary school and tertiary students can say no confidently, protect their friendships, and focus on long-term goals.',
  'Preparing your response before a pressured moment makes saying no far easier. You do not need to lecture anyone or start an argument to protect your health.' || E'\n\n' ||
  'Keep refusals simple and steady: "No, thank you—I do not take those." Use your study schedule or health goals as an anchor, suggest an alternative activity, and step away calmly if pressure continues.' || E'\n\n' ||
  'During exams, unprescribed stimulants impair memory consolidation and leave students exhausted. Consistent revision blocks, hydration, peer study groups, and regular sleep consistently lead to stronger academic outcomes.',
  'SafeZam Youth Desk',
  4,
  'en',
  true,
  true,
  'published',
  timezone('utc', now())
from public.categories c
where c.slug = 'youth-schools'
on conflict (slug) do nothing;

insert into public.drug_risks (title, category, severity, summary, details, examples, display_order, is_published, is_demo)
values
  (
    'Organ, heart, and respiratory harm',
    'physical',
    'critical',
    'Repeated substance misuse places severe strain on the liver, kidneys, heart, and lungs.',
    'High doses of unprescribed painkillers or sedatives can slow breathing to dangerous levels. Smoking substances or inhaling solvents damages lung tissue and blood vessels.',
    array['Slowed or shallow breathing', 'Irregular heartbeat', 'Liver and kidney strain'],
    1, true, true
  ),
  (
    'Anxiety, depression, and memory disruption',
    'mental',
    'high',
    'Substance misuse alters developing brain chemistry linked to mood, sleep, and judgment.',
    'Ongoing misuse deepens anxiety, irritability, persistent sadness, sleep disorders, and difficulty concentrating in school or work.',
    array['Persistent anxiety', 'Severe insomnia and fatigue', 'Memory impairment'],
    2, true, true
  ),
  (
    'Strained family trust and social isolation',
    'social',
    'high',
    'Secrecy around substance use can distance individuals from caring relatives and positive peers.',
    'As dependence grows, people often withdraw from family gatherings, sports, and community activities, creating tension at home.',
    array['Withdrawal from family routines', 'Frequent conflicts over honesty', 'Loss of supportive friendships'],
    3, true, true
  ),
  (
    'Academic decline and interrupted schooling',
    'educational',
    'high',
    'Reduced concentration, fatigue, and absenteeism threaten exams and long-term opportunities.',
    'Regular substance misuse undermines working memory, classroom engagement, and study discipline.',
    array['Repeated truancy', 'Drop in assignment quality', 'Interrupted apprenticeship or schooling'],
    4, true, true
  ),
  (
    'Household financial strain and lost livelihood',
    'economic',
    'moderate',
    'Ongoing spending on substances drains personal savings, family income, and productivity.',
    'Funds intended for food, school fees, healthcare, or trade capital are diverted toward sustaining misuse.',
    array['Unexplained borrowing or debt', 'Missed workdays', 'Avoidable medical expenses'],
    5, true, true
  ),
  (
    'Early behavioral and physical warning signs',
    'warning_signs',
    'moderate',
    'Recognizing sudden patterns early enables gentle, supportive intervention before harm grows.',
    'A single sign does not prove substance misuse—illness or stress can look similar. Always initiate a calm, private conversation or medical evaluation.',
    array['Sudden shift in sleep or appetite', 'Unusual drowsiness or bloodshot eyes', 'Secrecy or sudden change in peer group'],
    6, true, true
  );

insert into public.prevention_tips (title, audience, category, summary, action_steps, is_featured, is_published, is_demo, display_order)
values
  (
    'Prepare a calm, clear way to say no',
    'youth',
    'refusal_skills',
    'Knowing what to say ahead of time removes hesitation when friends offer unprescribed pills or mixtures.',
    array['Keep your answer short and steady.', 'Suggest a healthy alternative right away.', 'Step away calmly if pressure continues.'],
    true, true, true, 1
  ),
  (
    'Build natural energy during exam weeks',
    'students',
    'school_life',
    'Replace risky late-night stimulants with consistent revision blocks, proper sleep, and peer study groups.',
    array['Study in 45-minute focused blocks with breaks.', 'Aim for 7 to 8 hours of sleep nightly.', 'Stay hydrated with clean water and balanced meals.'],
    true, true, true, 2
  ),
  (
    'Hold regular, judgment-free check-ins at home',
    'families',
    'family_support',
    'Warm everyday conversations make it far more likely that teenagers share pressures early.',
    array['Ask open questions about school and friendships.', 'Listen calmly before advising.', 'Store household prescription medicines safely.'],
    true, true, true, 3
  );

insert into public.support_services (name, service_type, description, how_to_access, availability, lga, is_verified, is_demo, is_published)
values
  (
    'Public Hospital Outpatient & Mental Health Consultation',
    'counseling',
    'Licensed doctors and nurses at accredited public hospitals assess substance-related concerns confidentially.',
    'Visit the general outpatient desk at your nearest accredited public hospital and request a confidential consultation.',
    'Hours pending official verification',
    'Gusau',
    false, true, true
  ),
  (
    'Verified National / State Drug Counseling Helpline Slot',
    'helpline',
    'Reserved directory slot for officially confirmed toll-free drug counseling lines once verified by administrators.',
    'Contact details are intentionally omitted until verified directly with the relevant authority.',
    'Pending official verification',
    null,
    false, true, true
  );

insert into public.health_facilities (name, facility_type, lga, zone, services_offered, operating_hours, is_verified, is_demo, is_published)
values
  ('Federal / Specialist Referral Hospital Listing (Gusau)', 'hospital', 'Gusau', 'Central', array['General outpatient care', 'Emergency stabilization', 'Medical referrals'], 'Pending official verification', false, true, true),
  ('Public Hospital Listing (Kaura Namoda)', 'hospital', 'Kaura Namoda', 'North', array['Primary medical assessment', 'Emergency response', 'Health referrals'], 'Pending official verification', false, true, true),
  ('Public Hospital Listing (Talata Mafara)', 'hospital', 'Talata Mafara', 'West', array['Outpatient care', 'Basic counseling referral', 'Community health education'], 'Pending official verification', false, true, true);

insert into public.awareness_programs (title, organizer, lga, target_audience, schedule_info, description, location_note, status, is_verified, is_demo, is_published)
values
  (
    'Secondary School Drug-Free Peer Dialogue (Sample Programme)',
    'Demonstration Listing — Local School Health Initiative',
    'Gusau',
    'Secondary school students and guidance counselors',
    'Schedule pending official confirmation',
    'Interactive classroom sessions covering refusal skills, exam stress management, and medication safety.',
    'Participating school halls (Gusau LGA)',
    'upcoming', false, true, true
  );

-- To promote an authorized account to administrator after they sign up:
-- update public.profiles set role = 'admin' where email = 'authorized-admin@example.org';
