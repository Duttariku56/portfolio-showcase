import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DURATION, EASE_OUT_QUIET } from "@/lib/motion";
import { Send, Trash2, X } from "lucide-react";

export function WorkLibraryBulkBar({
  selectedCount,
  totalVisible,
  allVisibleSelected,
  onSelectAll,
  onClear,
  onPublish,
  onDelete,
  busy,
}: {
  selectedCount: number;
  totalVisible: number;
  allVisibleSelected: boolean;
  onSelectAll: () => void;
  onClear: () => void;
  onPublish: () => void;
  onDelete: () => void;
  busy?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{
            duration: shouldReduceMotion ? DURATION.xs : DURATION.sm,
            ease: EASE_OUT_QUIET,
          }}
          className="overflow-hidden"
        >
          <div
            className={cn(
              "flex flex-col gap-3 rounded-xl border border-[#dbeafe] bg-[var(--admin-primary-soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
            )}
          >
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm font-medium text-[#1e40af]">{selectedCount} selected</p>
              <button
                type="button"
                onClick={allVisibleSelected ? onClear : onSelectAll}
                className="text-sm font-medium text-[var(--admin-primary)] hover:underline"
                disabled={busy}
              >
                {allVisibleSelected ? "Deselect all" : `Select all (${totalVisible})`}
              </button>
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1 text-sm text-[var(--admin-text-muted)] hover:text-[var(--admin-text)]"
                disabled={busy}
              >
                <X size={14} />
                Clear
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-lg border-[var(--admin-border)] bg-white hover:bg-[var(--admin-bg)]"
                disabled={busy}
                onClick={onPublish}
              >
                <Send size={14} />
                Publish
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-lg border-red-200 bg-white text-red-600 hover:bg-red-50"
                disabled={busy}
                onClick={onDelete}
              >
                <Trash2 size={14} />
                Delete
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
