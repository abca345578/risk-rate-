import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { History, Eye, Trash2, RefreshCw, Inbox } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function getRiskBadge(risk) {
  if (risk <= 30) return { label: "Low", className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" };
  if (risk <= 60) return { label: "Moderate", className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" };
  if (risk <= 80) return { label: "High", className: "bg-orange-500/20 text-orange-400 border-orange-500/30" };
  return { label: "Critical", className: "bg-red-500/20 text-red-400 border-red-500/30" };
}

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const navigate = useNavigate();

  const fetchAnalyses = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`${API}/analyses`);
      setAnalyses(res.data);
    } catch (err) {
      toast.error("Failed to load history");
    } finally {
      setIsLoading(false);
    }
  };

  const viewDetail = async (id) => {
    setSelectedId(id);
    setDetailLoading(true);
    try {
      const res = await axios.get(`${API}/analyses/${id}`);
      setDetail(res.data);
    } catch (err) {
      toast.error("Failed to load analysis details");
    } finally {
      setDetailLoading(false);
    }
  };

  const deleteAnalysis = async (id) => {
    try {
      await axios.delete(`${API}/analyses/${id}`);
      setAnalyses((prev) => prev.filter((a) => a.id !== id));
      if (selectedId === id) {
        setSelectedId(null);
        setDetail(null);
      }
      toast.success("Analysis deleted");
    } catch (err) {
      toast.error("Failed to delete analysis");
    }
  };

  useEffect(() => {
    fetchAnalyses();
  }, []);

  return (
    <div
      data-testid="history-page"
      className="max-w-screen-2xl mx-auto px-6 md:px-8 lg:px-12 py-8"
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-3">
            <History className="w-6 h-6 text-[#0EA5E9]" />
            Analysis History
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            View and manage past company risk analyses
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          data-testid="refresh-history-btn"
          onClick={fetchAnalyses}
          className="rounded-sm border-border/40"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Table */}
        <div className="lg:col-span-7">
          <Card className="bg-card border border-border/40 rounded-sm overflow-hidden">
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/40 hover:bg-transparent">
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground backdrop-blur-xl bg-background/70">Company</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground backdrop-blur-xl bg-background/70">Country</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground backdrop-blur-xl bg-background/70">Risk</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground backdrop-blur-xl bg-background/70">Trust</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground backdrop-blur-xl bg-background/70">Date</TableHead>
                    <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground backdrop-blur-xl bg-background/70 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i} className="border-b border-border/20">
                        <TableCell colSpan={6}>
                          <div className="h-8 rounded-sm loading-shimmer" />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : analyses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-16">
                        <Inbox className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground/50">No analyses yet</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    analyses.map((a) => {
                      const riskBadge = getRiskBadge(a.risk_percent);
                      return (
                        <TableRow
                          key={a.id}
                          data-testid={`history-row-${a.id}`}
                          className={`border-b border-border/20 cursor-pointer transition-colors ${
                            selectedId === a.id ? "bg-accent/30" : "hover:bg-accent/10"
                          }`}
                          onClick={() => viewDetail(a.id)}
                        >
                          <TableCell className="font-medium text-sm">{a.company_name}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{a.country || "—"}</TableCell>
                          <TableCell>
                            <span className="font-mono text-sm font-semibold" style={{
                              color: a.risk_percent <= 30 ? "#10B981" : a.risk_percent <= 60 ? "#EAB308" : a.risk_percent <= 80 ? "#F97316" : "#EF4444"
                            }}>
                              {a.risk_percent}%
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-sm text-[#0EA5E9]">{a.trust_rate}%</span>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {new Date(a.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      data-testid={`view-btn-${a.id}`}
                                      onClick={() => viewDetail(a.id)}
                                      className="h-7 w-7"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>View Details</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      data-testid={`delete-btn-${a.id}`}
                                      onClick={() => deleteAnalysis(a.id)}
                                      className="h-7 w-7 text-muted-foreground hover:text-red-400"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Delete</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-5">
          {detailLoading && (
            <div className="space-y-4">
              <div className="h-16 rounded-sm bg-card border border-border/40 loading-shimmer" />
              <div className="h-48 rounded-sm bg-card border border-border/40 loading-shimmer" />
            </div>
          )}

          {!detailLoading && detail && (
            <div data-testid="history-detail" className="space-y-4 animate-fade-in-up sticky top-20">
              <Card className="bg-card border border-border/40 rounded-sm">
                <CardHeader className="pb-2 pt-4 px-5">
                  <CardTitle className="text-base font-bold">{detail.company_name}</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {detail.country && `${detail.country} · `}
                    {new Date(detail.created_at).toLocaleString()}
                  </p>
                </CardHeader>
                <CardContent className="px-5 pb-4 space-y-4">
                  <div className="flex items-center gap-6">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Risk</p>
                      <span className="font-mono text-2xl font-bold" style={{
                        color: detail.risk_percent <= 30 ? "#10B981" : detail.risk_percent <= 60 ? "#EAB308" : detail.risk_percent <= 80 ? "#F97316" : "#EF4444"
                      }}>
                        {detail.risk_percent}%
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Trust</p>
                      <span className="font-mono text-2xl font-bold text-[#0EA5E9]">{detail.trust_rate}%</span>
                    </div>
                  </div>

                  {detail.gst_number && (
                    <p className="text-xs text-muted-foreground">GST: <span className="font-mono">{detail.gst_number}</span></p>
                  )}
                  {detail.iec_code && (
                    <p className="text-xs text-muted-foreground">IEC: <span className="font-mono">{detail.iec_code}</span></p>
                  )}

                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Key Points</p>
                    <ul className="space-y-1.5">
                      {detail.trust_key_points.map((p, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground/90">
                          <span className="w-1 h-1 rounded-full bg-[#0EA5E9] mt-2 shrink-0" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Analysis</p>
                    <p className="text-sm text-muted-foreground/80 leading-relaxed">{detail.analysis}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {!detailLoading && !detail && (
            <div className="flex flex-col items-center justify-center h-60 text-center border border-dashed border-border/40 rounded-sm bg-card/30">
              <Eye className="w-8 h-8 text-muted-foreground/20 mb-3" />
              <p className="text-sm text-muted-foreground/40">Select an analysis to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
