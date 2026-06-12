import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "@multica/core/auth";
import { LoginPage } from "@multica/views/auth";
import { DragStrip } from "@multica/views/platform";
import { MulticaIcon } from "@multica/ui/components/common/multica-icon";

declare const __MULTICA_DESKTOP_DEMO_AUTH_BYPASS__: string | undefined;
declare const __MULTICA_DESKTOP_DEMO_AUTH_EMAIL__: string | undefined;
declare const __MULTICA_DESKTOP_DEMO_AUTH_CODE__: string | undefined;

const DEMO_AUTH_BYPASS = __MULTICA_DESKTOP_DEMO_AUTH_BYPASS__ === "true";
const DEMO_AUTH_EMAIL =
  __MULTICA_DESKTOP_DEMO_AUTH_EMAIL__ || "674828922@qq.com";
const DEMO_AUTH_CODE = __MULTICA_DESKTOP_DEMO_AUTH_CODE__ || "123456";

function requireRuntimeAppUrl(): string {
  const runtimeConfig = window.desktopAPI.runtimeConfig;
  if (!runtimeConfig.ok) {
    throw new Error(
      "Invariant violated: DesktopLoginPage rendered before App accepted runtime config",
    );
  }
  return runtimeConfig.config.appUrl;
}

export function DesktopLoginPage() {
  const webUrl = requireRuntimeAppUrl();
  const [demoAuthError, setDemoAuthError] = useState<string | null>(null);
  const demoAuthStarted = useRef(false);

  useEffect(() => {
    if (!DEMO_AUTH_BYPASS || demoAuthStarted.current) return;
    demoAuthStarted.current = true;

    const login = async () => {
      setDemoAuthError(null);
      try {
        try {
          await useAuthStore.getState().sendCode(DEMO_AUTH_EMAIL);
        } catch {
          // Demo builds may hit the 60s resend limiter; verification with the
          // fixed dev code can still succeed when a recent code row exists.
        }
        await useAuthStore.getState().verifyCode(DEMO_AUTH_EMAIL, DEMO_AUTH_CODE);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setDemoAuthError(message || "Demo auth failed");
        demoAuthStarted.current = false;
      }
    };

    void login();
  }, []);

  const handleGoogleLogin = () => {
    // Open web login page in the default browser with platform=desktop flag.
    // The web callback will redirect back via multica:// deep link with the token.
    window.desktopAPI.openExternal(
      `${webUrl}/login?platform=desktop`,
    );
  };

  return (
    <div className="flex h-screen flex-col">
      <DragStrip />
      <LoginPage
        logo={<MulticaIcon bordered size="lg" />}
        extra={
          DEMO_AUTH_BYPASS ? (
            <div className="px-6 pb-4 text-center text-xs text-muted-foreground">
              {demoAuthError
                ? `Demo auto-login failed: ${demoAuthError}`
                : `Demo auto-login as ${DEMO_AUTH_EMAIL}...`}
            </div>
          ) : undefined
        }
        onSuccess={() => {
          // Auth store update triggers AppContent re-render and shows DesktopShell.
          // Initial workspace navigation happens in routes.tsx via IndexRedirect.
        }}
        onGoogleLogin={handleGoogleLogin}
      />
    </div>
  );
}
