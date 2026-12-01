import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ConfirmEmailPage } from './pages/account/ConfirmEmailPage';
import { DevMailboxPage } from './pages/account/DevMailboxPage';
import { ForgotPasswordPage } from './pages/account/ForgotPasswordPage';
import { LoginPage } from './pages/account/LoginPage';
import { RegisterPage } from './pages/account/RegisterPage';
import { ResetPasswordPage } from './pages/account/ResetPasswordPage';
import { CarCreatePage } from './pages/CarCreatePage';
import { CarDetailsPage } from './pages/CarDetailsPage';
import { CarEditPage } from './pages/CarEditPage';
import { CarListPage } from './pages/CarListPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />

        {/* konto – dostępne bez logowania */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/confirm-email" element={<ConfirmEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        {import.meta.env.DEV && <Route path="/dev/mailbox" element={<DevMailboxPage />} />}

        {/* trasy chronione – wymagają ważnego JWT */}
        <Route element={<ProtectedRoute />}>
          <Route path="/cars" element={<CarListPage />} />
          <Route path="/cars/new" element={<CarCreatePage />} />
          <Route path="/cars/:id" element={<CarDetailsPage />} />
          <Route path="/cars/:id/edit" element={<CarEditPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
