export interface Scheme {
  id: string;
  name: string;
  provider: string;
  level: "central" | "state";
  state: string | null;
  education_levels: string[];
  eligibility: {
    categories?: string[];
    max_family_income_inr?: number;
    gender?: string;
    minority?: boolean;
    disability?: boolean;
    special_criteria?: string;
    [key: string]: unknown;
  };
  benefits: string;
  documents: string[];
  deadline: string | null;
  official_apply_url: string;
  source_url: string;
  last_verified: string;
  note?: string;
}

export type Status = "eligible" | "possibly_eligible" | "not_eligible";

export interface SchemeResult {
  scheme: Scheme;
  status: Status;
  reasons: string[];
  unknowns: string[];
  failures: string[];
  critic_flags: string[];
}

export interface ResearchResult {
  plan: { steps?: string[]; missing_questions?: string[] };
  counts: Record<Status, number>;
  eligible: SchemeResult[];
  possibly_eligible: SchemeResult[];
  not_eligible: SchemeResult[];
  document_checklist: string[];
  verification: {
    deadline_not_recorded?: { count: number; scheme_ids: string[]; note: string };
    exceptional_flags?: string[];
  };
  report_markdown?: string;
}

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8000";

export const STATES: Record<string, string> = {
  AP: "Andhra Pradesh",
  TG: "Telangana",
  KA: "Karnataka",
  KL: "Kerala",
  TN: "Tamil Nadu",
};

export const LEVELS: Record<string, string> = {
  class_11_12: "Class 11–12",
  diploma: "Diploma",
  undergraduate: "Undergraduate",
  postgraduate: "Postgraduate",
};

export function levelLabel(v: string): string {
  return LEVELS[v] ?? v.replace(/_/g, " ");
}

export function inr(n: number): string {
  return "₹" + n.toLocaleString("en-IN");
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
