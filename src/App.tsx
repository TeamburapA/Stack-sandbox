import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { HomePage } from './pages/HomePage';
import { LevelRoute } from './pages/LevelPage';
import { SandboxPage } from './pages/SandboxPage';
import { ProgressProvider } from './progress/useProgress';
import { ShellProvider } from './shell/Shell';
import { ThemeProvider } from './theme/ThemeContext';
import './styles.css';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ProgressProvider>
          <ShellProvider>
            <HashRouter>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/level/:id" element={<LevelRoute />} />
                <Route path="/sandbox" element={<SandboxPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </HashRouter>
          </ShellProvider>
        </ProgressProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
