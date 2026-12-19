import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import './IndexCMS.css';

import ConfigCMS from './ConfigCMS';
import PublicSite from './pages/PublicSite';
import MyWebsites from './pages/MyWebsites';
import HostRouter from './components/HostRouter';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <HostRouter>
                <Routes>
                    <Route path="/" element={<ConfigCMS />} />
                    <Route path="/sites" element={<MyWebsites />} />
                    <Route path="/site/:id" element={<PublicSite />} />
                </Routes>
            </HostRouter>
        </BrowserRouter>
    </StrictMode>
);