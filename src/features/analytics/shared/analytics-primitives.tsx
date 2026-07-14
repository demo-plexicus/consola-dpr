import type { ReactNode } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

type StatCardProps = {
  label: string;
  value: string;
  helper?: string;
  icon?: ReactNode;
  tone?: "default" | "success" | "warning" | "danger";
};

const toneClasses = {
  default: "bg-primary/10 text-primary",
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-rose-100 text-rose-700",
};

export function StatCard({ label, value, helper, icon, tone = "default" }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-4 pt-5 pb-4">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold tabular-nums">{value}</p>
          {helper ? <p className="text-xs text-muted-foreground">{helper}</p> : null}
        </div>
        {icon ? <div className={cn("rounded-lg p-2", toneClasses[tone])}>{icon}</div> : null}
      </CardContent>
    </Card>
  );
}

export function ProgressRow({
  label,
  value,
  color,
  suffix = "%",
}: {
  label: string;
  value: number;
  color: string;
  suffix?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold" style={{ color }}>
          {value}
          {suffix}
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-muted">
        <div className="h-full rounded-full" style={{ width: `${Math.min(100, value)}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

export function CircularGauge({
  value,
  color,
  label,
  size = 132,
}: {
  value: number;
  color: string;
  label?: string;
  size?: number;
}) {
  const radius = size / 2 - 14;
  const circumference = 2 * Math.PI * radius;
  const progress = (Math.min(100, value) / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e5e7eb" strokeWidth={12} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={12}
            strokeDasharray={`${progress} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <div className="absolute text-center">
          <p className="text-3xl font-bold tabular-nums" style={{ color }}>
            {value}%
          </p>
        </div>
      </div>
      {label ? <Badge className="border-0 px-3 py-1" style={{ backgroundColor: `${color}18`, color }}>{label}</Badge> : null}
    </div>
  );
}

type DonutSlice = {
  name: string;
  value: number;
  color: string;
  sub?: string;
};

export function DonutLegend({
  title,
  data,
  height = 170,
}: {
  title: string;
  data: DonutSlice[];
  height?: number;
}) {
  return (
    <Card>
      <CardContent className="grid gap-4 px-5 py-5 md:grid-cols-[180px_1fr]">
        <div className="h-[170px]" style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={3}>
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">{title}</h3>
          {data.map((entry) => (
            <div key={entry.name} className="rounded-lg border border-border px-3 py-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                  {entry.name}
                </div>
                <span className="font-semibold">{entry.value}%</span>
              </div>
              {entry.sub ? <p className="mt-1 text-xs text-muted-foreground">{entry.sub}</p> : null}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
