import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ShieldCheck, Activity } from "lucide-react";
import AnalysisForm from "@/components/AnalysisForm";
import AnalysisResult from "@/components/AnalysisResult";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AnalyzePage() {
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAnalyze = async (formData) => {
    setIsLoading(true);
    setResult(null);

    try {
      const response = await axios.post(`${API}/analyze`, formData);
      setResult(response.data);
      toast.success("Analysis complete", {
        description: `Risk score: ${response.data.risk_percent}%`,
      });
    } catch (err) {
      const detail = err.response?.data?.detail || "Analysis failed. Please try again.";
      toast.error("Analysis Error", { description: detail });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      data-testid="analyze-page"
      className="max-w-screen-2xl mx-auto px-6 md:px-8 lg:px-12 py-8"
    >
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-3">
          <Activity className="w-6 h-6 text-[#0EA5E9]" />
          Trade Risk Analysis
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Enter company details to generate an AI-powered trust and risk evaluation
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form Panel */}
        <div className="lg:col-span-5">
          <Card className="bg-card border border-border/40 rounded-sm sticky top-20">
            <CardHeader className="pb-3 pt-5 px-5">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0EA5E9]" />
                Company Details
              </CardTitle>
            </CardHeader>
            <Separator className="bg-border/40" />
            <CardContent className="p-5">
              <AnalysisForm onSubmit={handleAnalyze} isLoading={isLoading} />
            </CardContent>
          </Card>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-7">
          {isLoading && (
            <div data-testid="loading-state" className="space-y-4">
              <div className="h-20 rounded-sm bg-card border border-border/40 loading-shimmer" />
              <div className="grid grid-cols-3 gap-4">
                <div className="h-40 rounded-sm bg-card border border-border/40 loading-shimmer" />
                <div className="h-40 rounded-sm bg-card border border-border/40 loading-shimmer" />
                <div className="h-40 rounded-sm bg-card border border-border/40 loading-shimmer" />
              </div>
              <div className="h-32 rounded-sm bg-card border border-border/40 loading-shimmer" />
            </div>
          )}

          {!isLoading && result && <AnalysisResult data={result} />}

          {!isLoading && !result && (
            <div
              data-testid="empty-state"
              className="flex flex-col items-center justify-center h-80 text-center border border-dashed border-border/40 rounded-sm bg-card/30"
            >
              <ShieldCheck className="w-12 h-12 text-muted-foreground/30 mb-4" />
              <h3 className="text-base font-semibold text-muted-foreground/60 mb-1">
                No Analysis Yet
              </h3>
              <p className="text-sm text-muted-foreground/40 max-w-xs">
                Fill in company details and run analysis to see risk assessment results here
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
