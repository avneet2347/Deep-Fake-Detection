import { Shield, Image as ImageIcon, Music, Video, Newspaper, Brain, Zap, Eye, LayoutDashboard } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DetectorPanel } from "@/components/DetectorPanel";
import heroImg from "@/assets/hero-deepfake.jpg";

const modalities = [
  { icon: ImageIcon, title: "Image", desc: "CNN-based facial inconsistency & pixel-level artifact detection." },
  { icon: Video, title: "Video", desc: "Temporal analysis with CNN+LSTM for lip-sync & frame anomalies." },
  { icon: Music, title: "Audio", desc: "Spectrogram analysis to spot synthetic voices & frequency artifacts." },
  { icon: Newspaper, title: "News / Text", desc: "Transformer-based semantic analysis for misinformation." },
];

const features = [
  { icon: Brain, title: "Multimodal Fusion", desc: "Attention-based fusion combines outputs from every model into one trustworthy verdict." },
  { icon: Zap, title: "Real-Time Analysis", desc: "Optimized inference pipeline returns results in seconds, not minutes." },
  { icon: Eye, title: "Explainability", desc: "Forensic indicators highlight exactly why content was flagged." },
  { icon: Shield, title: "Confidence Scoring", desc: "Calibrated probabilistic scores let you make informed decisions." },
];

const workflow = [
  { step: "01", title: "Upload", desc: "Image, video, audio, or text content" },
  { step: "02", title: "Preprocess", desc: "Frame extraction, spectrograms, tokenization" },
  { step: "03", title: "Analyze", desc: "Specialized AI models per modality" },
  { step: "04", title: "Fuse", desc: "Cross-modal attention combines signals" },
  { step: "05", title: "Verdict", desc: "Real or fake with confidence score" },
];

