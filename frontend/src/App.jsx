import { Suspense, lazy, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import Toast from './components/Toast';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import NotFoundPage from './pages/NotFoundPage';

// Lazy-loaded route chunk so customer logins never download agent dispatch code upfront
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  const [toasts, setToasts] = useState([]);

  function pushToast(message, type = 'info') {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }

  function dismissToast(id) {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <NavBar />
          <main className="page-wrap">
            <Suspense fallback={<div className="suspense-fallback">Loading agent tools…</div>}>
              <Routes>
                <Route path="/" element={<LoginPage onNotify={pushToast} />} />
                <Route
                  path="/book"
                  element={
                    <ProtectedRoute>
                      <BookParcelPage onNotify={pushToast} />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-parcels"
                  element={
                    <ProtectedRoute>
                      <MyParcelsPage onNotify={pushToast} />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/agent"
                  element={
                    <ProtectedRoute requiredRole="agent">
                      <AgentPanel onNotify={pushToast} />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </main>
          <Toast toasts={toasts} onDismiss={dismissToast} />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
