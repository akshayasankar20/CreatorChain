import { Link } from "react-router-dom";
import { Heart, Eye, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ContentWithCreator } from "@/hooks/use-content";

const typeColors: Record<string, string> = {
  music: "bg-primary/20 text-primary",
  art: "bg-accent/20 text-accent",
  photography: "bg-secondary/20 text-secondary",
  design: "bg-muted text-muted-foreground",
};

const typeIcons: Record<string, string> = {
  music: "🎵",
  art: "🎨",
  photography: "📷",
  design: "✏️",
};

const gradients = [
  "from-primary/40 to-accent/40",
  "from-secondary/40 to-primary/40",
  "from-accent/40 to-secondary/40",
  "from-primary/30 to-secondary/30",
];

const ContentCard = ({ item }: { item: ContentWithCreator }) => {
  const gradientIndex = item.id.charCodeAt(0) % gradients.length;

  return (
    <Link to={`/content/${item.id}`} className="group block">
      <div className="rounded-xl border border-border bg-card overflow-hidden transition-all duration-300 hover:border-primary/50 hover:glow-border">
        {item.thumbnail_url ? (
          <div className="aspect-square relative overflow-hidden">
            <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover" />
            <div className="absolute top-3 left-3">
              <Badge className={`${typeColors[item.type]} border-0 text-xs`}>{item.type}</Badge>
            </div>
            {item.minted_nft && (
              <div className="absolute top-3 right-3">
                <ShieldCheck className="h-5 w-5 text-primary drop-shadow-lg" />
              </div>
            )}
          </div>
        ) : (
          <div className={`aspect-square bg-gradient-to-br ${gradients[gradientIndex]} relative overflow-hidden`}>
            <div className="absolute inset-0 flex items-center justify-center text-5xl opacity-30 group-hover:opacity-50 transition-opacity">
              {typeIcons[item.type]}
            </div>
            <div className="absolute top-3 left-3">
              <Badge className={`${typeColors[item.type]} border-0 text-xs`}>{item.type}</Badge>
            </div>
            {item.minted_nft && (
              <div className="absolute top-3 right-3">
                <ShieldCheck className="h-5 w-5 text-primary drop-shadow-lg" />
              </div>
            )}
          </div>
        )}

        <div className="p-4 space-y-2">
          <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
            {item.title}
          </h3>
          <p className="text-xs text-muted-foreground truncate">{item.profiles?.name || "Unknown"}</p>
          <div className="flex items-center justify-between pt-1">
            <span className="text-sm font-bold text-primary">{Number(item.price)} ETH</span>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{item.usage_count ?? 0}</span>
              <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{Math.floor((item.usage_count ?? 0) * 0.6)}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ContentCard;
