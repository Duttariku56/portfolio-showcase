import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "framer-motion";
import { Toaster } from "@/components/ui/sonner";
import { EASE_OUT } from "@/lib/motion";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { PfPage } from "@/components/pf/PfLayout";

import { seo } from "@/lib/seo";
import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <PfPage>
      <section className="pagehero">
        <div className="wrap">
          <p className="eyebrow">404</p>
          <h1>This page is not here.</h1>
          <p className="lede">
            The link may be old. The work and the contact page are the best places to start.
          </p>
          <div className="actions">
            <Link className="pill" to="/work">
              See the work
            </Link>
            <Link className="u" to="/">
              Home
            </Link>
            <Link className="u" to="/contact">
              Contact
            </Link>
          </div>
        </div>
      </section>
    </PfPage>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sorry, that didn't load properly. Please try again.
        </p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => {
    const defaults = seo();
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        ...defaults.meta,
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        {
          rel: "preload",
          href: "/fonts/creato-display/creato-display-400.woff2",
          as: "font",
          type: "font/woff2",
          crossOrigin: "anonymous",
        },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <QueryClientProvider client={queryClient}>
        <Outlet />
        <Toaster />
      </QueryClientProvider>
    );
  }

  return (
    // reducedMotion="user" makes every Framer Motion animation in the app
    // (not just the ones with an explicit useReducedMotion() check) defer
    // to the OS-level prefers-reduced-motion setting automatically.
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
        <CustomCursor />
        <Toaster />
      </QueryClientProvider>
    </MotionConfig>
  );
}
