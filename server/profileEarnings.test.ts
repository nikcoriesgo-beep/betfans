import test from "node:test";
import assert from "node:assert/strict";
import { profileEarnings } from "./profileEarnings";

test("Pacific prize periods exclude reversals and do not count projected income as earned", () => {
  const prize = (amount: number, date: string, status = "wallet_credited") =>
    ({ amount, status, createdAt: new Date(date) });
  const summary = profileEarnings([
    prize(15.25, "2026-12-01T08:00:00Z"),
    prize(40, "2026-12-01T07:59:59Z"),
    prize(11, "2026-01-01T07:59:59Z"),
    prize(99, "2026-12-08T11:00:00Z", "reversed"),
  ], { monthlyIncome: 150, instantBonus: 50 }, new Date("2026-12-18T12:00:00Z"));
  assert.deepEqual(summary, {
    year: 2026, monthlyIncome: 150, monthlyPrize: 15.25, ytdPrize: 55.25,
    lifetimePrize: 66.25, lifetimeReferrals: 50, lifetimeTotal: 116.25,
  });
});
