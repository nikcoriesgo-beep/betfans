import type { ProfileEarnings } from "@shared/profileEarnings";

const pacificMonth = new Intl.DateTimeFormat("en-CA", {
  year: "numeric", month: "2-digit", timeZone: "America/Los_Angeles",
});

export function profileEarnings(
  payouts: { amount: number; status: string | null; createdAt: Date | null }[],
  referrals: { monthlyIncome: number; instantBonus: number },
  now = new Date(),
): ProfileEarnings {
  const month = pacificMonth.format(now);
  const year = Number(month.slice(0, 4));
  let monthly = 0, ytd = 0, lifetime = 0;
  for (const payout of payouts) {
    if (payout.status === "reversed") continue;
    const cents = Math.round(payout.amount * 100);
    lifetime += cents;
    if (!payout.createdAt) continue;
    const awarded = pacificMonth.format(payout.createdAt);
    if (awarded === month) monthly += cents;
    if (awarded.slice(0, 4) === month.slice(0, 4)) ytd += cents;
  }
  const bonuses = Math.round(referrals.instantBonus * 100);
  return {
    year, monthlyIncome: referrals.monthlyIncome,
    monthlyPrize: monthly / 100, ytdPrize: ytd / 100,
    lifetimePrize: lifetime / 100, lifetimeReferrals: bonuses / 100,
    lifetimeTotal: (lifetime + bonuses) / 100,
  };
}
