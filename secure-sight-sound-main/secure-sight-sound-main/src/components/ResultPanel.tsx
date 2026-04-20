import { Shield, ShieldAlert, ShieldCheck, AlertTriangle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export type DetectionResult = {
  verdict: "real" | "likely_real" | "uncertain" | "likely_fake" | "fake";
  confidence: number;
  summary: string;
  indicators: { label: string; severity: "low" | "medium" | "high"; detail: string }[];
  recommendation: string;
};

const verdictMeta: Record<
  DetectionResult["verdict"],
  { label: string; color: string; icon: typeof Shield; ring: string }
> = {
  real: { label: "Authentic", color: "text-success", icon: ShieldCheck, ring: "ring-success/40" },
  likely_real: { label: "Likely Authentic", color: "text-success", icon: ShieldCheck, ring: "ring-success/30" },
  uncertain: { label: "Uncertain", color: "text-warning", icon: Shield, ring: "ring-warning/40" },
  likely_fake: { label: "Likely Manipulated", color: "text-danger", icon: ShieldAlert, ring: "ring-danger/40" },
  fake: { label: "Deepfake Detected", color: "text-danger", icon: ShieldAlert, ring: "ring-danger/50" },
};

export const ResultPanel = ({ result }: { result: DetectionResult }) => {
  const meta = verdictMeta[result.verdict];
  const Icon = meta.icon;
  const fakeProb = Math.round(result.confidence);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className={`glass rounded-xl p-6 ring-2 ${meta.ring}`}>
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-lg bg-muted ${meta.color}`}>
            <Icon className="h-7 w-7" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`text-2xl font-display font-bold ${meta.color}`}>{meta.label}</h3>
              <Badge variant="outline" className="font-mono text-xs">
                {fakeProb}% fake probability
              </Badge>
            </div>
            <p className="text-muted-foreground mt-2 leading-relaxed">{result.summary}</p>
          </div>
        </div>

        <div className="mt-6 space-y-2">
          <div className="flex justify-between text-xs font-mono text-muted-foreground">
            <span>AUTHENTIC</span>
            <span>MANIPULATED</span>
          </div>
          <Progress value={fakeProb} className="h-2" />
        </div>
      </div>

      {result.indicators?.length > 0 && (
        <div className="glass rounded-xl p-6">
          <h4 className="font-display font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-primary" />
            Forensic Indicators
          </h4>
          <ul className="space-y-3">
            {result.indicators.map((i, idx) => (
              <li key={idx} className="flex gap-3 p-3 rounded-lg bg-muted/40 border border-border/50">
                <span
                  className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                    i.severity === "high"
                      ? "bg-danger"
                      : i.severity === "medium"
                      ? "bg-warning"
                      : "bg-success"
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{i.label}</span>
                    <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">
                      {i.severity}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{i.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-xl p-5 border border-primary/20 bg-primary/5">
        <p className="text-sm">
          <span className="font-semibold text-primary">Recommendation: </span>
          <span className="text-foreground/90">{result.recommendation}</span>
        </p>
      </div>
    </div>
  );
};
