import { useEffect } from 'react';
import { Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { USE_MOCKS } from '../api/client';
import { DiagnosisPage } from '../pages/diagnosis/DiagnosisPage';
import { SimulatorPage } from '../pages/simulator/SimulatorPage';
import styles from './App.module.css';

function Layout() {
  const page = useLocation().pathname.split('/')[1];
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  return (
    <>
      <header className={styles.bar}>
        <div className={styles.inner}>
          <span className={styles.name}>Network console</span>
          <nav className={styles.nav} aria-label="Main">
            <NavLink to="/diagnosis">AI Diagnosis</NavLink>
            <NavLink to="/simulator">RL Simulator</NavLink>
          </nav>
          {USE_MOCKS && <span className={styles.sample}>Sample data</span>}
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/diagnosis/:anomalyId?" element={<DiagnosisPage />} />
        <Route path="/simulator" element={<SimulatorPage />} />
        <Route path="*" element={<Navigate to="/diagnosis" replace />} />
      </Route>
    </Routes>
  );
}
