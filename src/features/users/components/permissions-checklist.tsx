import type { ModulePermissions } from "@/mock/console-data";
import { moduleLabels } from "@/features/users/shared";

type PermissionsChecklistProps = {
  permissions: ModulePermissions;
  onChange: (next: ModulePermissions) => void;
  testIdPrefix?: string;
};

export function PermissionsChecklist({
  permissions,
  onChange,
  testIdPrefix = "checkbox-perm",
}: PermissionsChecklistProps) {
  return (
    <div className="space-y-2.5">
      {moduleLabels.map(({ key, label }) => (
        <label key={key} className="flex cursor-pointer items-center gap-3 text-sm">
          <input
            checked={permissions[key]}
            className="h-4 w-4 rounded border-input accent-primary"
            data-testid={`${testIdPrefix}-${key}`}
            onChange={(event) =>
              onChange({
                ...permissions,
                [key]: event.target.checked,
              })
            }
            type="checkbox"
          />
          <span>{label}</span>
        </label>
      ))}
    </div>
  );
}
