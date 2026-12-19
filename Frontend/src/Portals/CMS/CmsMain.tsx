import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";

import "./IndexCMS.css";

import ConfigCMS from "./ConfigCMS";
import MyWebsites from "./pages/MyWebsites";
import PublicSite from "./pages/PublicSite";
import { useCmsUser } from "./auth/useCmsUser";

function RequireCmsAuth({ children }: { children: ReactNode }) {
    const { loggedIn } = useCmsUser();
    const location = useLocation();

    if (loggedIn) return children;

    const returnUrl = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={`/login?returnUrl=${encodeURIComponent(returnUrl)}`} replace />;
}

const CmsMain = () => (
    <Routes>
        <Route index element={<RequireCmsAuth><ConfigCMS /></RequireCmsAuth>} />
        <Route path="sites" element={<RequireCmsAuth><MyWebsites /></RequireCmsAuth>} />
        <Route path="site/:id" element={<PublicSite />} />
        <Route path="login" element={<Navigate to="/login" replace />} />
        <Route path="register" element={<Navigate to="/signup" replace />} />
    </Routes>
);

export default CmsMain;