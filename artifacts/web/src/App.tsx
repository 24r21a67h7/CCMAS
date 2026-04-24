import { useEffect, useRef } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { ClerkProvider, SignIn, SignUp, useClerk } from "@clerk/clerk-react";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NotificationsProvider } from "@/components/notifications-provider";
import HomePage from "@/pages/home";
import AlertsPage from "@/pages/alerts";
import HowItWorksPage from "@/pages/how-it-works";
import AuthorizedPage from "@/pages/authorized";
import CaseDetailPage from "@/pages/case-detail";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

const rawClerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
// Only enable Clerk if the key looks like a real Clerk publishable key
// (pk_test_… / pk_live_…). Any other value (e.g. a Supabase key pasted by
// mistake) is ignored and the app boots in public/no-auth mode instead of
// crashing the whole UI tree.
const clerkPubKey =
  typeof rawClerkKey === "string" && /^pk_(test|live)_/.test(rawClerkKey)
    ? rawClerkKey
    : undefined;
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
if (rawClerkKey && !clerkPubKey) {
  // eslint-disable-next-line no-console
  console.warn(
    "VITE_CLERK_PUBLISHABLE_KEY is set but does not look like a Clerk key (must start with pk_test_ or pk_live_). Falling back to no-auth public mode."
  );
}
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

function SignInPage() {
  // To update login providers, app branding, or OAuth settings use the Auth
  // pane in the workspace toolbar. More information can be found in the Replit docs.
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center py-12">
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
        afterSignInUrl={`${basePath}/`}
      />
    </div>
  );
}

function SignUpPage() {
  // To update login providers, app branding, or OAuth settings use the Auth
  // pane in the workspace toolbar. More information can be found in the Replit docs.
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center py-12">
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={`${basePath}/sign-in`}
        afterSignUpUrl={`${basePath}/`}
      />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/alerts" component={AlertsPage} />
      <Route path="/how-it-works" component={HowItWorksPage} />
      <Route path="/authorized" component={AuthorizedPage} />
      <Route path="/case/:id" component={CaseDetailPage} />
      <Route path="/sign-in/*?" component={SignInPage} />
      <Route path="/sign-up/*?" component={SignUpPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey!}
      proxyUrl={clerkProxyUrl}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
      appearance={{
        variables: { colorPrimary: "#2563eb" },
        layout: { logoPlacement: "inside" },
      }}
      localization={{
        signIn: {
          start: {
            title: "Welcome to MissingAlert",
            subtitle: "Sign in to help locate missing children across India",
          },
        },
        signUp: {
          start: {
            title: "Join MissingAlert",
            subtitle: "Create your community account to receive local alerts",
          },
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <NotificationsProvider>
            <Router />
            <Toaster />
          </NotificationsProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  if (!clerkPubKey) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <NotificationsProvider>
            <WouterRouter base={basePath}>
              <Router />
              <Toaster />
            </WouterRouter>
          </NotificationsProvider>
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
