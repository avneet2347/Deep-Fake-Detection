import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Image as ImageIcon, FileText, Music, Video, Upload, Loader2, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ResultPanel, type DetectionResult } from "./ResultPanel";

type Mode = "image" | "text" | "audio" | "video";

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const s = r.result as string;
      resolve(s.split(",")[1] || "");
    };
    r.onerror = reject;
    r.readAsDataURL(file);
  });

export const DetectorPanel = () => {
  const [mode, setMode] = useState<Mode>("image");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = (f: File | null) => {
    setFile(f);
    setResult(null);
    if (f && f.type.startsWith("image/")) {
      const url = URL.createObjectURL(f);
      setPreview(url);
    } else {
      setPreview(null);
    }
  };

  const analyze = async () => {
    setLoading(true);
    setResult(null);
    try {
      const payload: Record<string, unknown> = { mode };
      if (mode === "image") {
        if (!file) {
          toast.error("Please upload an image first");
          setLoading(false);
          return;
        }
        payload.imageBase64 = await fileToBase64(file);
        payload.mimeType = file.type;
      } else if (mode === "text") {
        if (!text.trim()) {
          toast.error("Please paste some text or a news article");
          setLoading(false);
          return;
        }
        payload.text = text;
      } else {
        // audio/video — describe in text for now
        if (!text.trim()) {
          toast.error(`Describe the ${mode} content for analysis`);
          setLoading(false);
          return;
        }
        payload.text = text;
      }

      const { data, error } = await supabase.functions.invoke("detect", { body: payload });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (!data?.result) throw new Error("No result returned");
      const res = data.result as DetectionResult;
      setResult(res);
      toast.success("Analysis complete");

      // Save to history if signed in
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const inputPreview =
          mode === "image"
            ? file?.name ?? "Uploaded image"
            : text.slice(0, 280);
        const { error: insErr } = await supabase.from("scans").insert({
          user_id: user.id,
          mode,
          input_preview: inputPreview,
          verdict: res.verdict,
          confidence: res.confidence,
          result: res as unknown as never,
        });
        if (insErr) console.error("save scan failed", insErr);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Analysis failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const tabs: { value: Mode; label: string; icon: typeof ImageIcon }[] = [
    { value: "image", label: "Image", icon: ImageIcon },
    { value: "text", label: "News / Text", icon: FileText },
    { value: "audio", label: "Audio", icon: Music },
    { value: "video", label: "Video", icon: Video },
  ];

  return (
    <Card className="glass border-primary/20 p-6 md:p-8 shadow-elegant">
      <Tabs value={mode} onValueChange={(v) => { setMode(v as Mode); setResult(null); }}>
        <TabsList className="grid grid-cols-4 w-full bg-muted/50">
          {tabs.map((t) => {
            const I = t.icon;
            return (
              <TabsTrigger key={t.value} value={t.value} className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <I className="h-4 w-4 mr-2" /> <span className="hidden sm:inline">{t.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value="image" className="mt-6 space-y-4">
          <div
            className="relative border-2 border-dashed border-primary/30 rounded-xl p-8 text-center hover:border-primary/60 transition-colors cursor-pointer bg-muted/20"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) onFile(f);
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            />
            {preview ? (
              <div className="relative inline-block">
                <img src={preview} alt="preview" className="max-h-64 mx-auto rounded-lg" />
                {loading && (
                  <div className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none">
                    <div className="absolute left-0 right-0 h-1 bg-primary animate-scan shadow-glow" />
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2 text-muted-foreground">
                <Upload className="h-10 w-10 mx-auto text-primary" />
                <p className="font-medium text-foreground">Drop an image or click to upload</p>
                <p className="text-xs">JPG, PNG, WEBP — face photos work best</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="text" className="mt-6 space-y-4">
          <Textarea
            placeholder="Paste a news article, social post, or any text to check for misinformation or AI generation…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[180px] bg-muted/40 border-primary/20 font-mono text-sm"
          />
        </TabsContent>

        <TabsContent value="audio" className="mt-6 space-y-3">
          <div className="rounded-lg bg-muted/30 border border-border p-4 text-sm text-muted-foreground">
            🎙️ Direct audio analysis is in beta. For now, describe the audio (speaker, content, anything suspicious) and our model will assess deepfake likelihood.
          </div>
          <Textarea
            placeholder="Describe the audio clip: voice characteristics, content, suspected source…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[140px] bg-muted/40 border-primary/20"
          />
        </TabsContent>

        <TabsContent value="video" className="mt-6 space-y-3">
          <div className="rounded-lg bg-muted/30 border border-border p-4 text-sm text-muted-foreground">
            🎬 Direct video analysis is in beta. Describe the video (subject, suspicious behavior, lip-sync issues) for deepfake assessment.
          </div>
          <Textarea
            placeholder="Describe the video clip…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[140px] bg-muted/40 border-primary/20"
          />
        </TabsContent>
      </Tabs>

      <Button
        onClick={analyze}
        disabled={loading}
        size="lg"
        className="w-full mt-6 bg-gradient-primary text-primary-foreground hover:opacity-90 font-semibold shadow-glow"
      >
        {loading ? (
          <><Loader2 className="h-5 w-5 mr-2 animate-spin" /> Analyzing…</>
        ) : (
          <><Sparkles className="h-5 w-5 mr-2" /> Run Detection</>
        )}
      </Button>

      {result && (
        <div className="mt-8">
          <ResultPanel result={result} />
        </div>
      )}
    </Card>
  );
};
