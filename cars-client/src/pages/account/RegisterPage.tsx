import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthCard, TextField } from '../../components/AuthCard';
import { accountService } from '../../services/accountService';
import { ApiError } from '../../services/api';
import { mapServerErrors } from '../../services/formErrors';

export function RegisterPage() {
  const [values, setValues] = useState({ email: '', displayName: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (field: keyof typeof values) => (value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: '' }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!values.email.trim()) errs.email = 'Podaj adres e-mail.';
    if (values.displayName.trim().length < 2) errs.displayName = 'Nazwa musi mieć co najmniej 2 znaki.';
    if (!values.password) errs.password = 'Podaj hasło.';
    if (values.password !== values.confirmPassword) errs.confirmPassword = 'Hasła nie są takie same.';
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;

    setSubmitting(true);
    try {
      const res = await accountService.register({
        email: values.email.trim(),
        displayName: values.displayName.trim(),
        password: values.password,
      });
      setDone(res.message);
    } catch (err) {
      if (err instanceof ApiError && err.validationErrors) setErrors(mapServerErrors(err.validationErrors));
      else setErrors({ form: err instanceof Error ? err.message : 'Rejestracja nie powiodła się.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <AuthCard title="Sprawdź skrzynkę e-mail" footer={<Link to="/login">Przejdź do logowania</Link>}>
        <div className="feedback feedback--success" data-testid="register-success">
          {done}
        </div>
        <p className="muted">
          Wysłaliśmy link aktywacyjny na adres <strong>{values.email}</strong>. Po kliknięciu linku możesz się zalogować.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Rejestracja" footer={<span>Masz już konto? <Link to="/login">Zaloguj się</Link></span>}>
      {errors.form && <div className="feedback feedback--error">{errors.form}</div>}
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <TextField id="email" label="E-mail" type="email" value={values.email} error={errors.email} onChange={set('email')} autoComplete="email" />
        <TextField id="displayName" label="Nazwa wyświetlana" value={values.displayName} error={errors.displayName} onChange={set('displayName')} autoComplete="nickname" />
        <TextField id="password" label="Hasło" type="password" value={values.password} error={errors.password} onChange={set('password')} autoComplete="new-password" />
        <TextField id="confirmPassword" label="Powtórz hasło" type="password" value={values.confirmPassword} error={errors.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" />
        <p className="hint">Hasło: min. 6 znaków, wielka i mała litera, cyfra oraz znak specjalny.</p>
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? 'Tworzenie konta…' : 'Zarejestruj'}
        </button>
      </form>
    </AuthCard>
  );
}
