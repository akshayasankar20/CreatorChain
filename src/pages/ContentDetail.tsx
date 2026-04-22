import { useParams } from "react-router-dom";
import { Shield, Hash, Fingerprint, ExternalLink, ShieldCheck, Tag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useContentItem } from "@/hooks/use-content";

const typeIcons: Record<string, string> = {
  music: "🎵", art: "🎨", photography: "📷", design: "✏️",
};

const gradients = [
  "from-primary/30 to-accent/30",
  "from-secondary/30 to-primary/30",
  "from-accent/30 to-secondary/30",
  "from-primary/20 to-secondary/20",
];

const ContentDetail = () => {
  const { id } = useParams();
  const { data: item, isLoading } = useContentItem(id);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center text-muted-foreground">
        Content not found
      </div>
    );
  }

  const gradientIndex = item.id.charCodeAt(0) % gradients.length;

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container max-w-5xl">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className={`aspect-square rounded-xl bg-gradient-to-br ${gradients[gradientIndex]} flex items-center justify-center text-8xl border border-border`}>
            {item.thumbnail_url ? (
              <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover rounded-xl" />
            ) : (
              typeIcons[item.type]
            )}
          </div>

          <div className="space-y-6">
            <div>
              <Badge className="mb-3 bg-primary/20 text-primary border-0">{item.type}</Badge>
              <h1 className="text-3xl font-bold">{item.title}</h1>
              <p className="text-muted-foreground mt-2">{item.description}</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold">
                {item.profiles?.name?.[0] || "?"}
              </div>
              <div>
                <p className="font-medium flex items-center gap-1">
                  {item.profiles?.name || "Unknown"}
                  {item.profiles?.verified && <ShieldCheck className="h-4 w-4 text-primary" />}
                </p>
                <p className="text-xs text-muted-foreground">{item.profiles?.wallet_address || ""}</p>
              </div>
            </div>

            <Separator className="bg-border" />

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-muted-foreground text-xs">Price</p>
                <p className="font-bold text-primary text-lg">{Number(item.price)} ETH</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-muted-foreground text-xs">Royalty</p>
                <p className="font-bold text-lg">{Number(item.royalty_percent)}%</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-muted-foreground text-xs">Usage Count</p>
                <p className="font-bold text-lg">{item.usage_count ?? 0}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-muted-foreground text-xs">License</p>
                <p className="font-bold text-lg capitalize">{item.license.replace("-", " ")}</p>
              </div>
            </div>

            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90" size="lg">
              Purchase / License
            </Button>

            <Card className="bg-card border-border">
              <CardContent className="pt-6 space-y-3 text-sm">
                <h3 className="font-semibold flex items-center gap-2"><Shield className="h-4 w-4 text-primary" /> Verification Data</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Hash className="h-3 w-3" />
                    <span>SHA-256:</span>
                    <code className="text-xs bg-muted px-2 py-0.5 rounded">{item.sha256_hash}</code>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Fingerprint className="h-3 w-3" />
                    <span>{item.type === "music" ? "Audio FP:" : "pHash:"}</span>
                    <code className="text-xs bg-muted px-2 py-0.5 rounded">
                      {item.audio_fingerprint || item.phash || "N/A"}
                    </code>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <ExternalLink className="h-3 w-3" />
                    <span>IPFS:</span>
                    <code className="text-xs bg-muted px-2 py-0.5 rounded">{item.ipfs_cid || "N/A"}</code>
                  </div>
                </div>
                {item.minted_nft && (
                  <Badge className="bg-primary/10 text-primary border-0 gap-1">
                    <ShieldCheck className="h-3 w-3" /> NFT Minted
                  </Badge>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-2">
              {(item.tags ?? []).map((tag) => (
                <Badge key={tag} variant="outline" className="border-border text-muted-foreground gap-1">
                  <Tag className="h-3 w-3" />{tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentDetail;
