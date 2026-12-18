export type IncidentCategory =
  | "TECHNICAL"
  | "BILLING"
  | "ACCESS"
  | "HR_QUERY"
  | "COMPLAINT";

export type IncidentStatus = "OPEN" | "CLOSED" | "DISCARDED";

export type InvalidReasonKey =
  | "invalid_ticket_id"
  | "duplicate_ticket_id"
  | "invalid_date"
  | "missing_client_company"
  | "invalid_category"
  | "invalid_description"
  | "invalid_agent_id"
  | "invalid_status"
  | "invalid_email"
  | "closed_without_score"
  | "invalid_score";

export type InvalidReasonCounts = Record<InvalidReasonKey, number>;
export type CategoryCounts = Record<IncidentCategory, number>;
export type CategoryPercentages = Record<IncidentCategory, number | null>;
export type StatusCounts = Record<IncidentStatus, number>;
export type StatusPercentages = Record<IncidentStatus, number | null>;

export type ScoreDistribution = {
  score_1: number;
  score_2: number;
  score_3: number;
  score_4: number;
  score_5: number;
};

export type AnalysisResponse = {
  total_records: number;
  valid_records: number;
  invalid_records: number;
  invalid_reasons: InvalidReasonCounts;
  categories: CategoryCounts;
  category_percentages: CategoryPercentages;
  statuses: StatusCounts;
  status_percentages: StatusPercentages;
  scored_tickets: number;
  score_distribution: ScoreDistribution;
  average_score: number | null;
};

export type APIErrorResponse = {
  detail: string;
};
