import { HashRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider, useT } from './i18n/LanguageContext';
import { LanguageToggle } from './i18n/LanguageToggle';
import { ui } from './i18n/ui';
import { HomePage } from './pages/HomePage';
import { LevelRoute } from './pages/LevelPage';
import { SandboxPage } from './pages/SandboxPage';
import { ProgressProvider } from './progress/useProgress';
import './styles.css';

function TopBar() {
  const t = useT();
  return (
    <header className="top-bar">
      <Link to="/" className="brand" aria-label={`${t(ui.nav_home)} — ${t(ui.appName)}`}>
        <span aria-hidden>🌐</span> {t(ui.appName)}
      </Link>
      <LanguageToggle />
    </header>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ProgressProvider>
        <HashRouter>
          <TopBar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/level/:id" element={<LevelRoute />} />
            <Route path="/sandbox" element={<SandboxPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </ProgressProvider>
    </LanguageProvider>
  );
}
