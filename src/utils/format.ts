import type {
  FacilityType,
  RiskCategory,
  SeverityLevel,
  SupportServiceType,
} from '../types/database';

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return 'Unpublished';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatRiskCategory(category: RiskCategory): string {
  const map: Record<RiskCategory, string> = {
    physical: 'Physical Health',
    mental: 'Mental Health',
    social: 'Social Impact',
    educational: 'Education',
    economic: 'Economic Impact',
    warning_signs: 'Warning Signs',
  };
  return map[category];
}

export function formatSeverity(severity: SeverityLevel): string {
  const map: Record<SeverityLevel, string> = {
    moderate: 'Moderate concern',
    high: 'High concern',
    critical: 'Critical health risk',
  };
  return map[severity];
}

export function formatFacilityType(type: FacilityType): string {
  const map: Record<FacilityType, string> = {
    hospital: 'General & Specialist Hospital',
    primary_health_centre: 'Primary Health Centre',
    rehabilitation_centre: 'Rehabilitation Centre',
    counseling_centre: 'Counseling Centre',
    community_clinic: 'Community Clinic',
  };
  return map[type];
}

export function formatServiceType(type: SupportServiceType): string {
  const map: Record<SupportServiceType, string> = {
    helpline: 'Support Line',
    counseling: 'Counseling',
    emergency: 'Emergency Guidance',
    family_support: 'Family Support',
    youth_centre: 'Youth Outreach',
    rehabilitation: 'Recovery & Care',
  };
  return map[type];
}

export function splitParagraphs(content: string): string[] {
  return content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}
