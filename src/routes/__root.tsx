import { createRootRoute, HeadContent, isRedirect, Outlet, redirect, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { readExamGateCache, loadExamGate } from "@/features/exam/gate-cache";
import { ExamHold } from "@/features/exam/hold";
import { PlatformShell } from "@/features/platform/shell";
import appCss from "../styles.css?url";

const APP_NAME = "Klopt";

export const Route = createRootRoute({
  beforeLoad: async ({ location }) => {
    const cached = readExamGateCache();
    const gate = cached ?? await loadExamGate().catch((error) => {
      if (isRedirect(error)) throw error;
      return null;
    });
    if (cached) void loadExamGate().catch(() => undefined);
    if (!gate?.locked) return;
    const here = location.pathname.replace(/\/$/, "");
    if (here.toUpperCase() === `/toets/${gate.code}`.toUpperCase()) return;
    throw redirect({ to: "/toets/$code", params: { code: gate.code } });
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: `${APP_NAME} — schoolplatform` },
      {
        name: "description",
        content: "Startpagina van Klopt, het schoolplatform van Instituut Heilig Hart.",
      },
      { name: "theme-color", content: "#327E9E" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Klopt" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
      },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: () => (
    <html lang="nl" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-page font-sans text-ink antialiased">
        <PreviewHostBridge />
        <AuthProvider>
          <ExamHold>
            <PlatformShell>
              <Outlet />
            </PlatformShell>
          </ExamHold>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});

export { APP_NAME };
