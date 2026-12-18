import { useQuery } from "@tanstack/react-query";
import { Crown } from "lucide-react";
import type { ProfileEarnings } from "@shared/profileEarnings";
import { Button } from "@/components/ui/button";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function PlayerEarnings({ viewerId, playerId, canUpgrade, mlbRate, mlbRecord }: {
  viewerId: string; playerId: string; canUpgrade: boolean; mlbRate: string; mlbRecord?: string;
}) {
  const { data, isError, refetch } = useQuery<ProfileEarnings>({
    queryKey: ["/api/users", playerId, "earnings", viewerId],
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/users/${encodeURIComponent(playerId)}/earnings`, {
        signal, credentials: "include",
      });
      if (!response.ok) throw new Error("Unable to load earnings");
      return response.json();
    },
    staleTime: 30000, gcTime: 0, retry: false,
  });
  return (
    <section aria-label="Player earnings" className="space-y-3 pt-2">
      {data ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {[
            ["MLB Win Rate", `${mlbRate}%`, mlbRecord, "win-rate"],
            ["Monthly Residual Income", money.format(data.monthlyIncome), "From active referrals", "monthly-residual"],
            ["Monthly Prize Winnings", money.format(data.monthlyPrize), "This month", "monthly-prize"],
            ["YTD Prize Winnings", money.format(data.ytdPrize), `${data.year} total`, "ytd-prize"],
            ["Lifetime Prizes", money.format(data.lifetimePrize), "All prize winnings", "lifetime-prize"],
            ["Lifetime Referrals", money.format(data.lifetimeReferrals), "Completed bonuses", "lifetime-referrals"],
          ].map(([label, value, caption, id]) => (
            <div key={id} className="min-w-0 rounded-xl border border-border bg-card/30 p-3 sm:p-4">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
              <div className="my-1 font-mono text-xl font-bold text-primary [overflow-wrap:anywhere] sm:text-2xl" data-testid={`text-${id}`}>{value}</div>
              <div className="text-xs text-muted-foreground">{caption}</div>
            </div>
          ))}
          <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/30 bg-primary/10 p-4">
            <div>
              <h2 className="font-display font-bold">Lifetime earnings</h2>
              <p className="text-xs text-muted-foreground">Prizes and referral bonuses</p>
            </div>
            <strong className="font-mono text-2xl text-primary" data-testid="text-lifetime-total">{money.format(data.lifetimeTotal)}</strong>
          </div>
        </div>
      ) : isError ? (
        <p role="alert">Earnings unavailable. <button className="underline" onClick={() => refetch()}>Try again</button></p>
      ) : <p role="status" className="text-sm text-muted-foreground">Loading earnings…</p>}
      {canUpgrade && (
        <Button asChild className="w-full h-auto whitespace-normal py-3 font-bold" data-testid="profile-upgrade-legend">
          <a href="/membership#legend"><Crown size={17} /> Upgrade to Legend — $99/mo</a>
        </Button>
      )}
    </section>
  );
}
