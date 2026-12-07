export type UserRole = 'user' | 'admin';

export type ContentStatus = 'draft' | 'published' | 'archived';

export type RiskCategory =
  | 'physical'
  | 'mental'
  | 'social'
  | 'educational'
  | 'economic'
  | 'warning_signs';

export type SeverityLevel = 'moderate' | 'high' | 'critical';

export type SupportServiceType =
  | 'helpline'
  | 'counseling'
  | 'emergency'
  | 'family_support'
  | 'youth_centre'
  | 'rehabilitation';

export type FacilityType =
  | 'hospital'
  | 'primary_health_centre'
  | 'rehabilitation_centre'
  | 'counseling_centre'
  | 'community_clinic';

export type FeedbackCategory = 'general' | 'content' | 'resource_update' | 'bug' | 'partnership';

export type FeedbackStatus = 'new' | 'reviewed' | 'resolved';

export type LanguageCode = 'en' | 'ha';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  lga: string | null;
  community_role: string | null;
  preferred_language: LanguageCode;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Article {
  id: string;
  category_id: string | null;
  title: string;
  slug: string;
  summary: string;
  content: string;
  cover_image_url: string | null;
  author_name: string;
  reading_time_minutes: number;
  language: LanguageCode;
  is_featured: boolean;
  is_demo: boolean;
  status: ContentStatus;
  published_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  category?: Category | null;
}

export interface DrugRisk {
  id: string;
  title: string;
  category: RiskCategory;
  severity: SeverityLevel;
  summary: string;
  details: string;
  examples: string[];
  display_order: number;
  is_published: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface PreventionTip {
  id: string;
  title: string;
  audience: 'youth' | 'students' | 'families' | 'educators' | 'community';
  category: 'refusal_skills' | 'healthy_habits' | 'family_support' | 'school_life' | 'mental_wellbeing';
  summary: string;
  action_steps: string[];
  is_featured: boolean;
  is_published: boolean;
  is_demo: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface SupportService {
  id: string;
  name: string;
  service_type: SupportServiceType;
  description: string;
  how_to_access: string;
  contact_phone: string | null;
  contact_email: string | null;
  website_url: string | null;
  availability: string | null;
  lga: string | null;
  is_verified: boolean;
  is_demo: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface HealthFacility {
  id: string;
  name: string;
  facility_type: FacilityType;
  lga: string;
  zone: 'Central' | 'North' | 'West';
  address: string | null;
  services_offered: string[];
  contact_phone: string | null;
  operating_hours: string | null;
  latitude: number | null;
  longitude: number | null;
  is_verified: boolean;
  is_demo: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface AwarenessProgram {
  id: string;
  title: string;
  organizer: string;
  lga: string;
  target_audience: string;
  schedule_info: string;
  description: string;
  location_note: string | null;
  status: 'upcoming' | 'ongoing' | 'completed';
  is_verified: boolean;
  is_demo: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  article_id: string;
  created_at: string;
  article?: Article;
}

export interface FeedbackItem {
  id: string;
  user_id: string | null;
  sender_name: string | null;
  sender_email: string | null;
  category: FeedbackCategory;
  subject: string;
  message: string;
  status: FeedbackStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubstanceOverview {
  id: string;
  name: string;
  categoryLabel: string;
  educationalNote: string;
  commonRisks: string[];
  preventionReminder: string;
}
