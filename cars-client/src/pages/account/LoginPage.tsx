import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthCard, TextField } from '../../components/AuthCard';
import { accountService } from '../../services/accountService';
import { ApiError } from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/cars';

  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  const sessionMessage = useAuthStore((s) => s.sessionMessage);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notConfirmed, setNotConfirmed] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setNotConfirmed(false);
    if (!email.trim() || !password) {
      setError('Podaj adres e-mail i hasło.');
      return;
    }
    setSubmitting(true);
    try {
      const auth = await accountService.login(email.trim(), password);
      login(auth);
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) setNotConfirmed(true);
      setError(err instanceof Error ? err.message : 'Nie udało się zalogować.');
      setSubmitting(false);
    }
  };

  const resend = async () => {
    const res = await accountService.resendConfirmation(email.trim());
    setInfo(res.message);
  };

  return (
    <AuthCard
      title="Logowanie"
      footer={
        <>
          <Link to="/forgot-password">Nie pamiętasz hasła?</Link>
          <span>
            Nie masz konta? <Link to="/register">Zarejestruj się</Link>
          </span>
        </>
      }
    >
      {sessionMessage && <div className="feedback feedback--warning">{sessionMessage}</div>}
      {error && (
        <div className="feedback feedback--error" role="alert">
          {error}
          {notConfirmed && (
            <div className="feedback__actions">
              <button type="button" className="btn btn--small btn--secondary" onClick={resend}>
                Wyślij link ponownie
              </button>
            </div>
          )}
        </div>
      )}
      {info && <div className="feedback feedback--success">{info}</div>}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <TextField id="email" label="E-mail" type="email" value={email} onChange={setEmail} autoComplete="email" />
        <TextField id="password" label="Hasło" type="password" value={password} onChange={setPassword} autoComplete="current-password" />
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? 'Logowanie…' : 'Zaloguj'}
        </button>
      </form>
    </AuthCard>
  );
}
