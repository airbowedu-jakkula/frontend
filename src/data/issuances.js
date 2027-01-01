import { annualCounts, februaryCounts } from "./issuanceCounts";

// State Department NIV detail tables, India nationality row (worldwide).
const root = "https://travel.state.gov/content/dam/visas/Statistics/";
export const annual = annualCounts.map(row => ({
  ...row, label: "FY " + row.year,
  url: root + "Non-Immigrant-Statistics/NIVDetailTables/FY" + (row.year % 100) + "NIVDetailTable.pdf",
}));

// Table XVIII, all nonimmigrant classes at the five posts in India.
export const postTotals = [
  { label: "FY 2022", total: 123786 + 104868 + 42750 + 126707 + 236559 },
  { label: "FY 2023", total: 315247 + 168049 + 38596 + 345003 + 278567 },
  { label: "FY 2024", total: 326081 + 176425 + 49370 + 252346 + 308287 },
];
export const postSource = root + "AnnualReports/FY2024AnnualReport/Table%20XVIII.pdf";

// Monthly NIV by post and class, summed across Chennai, Hyderabad, Kolkata, Mumbai and New Delhi.
// These monthly observations are never used to compute fiscal-year totals.
export const latestMonth = februaryCounts.map(row => ({
  ...row, label: "Feb " + row.year,
  url: root + "Non-Immigrant-Statistics/MonthlyNIVIssuances/FEBRUARY%20" + row.year + "%20-%20NIV%20Issuances%20by%20Post%20and%20Visa%20Class.pdf",
}));
