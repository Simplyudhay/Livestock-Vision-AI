import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteNav } from "../components/site-nav";
import { SiteFooter } from "../components/site-footer";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl text-emerald-deep">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-emerald-deep">Off the pasture</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          That specimen isn't in the archive.
        </p>
        <a
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-sm bg-emerald-deep px-6 py-3 text-xs font-bold uppercase tracking-widest text-cream transition-colors hover:bg-emerald-mid"
        >
          Return home
        </a>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl text-emerald-deep">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something interrupted the inference pipeline.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-sm bg-emerald-deep px-5 py-2 text-xs font-bold uppercase tracking-widest text-cream hover:bg-emerald-mid"
          >
            Try again
          </button>
          <a
            href="/"
            className="rounded-sm border border-emerald-deep/20 px-5 py-2 text-xs font-bold uppercase tracking-widest text-emerald-deep hover:bg-emerald-deep/5"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Livestock Vision AI — Cattle & Buffalo Classification" },
      {
        name: "description",
        content:
          "AI-powered image classification for cattle and buffalo. Upload a photo, get instant species prediction with confidence, Grad-CAM explainability, and biological profile.",
      },
      { name: "author", content: "Livestock Vision AI" },
      { property: "og:title", content: "Livestock Vision AI — Cattle & Buffalo Classification" },
      {
        property: "og:description",
        content:
          "AI-powered image classification for cattle and buffalo. Upload a photo, get instant species prediction with confidence, Grad-CAM explainability, and biological profile.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Livestock Vision AI — Cattle & Buffalo Classification" },
      { name: "twitter:description", content: "AI-powered image classification for cattle and buffalo. Upload a photo, get instant species prediction with confidence, Grad-CAM explainability, and biological profile." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/92bb8293-ba00-49f6-bcaf-73d6d095d9b6" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/92bb8293-ba00-49f6-bcaf-73d6d095d9b6" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Fira+Sans:wght@400;500;600;700&family=Fira+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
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

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-cream text-ink">
        <SiteNav />
        <Outlet />
        <SiteFooter />
      </div>
    </QueryClientProvider>
  );
}
