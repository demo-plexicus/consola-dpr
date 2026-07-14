import type { ReactNode } from "react";

type ModalFrameProps = {
  open: boolean;
  title: string;
  description?: ReactNode;
  maxWidthClassName?: string;
  onClose: () => void;
  children: ReactNode;
};

export function ModalFrame({
  open,
  title,
  description,
  maxWidthClassName = "max-w-lg",
  onClose,
  children,
}: ModalFrameProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-8">
      <div className={`max-h-[90vh] w-full overflow-y-auto rounded-xl border bg-card p-6 shadow-2xl ${maxWidthClassName}`}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            {description ? <div className="mt-1 text-sm text-muted-foreground">{description}</div> : null}
          </div>
          <button
            className="rounded-md px-2 py-1 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
            onClick={onClose}
            type="button"
          >
            Cerrar
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
