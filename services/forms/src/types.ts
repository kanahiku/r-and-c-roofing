export interface Env {
  DB: D1Database;
  /** Legacy fallback for sites not yet migrated to a dedicated binding. */
  TURNSTILE_SECRET: string;
  RESEND_API_KEY: string;
  /** Extra origins as JSON array or comma-separated list. */
  ALLOWED_ORIGINS?: string;
  /** Notify emails per site per UTC day. Extra leads still save. Default 20. */
  RESEND_DAILY_LIMIT?: string;
}

export interface SiteRow {
  slug: string;
  name: string;
  notify_email: string;
  from_email: string;
  from_name: string;
  allowed_origins: string;
  pdf_daily_limit: number | null;
}

export interface Submission {
  site: string;
  name: string;
  email: string;
  phone: string;
  street: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  message: string;
  website: string;
  turnstileToken: string;
}

export interface PdfSummary {
  site: string;
  email: string;
  pdf: string;
  filename: string;
  website: string;
  turnstileToken: string;
}

export interface ResendEmail {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  attachments?: { filename: string; content: string }[];
}

export interface QueuedLead extends Submission {
  leadId: string;
  siteName: string;
  notifyEmail: string;
  fromEmail: string;
  attempts: number;
}
