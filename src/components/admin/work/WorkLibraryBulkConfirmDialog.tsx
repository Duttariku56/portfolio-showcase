import type { WorkEntry } from "@/components/admin/work/workLibraryUtils";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export type BulkAction = "delete" | "publish";

export function WorkLibraryBulkConfirmDialog({
  action,
  entries,
  open,
  busy,
  onOpenChange,
  onConfirm,
}: {
  action: BulkAction | null;
  entries: WorkEntry[];
  open: boolean;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  const count = entries.length;
  const publishedCount = entries.filter((e) => e.is_published).length;
  const draftCount = count - publishedCount;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-2xl border-[var(--admin-border)] sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[var(--admin-text)]">
            {action === "delete"
              ? count === 1
                ? "Delete work entry?"
                : `Delete ${count} work entries?`
              : count === 1
                ? "Publish work entry?"
                : `Publish ${count} work entries?`}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-sm text-[var(--admin-text-muted)]">
              {action === "delete" ? (
                <p>
                  {count === 1 ? (
                    <>
                      <span className="font-medium text-[var(--admin-text)]">
                        &ldquo;{entries[0]?.title}&rdquo;
                      </span>{" "}
                      will be permanently removed from your work library
                      {entries[0]?.is_published ? " and your live site" : ""}. This cannot be
                      undone.
                    </>
                  ) : (
                    <>
                      {count} entries will be permanently removed from your work library
                      {publishedCount > 0
                        ? ` (${publishedCount} published ${publishedCount === 1 ? "entry" : "entries"} will leave your live site)`
                        : ""}
                      . This cannot be undone.
                    </>
                  )}
                </p>
              ) : (
                <p>
                  {count === 1 ? (
                    <>
                      <span className="font-medium text-[var(--admin-text)]">
                        &ldquo;{entries[0]?.title}&rdquo;
                      </span>{" "}
                      will be made live at /work/{entries[0]?.slug}.
                    </>
                  ) : (
                    <>
                      {draftCount > 0
                        ? `${draftCount} draft ${draftCount === 1 ? "entry" : "entries"} will be published`
                        : "Selected entries will be published"}
                      {publishedCount > 0 ? ` (${publishedCount} already live)` : ""}.
                    </>
                  )}
                </p>
              )}

              {count > 1 && count <= 5 && (
                <ul className="list-inside list-disc space-y-1 text-[var(--admin-text-secondary)]">
                  {entries.map((entry) => (
                    <li key={entry.id}>{entry.title}</li>
                  ))}
                </ul>
              )}
              {count > 5 && (
                <ul className="list-inside list-disc space-y-1 text-[var(--admin-text-secondary)]">
                  {entries.slice(0, 3).map((entry) => (
                    <li key={entry.id}>{entry.title}</li>
                  ))}
                  <li>and {count - 3} more…</li>
                </ul>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:gap-0">
          <AlertDialogCancel disabled={busy} className="rounded-lg border-[var(--admin-border)]">
            Cancel
          </AlertDialogCancel>
          <Button
            type="button"
            variant={action === "delete" ? "destructive" : "default"}
            className={
              action === "publish"
                ? "rounded-lg bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)]"
                : "rounded-lg"
            }
            disabled={busy}
            onClick={onConfirm}
          >
            {busy
              ? action === "delete"
                ? "Deleting…"
                : "Publishing…"
              : action === "delete"
                ? count === 1
                  ? "Delete entry"
                  : `Delete ${count} entries`
                : count === 1
                  ? "Publish entry"
                  : `Publish ${count} entries`}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
