import { Link } from "react-router-dom";
import { ArrowRight, Shield, Fingerprint, Coins, Music, Palette, Camera, PenTool } from "lucide-react";
import { Button } from "@/components/ui/button";
import ContentCard from "@/components/ContentCard";
import { useContentItems } from "@/hooks/use-content";
import heroBg from "@/assets/hero-bg.jpg";

const features = [
  { icon: Shield, title: "Verifiable Ownership", desc: "Every upload is hashed and minted as an NFT on-chain" },
  { icon: Fingerprint, title: "Duplicate Detection", desc: "SHA-256 + perceptual hashing catches copies & near-duplicates" },
  { icon: Coins, title: "Auto Royalties", desc: "Smart contracts split payments instantly on every transaction" },
];

const categories = [
  { icon: Music, label: "Music" },
  { icon: Palette, label: "Art" },
  { icon: Camera, label: "Photography" },
  { icon: PenTool, label: "Design" },
];

const Index = () => {
  const { data: items } = useContentItems();

  return (
    <div className="min-h-screen">
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBg} alt="" className="w-full h-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
        </div>
        <div className="container relative z-10 py-20">
          <div className="max-w-2xl space-y-6" style={{ animation: "slide-up 0.8s ease-out" }}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              Decentralized Creator Economy
            </div>
            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Own Your <span className="text-gradient">Creative</span> Work
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg">
              Upload, verify, and monetize your music, art, photography & design — with blockchain-backed ownership and automated royalties.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                <Link to="/marketplace">Explore Marketplace <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-border hover:bg-muted">
                <Link to="/upload">Start Creating</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 border-t border-border">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f) => (
              <div key={f.title} className="p-6 rounded-xl bg-surface border border-border hover:border-primary/30 transition-colors group">
                <f.icon className="h-10 w-10 text-primary mb-4 group-hover:animate-float" />
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container">
          <h2 className="text-2xl font-bold mb-8">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((c) => (
              <Link
                to={`/marketplace?type=${c.label.toLowerCase()}`}
                key={c.label}
                className="flex flex-col items-center gap-3 p-6 rounded-xl border border-border bg-card hover:border-primary/50 hover:glow-border transition-all"
              >
                <c.icon className="h-8 w-8 text-primary" />
                <span className="font-medium">{c.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 border-t border-border">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Featured Content</h2>
            <Link to="/marketplace" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(items ?? []).slice(0, 4).map((item) => (
              <ContentCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      <footer className="py-12 border-t border-border">
        <div className="container text-center text-sm text-muted-foreground">
          <span className="text-gradient font-bold">CreatorChain</span> — Decentralized Creator Economy Platform
        </div>
      </footer>
    </div>
  );
};

export default Index;
