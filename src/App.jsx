import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { useState, lazy, Suspense } from "react";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";

const Navbar = lazy(() => import("./components/Navbar"));
const Home = lazy(() => import("./Pages/Home"));
const About = lazy(() => import("./Pages/About"));
const WelcomeScreen = lazy(() => import("./Pages/WelcomeScreen"));
const Footer = lazy(() => import("./components/Footer"));
const Login = lazy(() => import("./Pages/Login"));
const Dashboard = lazy(() => import("./Pages/Dashboard"));
const ProtectedRoute = lazy(() => import("./components/ProtectedRoute"));
const Website = lazy(() => import("./Pages/Website"));
const ContactPage = lazy(() => import("./Pages/Contact"));
const ProjectDetails = lazy(() => import("./components/ProjectDetail"));
const NotFoundPage = lazy(() => import("./Pages/404"));
const HeroLab = lazy(() => import("./Pages/HeroLab"));

function App() {
  const [showWelcome, setShowWelcome] = useState(true);

  const landingPage = (
    <Suspense fallback={null}>
      <div inert={showWelcome ? "" : undefined} aria-hidden={showWelcome || undefined}>
        <Navbar />
        <Home />
        <Suspense fallback={<div className="h-20" />}>
          <Website />
        </Suspense>
        <About />
        <Suspense fallback={<div className="h-20" />}>
          <ContactPage />
        </Suspense>
        <Footer />
      </div>
      {showWelcome && <WelcomeScreen onLoadingComplete={() => setShowWelcome(false)} />}
    </Suspense>
  );

  return (
    <HelmetProvider>
      <BrowserRouter>
        <Routes>
          {/* PUBLIC */}
          <Route path="/" element={landingPage} />

          <Route path="/lab-hero">
            <Route index element={<Navigate to="v5" replace />} />
            <Route
              path="v5"
              element={
                <Suspense fallback={<div className="min-h-screen bg-white" />}>
                  <HeroLab />
                </Suspense>
              }
            />
            <Route path=":variantId" element={<Navigate to="../v5" replace />} />
          </Route>

          <Route path="/project/:slug" element={<ProjectPageLayout />} />

          {/* AUTH */}
          <Route path="/login" element={<Suspense fallback={null}><Login /></Suspense>} />

          {/* ADMIN (PROTECTED) */}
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

          {/* 404 */}
          <Route
            path="*"
            element={
              <Suspense fallback={null}>
                <NotFoundPage />
              </Suspense>
            }
          />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}

const ProjectPageLayout = () => (
  <>
    <Suspense fallback={<div className="min-h-screen" />}>
      <ProjectDetails />
    </Suspense>
    <Suspense fallback={null}>
      <Footer />
    </Suspense>
  </>
);

export default App;
