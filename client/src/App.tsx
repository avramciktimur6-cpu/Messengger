import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Messenger from './pages/Messenger';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import PremiumPage from './pages/PremiumPage';
import NftGiftsPage from './pages/NftGiftsPage';
import StarsPage from './pages/StarsPage';
import SearchPage from './pages/SearchPage';
import BotPage from './pages/BotPage';
import ContactsPage from './pages/ContactsPage';
import PrivacyPage from './pages/PrivacyPage';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-950">
        <div className="text-gray-500 dark:text-gray-400">Загрузка...</div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
};

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/premium"
        element={
          <ProtectedRoute>
            <PremiumPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/gifts"
        element={
          <ProtectedRoute>
            <NftGiftsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/stars"
        element={
          <ProtectedRoute>
            <StarsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/search"
        element={
          <ProtectedRoute>
            <SearchPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bot/:username"
        element={
          <ProtectedRoute>
            <BotPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contacts"
        element={
          <ProtectedRoute>
            <ContactsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/privacy"
        element={
          <ProtectedRoute>
            <PrivacyPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Messenger />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
