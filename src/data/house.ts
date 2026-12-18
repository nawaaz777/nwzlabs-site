/**
 * Public facts for NWZ Labs and Fireroom.
 * Prices, the sample week, and the WhatsApp messages are the published ones.
 * Dollar amounts are fixed guides, not a live exchange rate.
 */

export const sampleUrl =
  "https://wa.me/27764620412?text=Hi%20Nawaaz%2C%20please%20send%20me%20the%20Fireroom%20one-page%20sample%20report.";

export const callUrl =
  "https://wa.me/27764620412?text=Hi%20Nawaaz%2C%20I%27d%20like%20to%20book%20a%2015-minute%20Fireroom%20call.";

export const whatsappUrl = "https://wa.me/27764620412";

export const email = "info@nwzgroup.com";
export const phoneDisplay = "+27 76 462 0412";
export const phoneTel = "+27764620412";

export const address = {
  street: "328 Moonstone Street",
  suburb: "Laudium",
  city: "Pretoria",
  country: "South Africa",
};

export const updated = "18 December 2026";

export const setup = { zar: "R10,000", usd: "US$565" };
export const monthly = { zar: "R3,700", usd: "US$210" };

export const sampleWeek = "Week ending 11 December";

export const ledger = [
  { id: "sales", label: "Sales", value: "R412,300" },
  { id: "in", label: "Cash in", value: "R368,900" },
  { id: "out", label: "Cash out", value: "R301,450" },
] as const;

export const moments = [
  {
    id: "in",
    label: "Cash in this week",
    lines: ["in"],
    ask: "How much cash came in this week?",
    reply: "For the week ending 11 December, R368,900 came in.",
  },
  {
    id: "flow",
    label: "Cash in and out",
    lines: ["in", "out"],
    ask: "How much cash came in and went out this week?",
    reply:
      "For the week ending 11 December, R368,900 came in and R301,450 went out.",
  },
  {
    id: "sales",
    label: "Sales this week",
    lines: ["sales"],
    ask: "What were sales this week?",
    reply: "Sales for the week ending 11 December were R412,300.",
  },
] as const;

export const nav = [
  { href: "/#fireroom", label: "Fireroom" },
  { href: "/#the-week", label: "The week" },
  { href: "/#the-house", label: "The house" },
  { href: "/#figures", label: "Figures" },
  { href: "/#questions", label: "Questions" },
] as const;

export const papers = [
  { href: "/terms/", label: "Terms" },
  { href: "/refunds/", label: "Refunds" },
  { href: "/privacy/", label: "Privacy" },
  { href: "/business/", label: "Business details" },
  { href: "/contact/", label: "Contact" },
] as const;

export function samePath(left: string, right: string) {
  const tidy = (value: string) =>
    value.length > 1 && value.endsWith("/") ? value.slice(0, -1) : value;
  return tidy(left) === tidy(right);
}
