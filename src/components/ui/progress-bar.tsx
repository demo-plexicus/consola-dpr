import { cn } from "@/lib/cn";

type ProgressBarProps = {
  value: number;
  className?: string;
  indicatorClassName?: string;
};

export function ProgressBar({ value, className, indicatorClassName }: ProgressBarProps) {
  return (
    <div className={cn("h-2.5 overflow-hidden rounded-full bg-slate-100", className)}>
      <div className={cn("h-full rounded-full bg-sky-500", indicatorClassName)} style={{ width: `${value}%` }} />
    </div>
  );
}

