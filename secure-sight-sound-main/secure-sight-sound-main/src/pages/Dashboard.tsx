import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, LogOut, Trash2, Image as ImageIcon, FileText, Music, Video, Loader2, ShieldCheck, ShieldAlert, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ResultPanel, type DetectionResult } from "@/components/ResultPanel";

type Scan = {
  id: string;
  mode: "image" | "text" | "audio" | "video";
  input_preview: string | null;
  verdict: string;
  confidence: number;
  result: DetectionResult;
  created_at: string;
};

const modeIcon = { image: ImageIcon, text: FileText, audio: Music, video: Video };

const verdictBadge = (v: string) => {
  if (v === "real" || v === "likely_real") return { label: "Authentic", cls: "bg-success/15 text-success border-success/30", Icon: ShieldCheck };
  if (v === "uncertain") return { label: "Uncertain", cls: "bg-warning/15 text-warning border-warning/30", Icon: Shield };
  return { label: "Manipulated", cls: "bg-danger/15 text-danger border-danger/30", Icon: ShieldAlert };
};

const Dashboard = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [scans, setScans] = useState<Scan[]>([]);
  const [fetching, setFetching] = useState(true);
  const [open, setOpen] = useState<Scan | null>(null);
  const [profileName, setProfileName] = useState("");

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: scansData, error }, { data: prof }] = await Promise.all([
        supabase.from("scans").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("display_name").eq("user_id", user.id).maybeSingle(),
      ]);
      if (error) toast.error(error.message);
      else setScans((scansData || []) as unknown as Scan[]);
      if (prof?.display_name) setProfileName(prof.display_name);
      setFetching(false);
    })();
  }, [user]);

  const remove = async (id: string) => {
    const { error } = await supabase.from("scans").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setScans((s) => s.filter((x) => x.id !== id));
    toast.success("Scan deleted");
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const stats = {
    total: scans.length,
    fake: scans.filter((s) => s.verdict === "fake" || s.verdict === "likely_fake").length,
    real: scans.filter((s) => s.verdict === "real" || s.verdict === "likely_real").length,
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 glass border-b border-primary/10">
        <div className="container flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-gradient-primary flex items-center justify-center shadow-glow">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">VeritasAI</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-muted-foreground font-mono">{profileName || user.email}</span>
            <Button variant="outline" size="sm" onClick={async () => { await signOut(); navigate("/"); }} className="border-primary/30">
              <LogOut className="h-4 w-4 mr-2" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-10 space-y-8">
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold">Detection History</h1>
            <p className="text-muted-foreground mt-1">All your past scans, securely stored.</p>
          </div>
          <Button asChild className="bg-gradient-primary text-primary-foreground shadow-glow">
            <Link to="/#detect"><Plus className="h-4 w-4 mr-2" /> New scan</Link>
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total scans", value: stats.total, color: "text-primary" },
            { label: "Authentic", value: stats.real, color: "text-success" },
            { label: "Manipulated", value: stats.fake, color: "text-danger" },
          ].map((s) => (
            <Card key={s.label} className="glass border-primary/10 p-5">
              <div className="text-xs uppercase tracking-wider text-muted-foreground font-mono">{s.label}</div>
              <div className={`text-3xl font-display font-bold mt-2 ${s.color}`}>{s.value}</div>
            </Card>
          ))}
        </div>

        {fetching ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : scans.length === 0 ? (
          <Card className="glass border-primary/10 p-12 text-center">
            <Shield className="h-12 w-12 text-primary mx-auto mb-3 opacity-50" />
            <p className="text-muted-foreground mb-4">No scans yet. Run your first detection.</p>
            <Button asChild className="bg-gradient-primary text-primary-foreground"><Link to="/#detect">Start detecting</Link></Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {scans.map((s) => {
              const Icon = modeIcon[s.mode];
              const v = verdictBadge(s.verdict);
              const VIcon = v.Icon;
              return (
                <Card key={s.id} className="glass border-primary/10 p-4 hover:border-primary/40 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className={`${v.cls} font-mono text-xs`}>
                          <VIcon className="h-3 w-3 mr-1" />{v.label}
                        </Badge>
                        <Badge variant="secondary" className="text-xs uppercase">{s.mode}</Badge>
                        <span className="font-mono text-xs text-muted-foreground">{Math.round(s.confidence)}% fake</span>
                      </div>
                      <p className="text-sm text-foreground/90 mt-1 truncate">{s.input_preview || s.result?.summary}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-1">{new Date(s.created_at).toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" variant="outline" onClick={() => setOpen(s)} className="border-primary/30">View</Button>
                      <Button size="sm" variant="ghost" onClick={() => remove(s.id)} className="text-danger hover:text-danger hover:bg-danger/10">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-2xl glass border-primary/20 max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">Scan details</DialogTitle>
          </DialogHeader>
          {open && (
            <div className="space-y-4">
              <div className="text-xs font-mono text-muted-foreground">
                {open.mode.toUpperCase()} · {new Date(open.created_at).toLocaleString()}
              </div>
              {open.input_preview && (
                <div className="rounded-lg bg-muted/30 border border-border p-3 text-sm whitespace-pre-wrap break-words">
                  {open.input_preview}
                </div>
              )}
              <ResultPanel result={open.result} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
