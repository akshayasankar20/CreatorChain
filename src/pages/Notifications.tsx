import { Bell, DollarSign, Eye, Settings, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useNotifications } from "@/hooks/use-dashboard";

const typeIcons = {
  usage: Eye,
  payment: DollarSign,
  system: Settings,
};

const Notifications = () => {
  const { data: notifications, isLoading } = useNotifications();

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container max-w-2xl">
        <h1 className="text-3xl font-bold mb-2">Notifications</h1>
        <p className="text-muted-foreground mb-8">Stay updated on your content activity</p>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (notifications ?? []).length === 0 ? (
          <p className="text-center py-12 text-muted-foreground">No notifications yet.</p>
        ) : (
          <div className="space-y-3">
            {(notifications ?? []).map((n) => {
              const Icon = typeIcons[n.type as keyof typeof typeIcons] ?? Settings;
              return (
                <div
                  key={n.id}
                  className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${
                    n.read ? "border-border bg-card" : "border-primary/30 bg-primary/5"
                  }`}
                >
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
                    n.read ? "bg-muted" : "bg-primary/10"
                  }`}>
                    <Icon className={`h-5 w-5 ${n.read ? "text-muted-foreground" : "text-primary"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${n.read ? "text-muted-foreground" : "text-foreground"}`}>{n.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{new Date(n.created_at).toLocaleDateString()}</p>
                  </div>
                  {!n.read && <Badge className="bg-primary/20 text-primary border-0 text-[10px] shrink-0">New</Badge>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
