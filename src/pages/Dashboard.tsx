import { TrendingUp, DollarSign, Eye, FileCheck, ArrowUpRight, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useProfile, useMyContent, useMyTransactions } from "@/hooks/use-dashboard";

const Dashboard = () => {
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: myContent } = useMyContent();
  const { data: transactions } = useMyTransactions();

  if (profileLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center text-muted-foreground">
        <p>Please sign in to view your dashboard.</p>
      </div>
    );
  }

  const totalUsage = (myContent ?? []).reduce((s, c) => s + (c.usage_count ?? 0), 0);
  const contentCount = (myContent ?? []).length;
  const avgRoyalty = contentCount > 0
    ? ((myContent ?? []).reduce((s, c) => s + Number(c.royalty_percent), 0) / contentCount).toFixed(1)
    : "0";

  const stats = [
    { label: "Total Earnings", value: `${Number(profile.total_earnings ?? 0)} ETH`, icon: DollarSign, change: "" },
    { label: "Content Pieces", value: contentCount, icon: FileCheck, change: "" },
    { label: "Total Usage", value: totalUsage, icon: Eye, change: "" },
    { label: "Avg. Royalty", value: `${avgRoyalty}%`, icon: TrendingUp, change: "" },
  ];

  // Build earnings chart from transactions
  const earningsMap = new Map<string, number>();
  (transactions ?? []).forEach((tx) => {
    const month = new Date(tx.created_at).toLocaleString("default", { month: "short" });
    earningsMap.set(month, (earningsMap.get(month) ?? 0) + Number(tx.creator_share));
  });
  const earningsData = Array.from(earningsMap.entries()).map(([month, earnings]) => ({ month, earnings }));

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Creator Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {profile.name || "Creator"}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s) => (
            <Card key={s.label} className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <s.icon className="h-5 w-5 text-primary" />
                  {s.change && (
                    <span className="text-xs text-primary flex items-center gap-0.5">
                      <ArrowUpRight className="h-3 w-3" />{s.change}
                    </span>
                  )}
                </div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {earningsData.length > 0 && (
          <Card className="bg-card border-border mb-8">
            <CardHeader>
              <CardTitle className="text-lg">Earnings Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={earningsData}>
                  <defs>
                    <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(187 100% 50%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(187 100% 50%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 30% 18%)" />
                  <XAxis dataKey="month" stroke="hsl(215 20% 55%)" fontSize={12} />
                  <YAxis stroke="hsl(215 20% 55%)" fontSize={12} tickFormatter={(v) => `${v} ETH`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(222 41% 10%)", border: "1px solid hsl(222 30% 18%)", borderRadius: "8px", color: "hsl(210 40% 96%)" }}
                    formatter={(v: number) => [`${v} ETH`, "Earnings"]}
                  />
                  <Area type="monotone" dataKey="earnings" stroke="hsl(187 100% 50%)" fill="url(#colorEarnings)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg">Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            {(transactions ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No transactions yet.</p>
            ) : (
              <div className="space-y-3">
                {(transactions ?? []).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div>
                      <p className="font-medium text-sm">{tx.content_items?.title ?? "Unknown"}</p>
                      <p className="text-xs text-muted-foreground">{new Date(tx.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary text-sm">+{Number(tx.creator_share)} ETH</p>
                      <Badge variant="outline" className="text-[10px] border-border text-muted-foreground">
                        {tx.type}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
