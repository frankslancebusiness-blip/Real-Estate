import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { FloatingWhatsApp } from "./components/site/FloatingWhatsApp";
import { Footer } from "./components/site/Footer";
import { Header } from "./components/site/Header";
import { PageTransition } from "./components/site/PageTransition";
import { PhoneWelcomeModal } from "./components/site/PhoneWelcomeModal";
import { ProtectedContactProvider } from "./components/site/useProtectedContact";
import { AboutPage } from "./pages/AboutPage";
import { BuyPage } from "./pages/BuyPage";
import { ContactPage } from "./pages/ContactPage";
import { CustomerPortalPage } from "./pages/CustomerPortalPage";
import { HomeLoanPage } from "./pages/HomeLoanPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { PropertiesPage } from "./pages/PropertiesPage";
import { PropertyDetailPage } from "./pages/PropertyDetailPage";
import { SellPage } from "./pages/SellPage";
import { ServicesPage } from "./pages/ServicesPage";
import { TermsPage } from "./pages/TermsPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <ProtectedContactProvider>
      <ScrollToTop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-gold focus:px-4 focus:py-3 focus:text-sm focus:text-ink"
      >
        Skip to content
      </a>
      <Header />
      <PageTransition>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/properties" element={<PropertiesPage />} />
          <Route path="/properties/:slug" element={<PropertyDetailPage />} />
          <Route path="/home-loan" element={<HomeLoanPage />} />
          <Route path="/customer" element={<CustomerPortalPage />} />
          <Route path="/buy" element={<BuyPage />} />
          <Route path="/sell" element={<SellPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/terms-and-conditions" element={<TermsPage />} />
          <Route path="/privacy-policy" element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </PageTransition>
      <Footer />
      <FloatingWhatsApp />
      <PhoneWelcomeModal />
    </ProtectedContactProvider>
  );
}
