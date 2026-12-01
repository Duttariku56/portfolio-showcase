import { PfLegacyFrame } from "@/components/pf/PfLayout";
import "@/styles/home.css";

/**
 * Page frame for the older pages (Skills, Achievements, Photos, CMS case studies): the portfolio header and footer
 * around the page's own content, so the whole site shares one frame.
 */
export function SiteLayout({
  children,
  className = "",
}: {
  children: React.ReactNode;
  /** Kept for existing callers; the header is always shown. */
  hideHeader?: boolean;
  className?: string;
}) {
  return (
    <div className={`min-h-screen bg-background ${className}`}>
      <PfLegacyFrame>{children}</PfLegacyFrame>
    </div>
  );
}
