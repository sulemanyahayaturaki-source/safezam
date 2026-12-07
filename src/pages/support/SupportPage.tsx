import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, AlertTriangle, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { DemoNotice } from '../../components/common/DemoNotice';
import { SafeImage } from '../../components/common/SafeImage';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/StateViews';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ASSETS } from '../../data/demoData';
import { dataService } from '../../services/dataService';
import type { FeedbackCategory, SupportService } from '../../types/database';
import { formatServiceType } from '../../utils/format';
import { isValidEmail, safeHttpUrl } from '../../utils/validation';

const SEEKING_HELP_STEPS = [
  {
    step: '01',
    title: 'Acknowledge the concern early',
    body: 'Asking for help with medication or substance misuse is a practical health decision, not a sign of weakness. Earlier support leads to safer, faster recovery.',
  },
  {
    step: '02',
    title: 'Speak with a trusted person',
    body: 'Share what you are experiencing with a calm parent, older sibling, school guidance counselor, mentor, or licensed nurse so you do not carry the burden alone.',
  },
  {
    step: '03',
    title: 'Visit an accredited health facility',
    body: 'A qualified doctor or behavioral health clinician can evaluate physical health, discuss safe tapering when needed, and build a confidential care plan.',
  },
  {
    step: '04',
    title: 'Follow structured aftercare',
    body: 'Ongoing counseling, family encouragement, sleep routines, and constructive daily activities help protect recovery over the long term.',
  },
];

const FAMILY_GUIDANCE = [
  {
    title: 'Choose calm, private moments',
    body: 'Avoid confronting a loved one in public or while they appear distressed or intoxicated. Speak privately when emotions are settled.',
  },
  {
    title: 'Use caring, specific language',
    body: 'Describe observable changes ("I noticed you have been exhausted and missing lectures") rather than harsh labels or accusations.',
  },
  {
    title: 'Do not force abrupt unsupervised withdrawal',
    body: 'Stopping heavy sedatives or opioid painkillers suddenly without medical supervision can cause dangerous symptoms. Always seek professional advice first.',
  },
  {
    title: 'Protect the whole household',
    body: 'Set clear, steady boundaries, keep prescription medicines safely stored, and care for your own emotional wellbeing as a caregiver.',
  },
];

