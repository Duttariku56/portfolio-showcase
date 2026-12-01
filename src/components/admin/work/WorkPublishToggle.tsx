import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function WorkPublishToggle({
  published,
  onChange,
  disabled,
  className,
}: {
  published: boolean;
  onChange: (published: boolean) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <label
      className={cn("flex cursor-pointer items-center gap-2", className)}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <Switch
        checked={published}
        disabled={disabled}
        onCheckedChange={onChange}
        aria-label={published ? "Published" : "Draft"}
      />
      <span
        className={cn(
          "text-sm font-medium",
          published ? "text-emerald-700" : "text-[var(--admin-text-muted)]",
        )}
      >
        {published ? "Published" : "Draft"}
      </span>
    </label>
  );
}
