import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Search } from "lucide-react";

const COUNTRIES = [
  "India", "United States", "China", "United Kingdom", "Germany",
  "Japan", "South Korea", "Singapore", "UAE", "Saudi Arabia",
  "Brazil", "Canada", "Australia", "France", "Italy",
  "Netherlands", "Turkey", "Vietnam", "Thailand", "Malaysia",
  "Indonesia", "Bangladesh", "Sri Lanka", "Mexico", "Other"
];

export default function AnalysisForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState({
    company_name: "",
    gst_number: "",
    iec_code: "",
    business_description: "",
    country: "",
    web_signals: "",
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.company_name.trim()) return;
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} data-testid="analysis-form" className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="company_name" className="text-xs text-muted-foreground uppercase tracking-wider">
            Company Name *
          </Label>
          <Input
            id="company_name"
            data-testid="input-company-name"
            placeholder="e.g. Tata International Ltd"
            value={formData.company_name}
            onChange={(e) => handleChange("company_name", e.target.value)}
            className="h-11 bg-background/50 border-input focus:ring-1 focus:ring-[#0EA5E9] rounded-sm"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="country" className="text-xs text-muted-foreground uppercase tracking-wider">
            Country
          </Label>
          <Select
            value={formData.country}
            onValueChange={(val) => handleChange("country", val)}
          >
            <SelectTrigger
              id="country"
              data-testid="select-country"
              className="h-11 bg-background/50 border-input rounded-sm"
            >
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
              {COUNTRIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="gst_number" className="text-xs text-muted-foreground uppercase tracking-wider">
            GST Number
          </Label>
          <Input
            id="gst_number"
            data-testid="input-gst-number"
            placeholder="e.g. 27AAGCT1234F1ZH"
            value={formData.gst_number}
            onChange={(e) => handleChange("gst_number", e.target.value)}
            className="h-11 bg-background/50 border-input rounded-sm font-mono text-sm"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="iec_code" className="text-xs text-muted-foreground uppercase tracking-wider">
            IEC Code
          </Label>
          <Input
            id="iec_code"
            data-testid="input-iec-code"
            placeholder="e.g. 0305012345"
            value={formData.iec_code}
            onChange={(e) => handleChange("iec_code", e.target.value)}
            className="h-11 bg-background/50 border-input rounded-sm font-mono text-sm"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="business_description" className="text-xs text-muted-foreground uppercase tracking-wider">
          Business Description
        </Label>
        <Textarea
          id="business_description"
          data-testid="input-business-description"
          placeholder="Describe the company's trade activities, products, services..."
          value={formData.business_description}
          onChange={(e) => handleChange("business_description", e.target.value)}
          className="min-h-[80px] bg-background/50 border-input rounded-sm resize-none"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="web_signals" className="text-xs text-muted-foreground uppercase tracking-wider">
          Web Signals / Notes
        </Label>
        <Textarea
          id="web_signals"
          data-testid="input-web-signals"
          placeholder="Any online reviews, complaints, mentions, or notes about the company..."
          value={formData.web_signals}
          onChange={(e) => handleChange("web_signals", e.target.value)}
          className="min-h-[60px] bg-background/50 border-input rounded-sm resize-none"
        />
      </div>

      <Button
        type="submit"
        data-testid="submit-analysis-btn"
        disabled={isLoading || !formData.company_name.trim()}
        className="w-full h-11 bg-[#0EA5E9] text-white hover:bg-[#0EA5E9]/90 rounded-sm font-semibold tracking-wide shadow-[0_0_15px_rgba(14,165,233,0.3)] transition-all"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Search className="w-4 h-4" />
            Run Risk Analysis
          </>
        )}
      </Button>
    </form>
  );
}
