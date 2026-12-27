export type SalaryRange = { min: number; max: number };

/** Liste isteğinde gelen kısa ilan bilgisi. */
export type JobSummary = {
  id: number;
  title: string;
  company: string;
  city: string;
  workType: string;
  postedAt: string;
  salaryRange: SalaryRange | null;
};

/** Detay isteğinde gelen tam ilan bilgisi. */
export type JobDetail = JobSummary & {
  description: string;
  requirements: string[];
};

export type JobsPage = {
  items: JobSummary[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasNext: boolean;
};
