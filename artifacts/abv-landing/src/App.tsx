import { useEffect, useRef } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { ThankYou } from "./pages/ThankYou";
import { AuditLanding } from "./pages/AuditLanding";
import { AdminVideo } from "./pages/AdminVideo";
import { WebinarRegistration } from "./pages/WebinarRegistration";
import { WebinarThankYou } from "./pages/WebinarThankYou";
import { DiscoveryCall } from "./pages/DiscoveryCall";
import { Speaking } from "./pages/Speaking";
import { Advisors, AdvisorsConfirmed } from "./pages/Advisors";
import { VideoPlayer } from "./components/VideoPlayer";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Problem } from "./components/Problem";
import { PlatformShowcase } from "./components/PlatformShowcase";
import { HireAHuman } from "./components/HireAHuman";
import { BeforeAfter } from "./components/BeforeAfter";
import { Testimonials } from "./components/Testimonials";
import { AboutJared } from "./components/AboutJared";
import { FAQ } from "./components/FAQ";
import { AuditReportPreview } from "./components/AuditReportPreview";
import { AuditForm } from "./components/AuditForm";
import { DirectJoin } from "./components/DirectJoin";
import { FinalClose } from "./components/FinalClose";
import { StickyJoinBar } from "./components/StickyJoinBar";
import { Footer } from "./components/Footer";
import { Privacy, Terms } from "./pages/Legal";
import { trackPixel } from "./lib/pixel";

const queryClient = new QueryClient();

function LandingPage() {
  return (
    <div className="w-full">
      <Nav />
      <StickyJoinBar />

      {/* 1. Hook — hero with single primary CTA */}
      <Hero />

      {/* 2. Empathy — establish the problem / why this matters */}
      <Problem />

      {/* 3. Features — platform showcase (big feature) */}
      <PlatformShowcase />

      {/* 4. Services — done-for-you tiers (feature cards) */}
      <HireAHuman />

      {/* 5. Proof — before/after transformation */}
      <BeforeAfter />

      {/* 6. Social proof — testimonials / reviews */}
      <Testimonials />

      {/* 7. Credibility — about the host */}
      <AboutJared />

      {/* 8. FAQ — reduce hesitation */}
      <FAQ />

      {/* 9. Audit offer — the primary conversion path */}
      <AuditReportPreview />
      <AuditForm />

      {/* 10. Direct join — for visitors ready to commit */}
      <DirectJoin />

      {/* 11. Final CTA wrap-up */}
      <FinalClose />

      <Footer />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/thank-you" component={ThankYou} />
      <Route path="/audit" component={AuditLanding} />
      <Route path="/webinar-registration" component={WebinarRegistration} />
      <Route path="/webinar-thank-you" component={WebinarThankYou} />
      <Route path="/discovery-call" component={DiscoveryCall} />
      <Route path="/speaking" component={Speaking} />
      <Route path="/advisors/confirmed" component={AdvisorsConfirmed} />
      <Route path="/advisors" component={Advisors} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/admin/video" component={AdminVideo} />
      <Route component={NotFound} />
    </Switch>
  );
}

function RoutePageViews() {
  const [location] = useLocation();
  const firstLocation = useRef<string | null>(null);
  useEffect(() => {
    // index.html sends the first PageView; only client-side route changes need another.
    if (firstLocation.current === null) {
      firstLocation.current = location;
    } else if (firstLocation.current !== location) {
      firstLocation.current = location;
      trackPixel("PageView");
    }
  }, [location]);
  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <RoutePageViews />
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
