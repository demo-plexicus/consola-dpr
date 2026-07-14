import { format } from "date-fns";
import { es } from "date-fns/locale";

export function formatShortDate(date: string) {
  return format(new Date(date), "dd MMM", { locale: es });
}

export function formatLongDate(date: Date) {
  return format(date, "EEEE, d 'de' MMMM", { locale: es });
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat("es-MX", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatPercent(value: number) {
  return `${value.toFixed(0)}%`;
}

