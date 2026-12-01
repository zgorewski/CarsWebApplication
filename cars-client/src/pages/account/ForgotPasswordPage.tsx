import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthCard, TextField } from '../../components/AuthCard';
import { accountService } from '../../services/accountService';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Podaj adres e-mail.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      setMessage((await accountService.forgotPassword(email.trim())).message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się wysłać wiadomości.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Nie pamiętasz hasła?" footer={<Link to="/login">Wróć do logowania</Link>}>
      {message ? (
        <div className="feedback feedback--success" data-testid="forgot-success">
          {message}
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <p className="muted">Podaj adres e-mail konta – wyślemy link do ustawienia nowego hasła.</p>
          <TextField id="email" label="E-mail" type="email" value={email} error={error ?? undefined} onChange={setEmail} autoComplete="email" />
          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? 'Wysyłanie…' : 'Wyślij link'}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
