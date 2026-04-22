import { useState } from "react";
import { Search, SlidersHorizontal, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ContentCard from "@/components/ContentCard";
import { useContentItems } from "@/hooks/use-content";

const types = ["all", "music", "art", "photography", "design"] as const;

const Marketplace = () => {
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState<string>("all");
  const { data: items, isLoading } = useContentItems(activeType, search);

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container">
        <h1 className="text-3xl font-bold mb-2">Marketplace</h1>
        <p className="text-muted-foreground mb-8">Discover and license verified creative content</p>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by title or tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-card border-border"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {types.map((t) => (
              <Button
                key={t}
                size="sm"
                variant={activeType === t ? "default" : "outline"}
                onClick={() => setActiveType(t)}
                className={activeType === t ? "bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"}
              >
                {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : items && items.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item) => (
              <ContentCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <SlidersHorizontal className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No content found matching your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;