export function SupportPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [services, setServices] = useState<SupportService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Feedback form state
  const [senderName, setSenderName] = useState(profile?.full_name ?? '');
  const [senderEmail, setSenderEmail] = useState(profile?.email ?? '');
  const [category, setCategory] = useState<FeedbackCategory>('resource_update');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [fbError, setFbError] = useState<string | null>(null);
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbSuccess, setFbSuccess] = useState(false);

  const loadServices = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dataService.getSupportServices(false);
      setServices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load support services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadServices();
  }, []);

  useEffect(() => {
    if (profile) {
      setSenderName((prev) => prev || profile.full_name || '');
      setSenderEmail((prev) => prev || profile.email || '');
    }
  }, [profile]);

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFbError(null);
    setFbSuccess(false);

    if (senderEmail.trim() && !isValidEmail(senderEmail)) {
      setFbError('Please enter a valid email address or leave the email field blank.');
      return;
    }
    if (subject.trim().length < 3) {
      setFbError('Please provide a short subject (at least 3 characters).');
      return;
    }
    if (message.trim().length < 10) {
      setFbError('Please enter at least 10 characters in your message.');
      return;
    }

    setFbSubmitting(true);
    try {
      await dataService.submitFeedback({
        user_id: profile?.id ?? null,
        sender_name: senderName.trim() || null,
        sender_email: senderEmail.trim() || null,
        category,
        subject,
        message,
      });
      setSubject('');
      setMessage('');
      setFbSuccess(true);
      showToast('success', 'Feedback submitted', 'Thank you for helping improve SafeZam.');
    } catch (err) {
      setFbError(err instanceof Error ? err.message : 'Could not submit feedback.');
    } finally {
      setFbSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* Split Intro Header */}
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pb-12 border-b border-slate-200">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-sm font-medium text-[#166534]">Help &amp; Support</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight text-balance">
            Compassionate guidance for seeking care and supporting loved ones.
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Whether you are concerned about yourself, a student, or a family member in Zamfara
            State, safe support starts with calm, accurate steps. SafeZam strictly publishes only
            verified contact numbers and never fabricates helpline details.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/zamfara"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#166534] text-white text-sm font-medium hover:bg-[#14532D] whitespace-nowrap"
            >
              Browse Zamfara facilities
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href="#feedback"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-slate-300 text-slate-800 text-sm font-medium hover:bg-slate-50 whitespace-nowrap"
            >
              Submit verified resource
            </a>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border border-slate-200 h-full">
            <SafeImage
              src={ASSETS.articleFamilySupport}
              alt="A healthcare counselor speaking respectfully with a parent and young adult at a sunlit clinic desk"
              aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[300px]"
              className="w-full h-full object-cover"
              fallbackLabel="Respectful Healthcare Guidance"
              fallbackCategory="Help & Support"
            />
          </div>
        </div>
      </header>

      {/* Emergency Guidance */}
      <section className="mt-12 rounded-2xl bg-rose-50/70 border border-rose-200 p-6 sm:p-8">
        <div className="flex items-start gap-3.5">
          <AlertTriangle className="w-6 h-6 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Immediate medical emergency guidance
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
              SafeZam is an educational platform and cannot dispatch ambulances or handle medical
              emergencies. If someone is unresponsive, breathing slowly or gasping, having seizures,
              or experiencing severe chest pain or bluish lips:
            </p>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-sm text-slate-800">
              <li className="rounded-xl bg-white border border-rose-200 p-4">
                <span className="font-mono text-xs text-rose-700 block mb-1">Step 01</span>
                Stay with the person and get urgent transport to the nearest accredited hospital
                emergency department immediately.
              </li>
              <li className="rounded-xl bg-white border border-rose-200 p-4">
                <span className="font-mono text-xs text-rose-700 block mb-1">Step 02</span>
                If unconscious but breathing, gently place them on their side (recovery position) to
                keep their airway clear.
              </li>
              <li className="rounded-xl bg-white border border-rose-200 p-4">
                <span className="font-mono text-xs text-rose-700 block mb-1">Step 03</span>
                Tell the attending clinicians honestly what substance or medicine may have been
                taken so they can treat safely.
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* How to Seek Professional Help */}
      <section className="mt-16">
        <h2 className="text-2xl font-semibold text-slate-900">01. How to seek professional help</h2>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SEEKING_HELP_STEPS.map((item) => (
            <div key={item.step} className="pt-4 border-t border-slate-200">
              <p className="font-mono text-xs text-[#166534] tabular-nums">{item.step}</p>
              <h3 className="mt-2 text-base font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Guidance for Families */}
      <section className="mt-16 rounded-2xl bg-[#F0FDF4] border border-[#DCFCE7] p-6 sm:p-8 lg:p-10">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold text-slate-900">02. Guidance for families</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Calm, respectful family support makes a measurable difference in whether young people
            accept help early.
          </p>
        </div>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {FAMILY_GUIDANCE.map((item) => (
            <div key={item.title} className="rounded-xl bg-white border border-[#DCFCE7] p-5">
              <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Support Services Directory */}
      <section className="mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">03. Support services directory</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Verified public counseling lines and pathways managed by authorized administrators.
            </p>
          </div>
          <Link
            to="/zamfara"
            className="text-sm font-medium text-[#166534] hover:underline whitespace-nowrap"
          >
            View LGA health facilities →
          </Link>
        </div>

        <DemoNotice
          className="mt-5"
          title="Verification transparency"
          body="Phone numbers, email addresses, and operating hours are never invented. Demonstration slots below remain blank until an administrator verifies official public health contacts in Supabase."
        />

        <div className="mt-6">
          {loading ? (
            <LoadingState message="Loading support services..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadServices} />
          ) : services.length === 0 ? (
            <EmptyState
              title="No support services listed yet"
              description="Verified support services published by administrators will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {services.map((service) => {
                const validSite = safeHttpUrl(service.website_url);
                return (
                  <article
                    key={service.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-[#166534]">
                          {formatServiceType(service.service_type)}
                        </span>
                        {service.lga && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{service.lga} LGA</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className={service.is_verified ? 'text-[#166534] font-medium' : 'text-amber-700'}>
                          {service.is_verified ? 'Verified record' : 'Demonstration entry — pending verification'}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-lg font-semibold text-slate-900">{service.name}</h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        {service.description}
                      </p>

                      <dl className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs sm:text-sm">
                        <div>
                          <dt className="font-medium text-slate-800 inline">How to access: </dt>
                          <dd className="text-slate-600 inline">{service.how_to_access}</dd>
                        </div>
                        <div>
                          <dt className="font-medium text-slate-800 inline">Contact phone: </dt>
                          <dd className="text-slate-600 inline font-mono text-xs">
                            {service.contact_phone || 'Pending official verification'}
                          </dd>
                        </div>
                        {service.contact_email && (
                          <div>
                            <dt className="font-medium text-slate-800 inline">Email: </dt>
                            <dd className="text-slate-600 inline">{service.contact_email}</dd>
                          </div>
                        )}
                        <div>
                          <dt className="font-medium text-slate-800 inline">Availability: </dt>
                          <dd className="text-slate-600 inline">
                            {service.availability || 'Confirm directly with facility'}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {validSite && (
                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <a
                          href={validSite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#166534] hover:underline"
                        >
                          Official website
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Public Feedback & Resource Update Form */}
      <section id="feedback" className="mt-20 pt-14 border-t border-slate-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#166534]">Community input</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">
              Send feedback or recommend a verified Zamfara resource
            </h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Health workers, educators, students, and community leaders can submit verified
              facility details, suggest educational topics, or report outdated information.
              Submissions are reviewed privately by authorized SafeZam administrators.
            </p>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            {fbSuccess && (
              <div
                role="status"
                className="mb-5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-4 py-3 flex items-start gap-2.5 text-sm text-[#14532D]"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Your message was submitted for administrator review. Thank you.</span>
              </div>
            )}

            {fbError && (
              <div
                role="alert"
                className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-800"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{fbError}</span>
              </div>
            )}

            <form onSubmit={handleFeedbackSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fb-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Your name (optional)
                  </label>
                  <input
                    id="fb-name"
                    type="text"
                    maxLength={100}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Anonymous allowed"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#166534] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="fb-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Email (optional)
                  </label>
                  <input
                    id="fb-email"
                    type="email"
                    maxLength={140}
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="For follow-up only"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#166534] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fb-category" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Topic
                  </label>
                  <select
                    id="fb-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-[#166534] focus:outline-none"
                  >
                    <option value="resource_update">Verified facility / helpline update</option>
                    <option value="content">Educational topic suggestion</option>
                    <option value="partnership">School or community programme</option>
                    <option value="general">General feedback</option>
                    <option value="bug">Report a technical issue</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="fb-subject" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Subject
                  </label>
                  <input
                    id="fb-subject"
                    type="text"
                    required
                    maxLength={160}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief summary"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#166534] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="fb-message" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Message
                </label>
                <textarea
                  id="fb-message"
                  required
                  rows={4}
                  maxLength={4000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Include official source or LGA details when suggesting a health resource..."
                  className="w-full p-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#166534] focus:outline-none resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Do not submit urgent medical emergencies through this form.
                </p>
                <Button type="submit" loading={fbSubmitting}>
                  Submit feedback
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
