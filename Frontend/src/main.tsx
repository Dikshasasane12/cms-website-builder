import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";
import "./Styles/theme.css";
import CmsMain from "./Portals/CMS/CmsMain";
import LandingPage from "./Landing/LandingPage";
import AuthPage from "./Landing/AuthPage";
import { PublicSiteBySlugRoute } from "./Portals/CMS/pages/PublicSite";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
        <Route path="/s/:slug" element={<PublicSiteBySlugRoute />} />
        <Route path="/cms/*" element={<CmsMain />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
