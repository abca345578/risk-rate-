import { useEffect, useState } from "react";

export default function RiskGauge({ value, size = 140 }) {
  const [displayValue, setDisplayValue] = useState(0);
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (displayValue / 100) * circumference;

  // Determine color based on risk
  const getColor = (val) => {
    if (val <= 30) return "#10B981"; // green - low risk
    if (val <= 60) return "#EAB308"; // yellow - medium
    if (val <= 80) return "#F97316"; // orange - high
    return "#EF4444"; // red - critical
  };

  const getLabel = (val) => {
    if (val <= 30) return "LOW";
    if (val <= 60) return "MODERATE";
    if (val <= 80) return "HIGH";
    return "CRITICAL";
  };

  useEffect(() => {
    let start = 0;
    const duration = 1200;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * value);
      setDisplayValue(current);
      if (progress < 1) requestAnimationFrame(animate);
    };
    animate();
  }, [value]);

  const color = getColor(displayValue);
  const label = getLabel(displayValue);

  return (
    <div
      data-testid="risk-gauge"
      className="flex flex-col items-center gap-2"
    >
      <svg width={size} height={size} viewBox="0 0 100 100" className="-rotate-90">
        {/* Background circle */}
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="8"
        />
        {/* Progress circle */}
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: "stroke-dashoffset 0.1s ease, stroke 0.3s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ width: size, height: size }}>
        <span
          className="font-mono text-3xl font-bold"
          style={{ color }}
          data-testid="risk-percent-value"
        >
          {displayValue}%
        </span>
        <span
          className="text-[10px] font-semibold tracking-widest mt-0.5"
          style={{ color }}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
