import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import PublicLayout from "./components/PublicLayout";
import TopProgressBar from "./components/TopProgressBar";
import Home from "./Pages/Home";
import { initAnalytics, trackPageView } from "./utils/analytics";
import { PROJECTS_PATH, SERVICE_LINES } from "./utils/navigation";

const LumenPos = lazy(() => import("./Pages/Website"));
const ServicePage = lazy(() => import("./Pages/ServicePage"));
const ProjectsPage = lazy(() => import("./Pages/PublicProjects"));
const ProjectDetails = lazy(() => import("./components/ProjectDetail"));
const LegalPage = lazy(() => import("./Pages/LegalPage"));
const Login = lazy(() => import("./Pages/Login"));
const Dashboard = lazy(() => import("./Pages/Dashboard"));
const ProtectedRoute = lazy(() => import("./components/ProtectedRoute"));
const NotFoundPage = lazy(() => import("./Pages/404"));

const [posLine, ...agencyLines] = SERVICE_LINES;

function AnalyticsTracker() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      trackPageView(pathname + search, document.title);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname, search]);

  return null;
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AnalyticsTracker />
        <TopProgressBar />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path={posLine.path} element={<LumenPos />} />
            {agencyLines.map((line) => (
              <Route key={line.key} path={line.path} element={<ServicePage line={line} />} />
            ))}
            <Route path={PROJECTS_PATH} element={<ProjectsPage />} />
            <Route path="/project/:slug" element={<div className="pt-[71px]"><ProjectDetails /></div>} />
            <Route path="/aviso-legal" element={<LegalPage type="legal" />} />
            <Route path="/privacidad" element={<LegalPage type="privacy" />} />
            <Route path="/cookies" element={<LegalPage type="cookies" />} />
          </Route>
          <Route path="/login" element={<Suspense fallback={null}><Login /></Suspense>} />
          <Route
            path="/dashboard/*"
            element={
              <Suspense fallback={null}>
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              </Suspense>
            }
          />
          <Route path="*" element={<Suspense fallback={null}><NotFoundPage /></Suspense>} />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}
