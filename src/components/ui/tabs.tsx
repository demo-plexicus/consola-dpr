import { cn } from "@/lib/cn";

type TabsProps = {
  value: string;
  onChange: (value: string) => void;
  items: Array<{ value: string; label: string }>;
};

export function Tabs({ value, onChange, items }: TabsProps) {
  return (
    <div className="inline-flex h-10 flex-wrap items-center rounded-md bg-muted p-1 text-muted-foreground">
      {items.map((item) => (
        <button
          key={item.value}
          className={cn(
            "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            value === item.value
              ? "bg-background text-foreground shadow-sm"
              : "hover:bg-background/80 hover:text-foreground",
          )}
          onClick={() => onChange(item.value)}
          type="button"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
