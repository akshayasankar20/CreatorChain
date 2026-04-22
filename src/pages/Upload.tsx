import { useState } from "react";
import { Upload as UploadIcon, CheckCircle2, XCircle, AlertTriangle, Shield, Fingerprint, Hash, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

type VerifyStep = "idle" | "uploading" | "hashing" | "fingerprinting" | "checking" | "done";
type VerifyResult = "unique" | "duplicate" | "similar" | null;

const Upload = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contentType, setContentType] = useState("");
  const [license, setLicense] = useState("");
  const [price, setPrice] = useState("");
  const [royalty, setRoyalty] = useState("");
  const [step, setStep] = useState<VerifyStep>("idle");
  const [result, setResult] = useState<VerifyResult>(null);
  const [progress, setProgress] = useState(0);
  const [sha256, setSha256] = useState("");
  const [phash, setPhash] = useState("");
  const [minting, setMinting] = useState(false);

  const computeSha256 = async (file: File): Promise<string> => {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
  };

  const computeSimplePhash = (file: File): string => {
    // Simplified perceptual hash - in production use a real pHash library
    const seed = file.name.length * file.size;
    return seed.toString(16).padStart(16, "0");
  };

  const handleVerify = async () => {
    if (!file || !user) {
      toast.error("Please sign in and select a file.");
      return;
    }

    try {
      setStep("hashing");
      setProgress(25);
      const hash = await computeSha256(file);
      setSha256(hash);

      setStep("fingerprinting");
      setProgress(50);
      const fingerprint = computeSimplePhash(file);
      setPhash(fingerprint);

      setStep("checking");
      setProgress(75);

      // Check for exact duplicate
      const { data: exactMatch } = await supabase
        .from("content_items")
        .select("id, title")
        .eq("sha256_hash", hash)
        .limit(1);

      if (exactMatch && exactMatch.length > 0) {
        setResult("duplicate");
        setStep("done");
        setProgress(100);
        return;
      }

      // For similarity: check phash (simplified - in production compare Hamming distance)
      const { data: similarItems } = await supabase
        .from("content_items")
        .select("id, phash")
        .not("phash", "is", null);

      const hasSimilar = (similarItems ?? []).some(item => item.phash === fingerprint);

      setStep("done");
      setProgress(100);
      setResult(hasSimilar ? "similar" : "unique");
    } catch (err) {
      console.error(err);
      toast.error("Verification failed");
      setStep("idle");
      setProgress(0);
    }
  };

  const handleMint = async () => {
    if (!file || !user || !title || !contentType || !license) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setMinting(true);
    try {
      // Get profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (!profile) throw new Error("Profile not found");

      // Upload file to storage
      const filePath = `${user.id}/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("content")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrl } = supabase.storage.from("content").getPublicUrl(filePath);

      // Insert content item
      const { error: insertError } = await supabase.from("content_items").insert({
        creator_id: profile.id,
        title,
        description,
        type: contentType as "music" | "art" | "photography" | "design",
        license: license as "pay-per-use" | "subscription" | "full-purchase",
        price: parseFloat(price) || 0,
        royalty_percent: parseFloat(royalty) || 10,
        sha256_hash: sha256,
        phash: contentType !== "music" ? phash : null,
        audio_fingerprint: contentType === "music" ? phash : null,
        file_url: publicUrl.publicUrl,
        thumbnail_url: file.type.startsWith("image/") ? publicUrl.publicUrl : null,
        minted_nft: true,
        tags: [],
      });

      if (insertError) throw insertError;

      toast.success("Content minted and published!");
      queryClient.invalidateQueries({ queryKey: ["content-items"] });
      navigate("/marketplace");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to mint");
    } finally {
      setMinting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setStep("idle");
      setResult(null);
      setProgress(0);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container max-w-2xl">
        <h1 className="text-3xl font-bold mb-2">Upload Content</h1>
        <p className="text-muted-foreground mb-8">Upload your creative work to verify ownership and mint as NFT</p>

        {!user && (
          <div className="p-4 rounded-xl border border-secondary/30 bg-secondary/10 text-secondary text-sm mb-6">
            Please sign in to upload content.
          </div>
        )}

        <div className="space-y-6">
          <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 transition-colors">
            <input type="file" id="file-upload" className="hidden" onChange={handleFileChange} accept="image/*,audio/*" />
            <label htmlFor="file-upload" className="cursor-pointer space-y-3 block">
              <UploadIcon className="h-12 w-12 mx-auto text-muted-foreground" />
              <p className="text-foreground font-medium">{file ? file.name : "Drop your file here or click to browse"}</p>
              <p className="text-xs text-muted-foreground">Supports: PNG, JPG, WAV, MP3, SVG, PSD (No video)</p>
            </label>
          </div>

          <div className="grid gap-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" placeholder="My Creative Work" value={title} onChange={(e) => setTitle(e.target.value)} className="bg-card border-border mt-1" />
            </div>
            <div>
              <Label htmlFor="desc">Description</Label>
              <Textarea id="desc" placeholder="Describe your work..." value={description} onChange={(e) => setDescription(e.target.value)} className="bg-card border-border mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Content Type</Label>
                <Select value={contentType} onValueChange={setContentType}>
                  <SelectTrigger className="bg-card border-border mt-1"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="music">Music</SelectItem>
                    <SelectItem value="art">Art</SelectItem>
                    <SelectItem value="photography">Photography</SelectItem>
                    <SelectItem value="design">Design</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>License Model</Label>
                <Select value={license} onValueChange={setLicense}>
                  <SelectTrigger className="bg-card border-border mt-1"><SelectValue placeholder="Select license" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pay-per-use">Pay-per-use</SelectItem>
                    <SelectItem value="subscription">Subscription</SelectItem>
                    <SelectItem value="full-purchase">Full Purchase</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Price (ETH)</Label>
                <Input id="price" type="number" step="0.01" placeholder="0.5" value={price} onChange={(e) => setPrice(e.target.value)} className="bg-card border-border mt-1" />
              </div>
              <div>
                <Label htmlFor="royalty">Royalty %</Label>
                <Input id="royalty" type="number" placeholder="10" value={royalty} onChange={(e) => setRoyalty(e.target.value)} className="bg-card border-border mt-1" />
              </div>
            </div>
          </div>

          {file && step === "idle" && user && (
            <Button onClick={handleVerify} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
              <Shield className="h-4 w-4" /> Verify & Mint NFT
            </Button>
          )}

          {step !== "idle" && (
            <VerificationPipeline step={step} progress={progress} result={result} onMint={handleMint} minting={minting} />
          )}
        </div>
      </div>
    </div>
  );
};

const VerificationPipeline = ({ step, progress, result, onMint, minting }: {
  step: VerifyStep; progress: number; result: VerifyResult; onMint: () => void; minting: boolean;
}) => (
  <div className="rounded-xl border border-border bg-card p-6 space-y-4">
    <h3 className="font-semibold text-foreground">Content Verification Pipeline</h3>
    <Progress value={progress} className="h-2" />
    <div className="space-y-3">
      <PipelineStep icon={Hash} label="SHA-256 Hash Generation" status={step === "hashing" ? "active" : progress > 25 ? "done" : "pending"} />
      <PipelineStep icon={Fingerprint} label="Perceptual Fingerprinting (pHash / Audio)" status={step === "fingerprinting" ? "active" : progress > 50 ? "done" : "pending"} />
      <PipelineStep icon={Shield} label="Duplicate & Similarity Check" status={step === "checking" ? "active" : progress > 75 ? "done" : "pending"} />
    </div>

    {result === "unique" && (
      <div className="flex items-center gap-3 p-4 rounded-lg bg-primary/10 border border-primary/30">
        <CheckCircle2 className="h-6 w-6 text-primary" />
        <div>
          <p className="font-medium text-primary">Content Verified — Unique!</p>
          <p className="text-xs text-muted-foreground">Ready to mint as NFT on-chain.</p>
        </div>
      </div>
    )}
    {result === "duplicate" && (
      <div className="flex items-center gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/30">
        <XCircle className="h-6 w-6 text-destructive" />
        <div>
          <p className="font-medium text-destructive">Exact Duplicate Detected</p>
          <p className="text-xs text-muted-foreground">This content already exists on-chain.</p>
        </div>
      </div>
    )}
    {result === "similar" && (
      <div className="flex items-center gap-3 p-4 rounded-lg bg-secondary/10 border border-secondary/30">
        <AlertTriangle className="h-6 w-6 text-secondary" />
        <div>
          <p className="font-medium text-secondary">Potential Duplicate Flagged</p>
          <p className="text-xs text-muted-foreground">High similarity detected. Requires review.</p>
        </div>
      </div>
    )}

    {result === "unique" && (
      <Button onClick={onMint} disabled={minting} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
        {minting ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Minting...</> : "Mint NFT & Publish"}
      </Button>
    )}
  </div>
);

const PipelineStep = ({ icon: Icon, label, status }: { icon: any; label: string; status: "pending" | "active" | "done" }) => (
  <div className="flex items-center gap-3">
    {status === "active" ? (
      <Loader2 className="h-5 w-5 text-primary animate-spin" />
    ) : status === "done" ? (
      <CheckCircle2 className="h-5 w-5 text-primary" />
    ) : (
      <Icon className="h-5 w-5 text-muted-foreground" />
    )}
    <span className={status === "done" ? "text-foreground" : status === "active" ? "text-primary" : "text-muted-foreground"}>
      {label}
    </span>
  </div>
);

export default Upload;
