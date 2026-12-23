import type { RequestStatus } from "./format";

export type ShowcaseRequest = {
  ref: string;
  title: string;
  company: string;
  client: string;
  received: string;
  status: RequestStatus;
  summary: string;
  category: string;
  urgency: string;
  budget: string;
  message: string;
};

/** Requests shown on the home page. Same invented clients as supabase/seed.sql. */
export const SHOWCASE: ShowcaseRequest[] = [
  {
    ref: "REQ-0100",
    title: "Commercial lease review before Friday",
    company: "Hollis & Vane Bakery",
    client: "Marina Okafor",
    received: "3 h ago",
    status: "new",
    summary:
      "A bakery owner wants a fixed-fee review of a 5-year retail lease before signing on Friday; main worry is the personal guarantee clause.",
    category: "Contract review",
    urgency: "High",
    budget: "$800 – $1,500",
    message:
      "We are about to sign a five-year lease for our second shop and the landlord wants a personal guarantee from me. Could someone review the lease before Friday? A fixed fee would be ideal.",
  },
  {
    ref: "REQ-0105",
    title: "Exploring a franchise model",
    company: "Kettle & Key Cafés",
    client: "Ama Mensah",
    received: "6 h ago",
    status: "new",
    summary: "Owner of four cafés wants an exploratory conversation about whether franchising makes sense yet.",
    category: "Pricing & strategy",
    urgency: "Low",
    budget: "Not sure yet",
    message:
      "We run four cafés and are thinking about franchising. Is it too early? We would like an honest first conversation.",
  },
  {
    ref: "REQ-0102",
    title: "Brand refresh for three clinics",
    company: "Northbeam Dental",
    client: "Theo Lindqvist",
    received: "1 day ago",
    status: "in_review",
    summary: "A three-clinic dental group wants a brand refresh (logo, signage templates, booking page) starting in January.",
    category: "Brand & design",
    urgency: "Normal",
    budget: "$3,000 – $6,000",
    message:
      "Looking to refresh our brand for three clinics: logo tidy-up, signage templates and a new booking page. We would like to start in January.",
  },
  {
    ref: "REQ-0106",
    title: "One-page site with booking before opening",
    company: "Brandt Physio",
    client: "Lucas Brandt",
    received: "2 days ago",
    status: "awaiting_payment",
    summary: "A new physiotherapy practice needs a one-page site with booking before opening next month.",
    category: "Web & digital",
    urgency: "High",
    budget: "$800 – $1,500",
    message: "Need a simple one-page site for a new physio practice, with a booking link. Opening on the 15th of next month.",
  },
  {
    ref: "REQ-0103",
    title: "IP assignment clause for freelance agreement",
    company: "Saltmarsh Studio",
    client: "Priya Raman",
    received: "4 days ago",
    status: "payment_failed",
    summary: "A design studio needs an IP assignment clause added to its freelance agreement after client pushback.",
    category: "Contract review",
    urgency: "Normal",
    budget: "$300 – $800",
    message:
      "Our freelance agreement template needs a proper IP assignment clause. A client pushed back on ours last week.",
  },
  {
    ref: "REQ-0101",
    title: "Employment contract template update",
    company: "Hollis & Vane Bakery",
    client: "Marina Okafor",
    received: "9 days ago",
    status: "paid",
    summary: "Same bakery needs its 2021 employment contract template updated for three new hires at a second location.",
    category: "Employment",
    urgency: "Normal",
    budget: "$300 – $800",
    message:
      "We need our staff contracts updated for the new shop: two part-time bakers and a manager. Current template is from 2021.",
  },
];