const Index = () => {
  const { user } = useAuth();
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="sticky top-0 z-50 glass border-b border-primary/10">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-gradient-primary flex items-center justify-center shadow-glow">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">VeritasAI</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#detect" className="hover:text-foreground transition-colors">Detect</a>
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how" className="hover:text-foreground transition-colors">How it works</a>
            <a href="#tech" className="hover:text-foreground transition-colors">Architecture</a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Button asChild variant="outline" size="sm" className="border-primary/30">
                <Link to="/dashboard"><LayoutDashboard className="h-4 w-4 mr-2" />Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <Link to="/auth">Sign in</Link>
                </Button>
                <Button asChild size="sm" className="bg-gradient-primary text-primary-foreground shadow-glow">
                  <Link to="/auth?mode=signup">Get started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
        <div className="container relative py-20 md:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-mono text-primary">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse-glow" />
              MULTIMODAL DETECTION ENGINE
            </div>
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight">
              Trust what's <span className="text-gradient">real.</span><br />
              Expose what's <span className="text-danger">fake.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
              An AI-powered system that detects deepfakes across <span className="text-foreground font-medium">image, video, audio, and news</span> — with calibrated confidence scores and forensic explainability.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg" className="bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
                <a href="#detect">Run Detection</a>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-primary/30">
                <a href="#how">See how it works</a>
              </Button>
            </div>
            <div className="flex items-center gap-6 pt-4 text-xs font-mono text-muted-foreground">
              <span>● 90%+ accuracy</span>
              <span>● Sub-second inference</span>
              <span>● 4 modalities</span>
            </div>
          </div>
          <div className="relative animate-float">
            <div className="absolute -inset-4 bg-gradient-primary opacity-20 blur-3xl rounded-full" />
            <img
              src={heroImg}
              alt="Wireframe AI face dissolving into code, representing deepfake detection"
              width={1536}
              height={1024}
              className="relative rounded-2xl border border-primary/20 shadow-elegant"
            />
          </div>
        </div>
      </section>

      {/* Modalities */}
      <section className="container py-16 md:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold">Detection across <span className="text-gradient">every modality</span></h2>
          <p className="text-muted-foreground mt-3">Specialized models, unified verdict.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modalities.map((m) => {
            const I = m.icon;
            return (
              <Card key={m.title} className="glass p-6 border-primary/10 hover:border-primary/40 hover:-translate-y-1 transition-all group">
                <div className="h-11 w-11 rounded-lg bg-gradient-primary flex items-center justify-center mb-4 group-hover:shadow-glow transition-shadow">
                  <I className="h-5 w-5 text-primary-foreground" />
                </div>
                <h3 className="font-display font-semibold text-lg">{m.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{m.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Detector */}
      <section id="detect" className="container py-16 md:py-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-mono text-primary mb-4">
            LIVE DEMO
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold">Try the detector</h2>
          <p className="text-muted-foreground mt-3">Upload an image or paste text to get an instant forensic analysis.</p>
        </div>
        <div className="max-w-3xl mx-auto">
          <DetectorPanel />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container py-16 md:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold">Built for <span className="text-gradient">trust at scale</span></h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {features.map((f) => {
            const I = f.icon;
            return (
              <Card key={f.title} className="glass p-6 border-primary/10 flex gap-4">
                <div className="h-11 w-11 shrink-0 rounded-lg bg-secondary/20 border border-secondary/30 flex items-center justify-center">
                  <I className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg">{f.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{f.desc}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Workflow */}
      <section id="how" className="container py-16 md:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold">How it works</h2>
          <p className="text-muted-foreground mt-3">Five stages from upload to verdict.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {workflow.map((w, i) => (
            <Card key={w.step} className="glass p-5 border-primary/10 relative">
              <div className="font-mono text-xs text-primary">{w.step}</div>
              <h3 className="font-display font-semibold mt-2">{w.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{w.desc}</p>
              {i < workflow.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-2 h-px w-4 bg-primary/30" />
              )}
            </Card>
          ))}
        </div>
      </section>

      {/* Architecture */}
      <section id="tech" className="container py-16 md:py-20">
        <Card className="glass p-8 md:p-10 border-primary/20">
          <h2 className="font-display text-3xl font-bold mb-2">AI Architecture</h2>
          <p className="text-muted-foreground mb-8">Each modality powered by a specialized model, unified by attention-based fusion.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left font-mono text-xs uppercase text-muted-foreground border-b border-border">
                  <th className="py-3 pr-4">Component</th>
                  <th className="py-3 pr-4">Method</th>
                  <th className="py-3">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {[
                  ["Image Detection", "CNN (EfficientNet / ResNet)", "Facial inconsistencies & pixel anomalies"],
                  ["Video Detection", "CNN + LSTM / 3D CNN", "Temporal frame inconsistencies"],
                  ["Audio Detection", "Spectrogram + RNN/CNN", "Synthetic voice & frequency artifacts"],
                  ["Fake News", "BERT / RoBERTa Transformers", "Semantic misinformation analysis"],
                  ["Fusion Engine", "Attention Mechanism", "Cross-modal decision combination"],
                  ["Risk Scoring", "Probabilistic Models", "Calibrated confidence output"],
                ].map(([a, b, c]) => (
                  <tr key={a} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 pr-4 font-medium">{a}</td>
                    <td className="py-3 pr-4 font-mono text-primary text-xs">{b}</td>
                    <td className="py-3 text-muted-foreground">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* CTA */}
      <section className="container py-16 md:py-24">
        <Card className="glass p-10 md:p-14 border-primary/30 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-primary opacity-10" />
          <div className="relative">
            <h2 className="font-display text-3xl md:text-5xl font-bold">Verify before you trust.</h2>
            <p className="text-muted-foreground mt-4 max-w-xl mx-auto">Join the fight against AI-driven misinformation. Run your first detection now.</p>
            <Button asChild size="lg" className="mt-8 bg-gradient-primary text-primary-foreground shadow-glow">
              <a href="#detect">Start Detecting</a>
            </Button>
          </div>
        </Card>
      </section>

      <footer className="border-t border-border/50 py-8">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <span>VeritasAI © {new Date().getFullYear()} — Multimodal Deepfake Detection</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-xs">
            <span>v1.0 · Powered by AI Gateway</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
