/** Limits and types shared by the review form, the API and the admin panel. */
export const reviewLimits = {
  name: 60,
  minQuote: 20,
  maxQuote: 600,
  before: 1,
  after: 3,
  /** Per photo after the browser has resized it. Four of these fit in one request on Vercel (4.5 MB). */
  photoBytes: 1_000_000,
} as const;

export type PublicReview = {
  id: string;
  name: string;
  service: string;
  rating: number;
  quote: string;
  /** Month and year of a client's own review; empty for reviews the owner typed in. */
  date: string;
  before: string;
  after: string[];
  /** Sent in by a client through the website and approved by the owner. */
  fromClient: boolean;
};
