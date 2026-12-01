import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthCard, TextField } from '../../components/AuthCard';
import { accountService } from '../../services/accountService';
import { ApiError } from '../../services/api';
import { mapServerErrors } from '../../services/formErrors';

/** Strona z linku w e-mailu: /reset-password?email=...&token=... */
export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';
  const token = params.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!email || !token) {
    return (
      <AuthCard title="Zmiana hasła" footer={<Link to="/forgot-password">Wyślij nowy link</Link>}>
        <div className="feedback feedback--error">Link do zmiany hasła jest niekompletny.</div>
      </AuthCard>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) return setErrors({ newPassword: 'Podaj nowe hasło.' });
    if (password !== confirm) return setErrors({ confirm: 'Hasła nie są takie same.' });
    setSubmitting(true);
    setErrors({});
    try {
      setDone((await accountService.resetPassword(email, token, password)).message);
    } catch (err) {
      if (err instanceof ApiError && err.validationErrors) setErrors(mapServerErrors(err.validationErrors));
      else setErrors({ form: err instanceof Error ? err.message : 'Nie udało się zmienić hasła.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Ustaw nowe hasło" footer={<Link to="/login">Przejdź do logowania</Link>}>
      {done ? (
        <div className="feedback feedback--success" data-testid="reset-success">
          {done}
        </div>
      ) : (
        <>
          {errors.form && <div className="feedback feedback--error">{errors.form}</div>}
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <p className="muted">
              Konto: <strong>{email}</strong>
            </p>
            <TextField id="newPassword" label="Nowe hasło" type="password" value={password} error={errors.newPassword} onChange={setPassword} autoComplete="new-password" />
            <TextField id="confirm" label="Powtórz hasło" type="password" value={confirm} error={errors.confirm} onChange={setConfirm} autoComplete="new-password" />
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? 'Zapisywanie…' : 'Zmień hasło'}
            </button>
          </form>
        </>
      )}
    </AuthCard>
  );
}
