import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ShieldCheck,
  AlertTriangle,
  Download,
  CheckCircle2,
  Building2,
  Globe,
  FileText,
} from "lucide-react";
import RiskGauge from "./RiskGauge";
import { jsPDF } from "jspdf";

function getRiskBadge(risk) {
  if (risk <= 30) return { label: "Low Risk", className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" };
  if (risk <= 60) return { label: "Moderate Risk", className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" };
  if (risk <= 80) return { label: "High Risk", className: "bg-orange-500/20 text-orange-400 border-orange-500/30" };
  return { label: "Critical Risk", className: "bg-red-500/20 text-red-400 border-red-500/30" };
}

function exportToPDF(data) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFontSize(18);
  doc.setTextColor(14, 165, 233);
  doc.text("TRADERISK Intelligence Report", 20, 25);

  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text(`Generated: ${new Date(data.created_at).toLocaleString()}`, 20, 33);

  // Divider
  doc.setDrawColor(50, 50, 50);
  doc.line(20, 37, pageWidth - 20, 37);

  // Company info
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text(data.company_name, 20, 48);

  let y = 58;
  doc.setFontSize(10);
  doc.setTextColor(180, 180, 180);

  if (data.country) { doc.text(`Country: ${data.country}`, 20, y); y += 8; }
  if (data.gst_number) { doc.text(`GST: ${data.gst_number}`, 20, y); y += 8; }
  if (data.iec_code) { doc.text(`IEC: ${data.iec_code}`, 20, y); y += 8; }

  y += 5;
  doc.setDrawColor(50, 50, 50);
  doc.line(20, y, pageWidth - 20, y);
  y += 12;

  // Scores
  doc.setFontSize(12);
  doc.setTextColor(14, 165, 233);
  doc.text(`Trust Rate: ${data.trust_rate}%`, 20, y);

  const riskColor = data.risk_percent <= 30 ? [16, 185, 129] :
    data.risk_percent <= 60 ? [234, 179, 8] :
    data.risk_percent <= 80 ? [249, 115, 22] : [239, 68, 68];
  doc.setTextColor(...riskColor);
  doc.text(`Risk Score: ${data.risk_percent}%`, 110, y);
  y += 15;

  // Key points
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text("Trust Key Points:", 20, y);
  y += 8;

  doc.setFontSize(9);
  doc.setTextColor(200, 200, 200);
  data.trust_key_points.forEach((point) => {
    const lines = doc.splitTextToSize(`• ${point}`, pageWidth - 45);
    lines.forEach((line) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(line, 25, y);
      y += 6;
    });
  });

  y += 8;
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text("Analysis Summary:", 20, y);
  y += 8;

  doc.setFontSize(9);
  doc.setTextColor(200, 200, 200);
  const analysisLines = doc.splitTextToSize(data.analysis, pageWidth - 45);
  analysisLines.forEach((line) => {
    if (y > 270) { doc.addPage(); y = 20; }
    doc.text(line, 25, y);
    y += 6;
  });

  doc.save(`TradeRisk_${data.company_name.replace(/\s+/g, '_')}.pdf`);
}

export default function AnalysisResult({ data }) {
  if (!data) return null;

  const riskBadge = getRiskBadge(data.risk_percent);

  return (
    <div
      data-testid="analysis-result"
      className="space-y-6 animate-fade-in-up"
    >
      {/* Header Row */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Building2 className="w-5 h-5 text-muted-foreground" />
            <h2 className="text-xl font-bold tracking-tight">{data.company_name}</h2>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {data.country && (
              <span className="flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" />
                {data.country}
              </span>
            )}
            {data.gst_number && (
              <span className="font-mono text-xs">{data.gst_number}</span>
            )}
            {data.iec_code && (
              <span className="font-mono text-xs">IEC: {data.iec_code}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={riskBadge.className}>{riskBadge.label}</Badge>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  data-testid="export-pdf-btn"
                  onClick={() => exportToPDF(data)}
                  aria-label="Export as PDF"
                  className="rounded-sm border-border/40 hover:bg-accent"
                >
                  <Download className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Export PDF Report</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Risk Gauge */}
        <Card className="bg-card border border-border/40 rounded-sm relative overflow-hidden">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#F97316]" />
              Risk Score
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center pb-4 px-4 relative">
            <RiskGauge value={data.risk_percent} size={130} />
          </CardContent>
        </Card>

        {/* Trust Rate */}
        <Card className="bg-card border border-border/40 rounded-sm relative overflow-hidden">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0EA5E9]" />
              Trust Rate
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pb-4 px-4">
            <span
              data-testid="trust-rate-value"
              className="font-mono text-5xl font-bold text-[#0EA5E9] count-animated"
            >
              {data.trust_rate}%
            </span>
            <span className="text-xs text-muted-foreground mt-2">
              Calculated Trust Score
            </span>
          </CardContent>
        </Card>

        {/* Key Points */}
        <Card className="bg-card border border-border/40 rounded-sm relative overflow-hidden">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Trust Key Points
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4 px-4" data-testid="trust-key-points">
            <ul className="space-y-2">
              {data.trust_key_points.map((point, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] mt-1.5 shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Analysis Summary */}
      <Card className="bg-card border border-border/40 rounded-sm">
        <CardHeader className="pb-2 pt-4 px-5">
          <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            Analysis Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5" data-testid="analysis-summary">
          <p className="text-sm leading-relaxed text-muted-foreground/90">
            {data.analysis}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
