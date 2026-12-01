import type { ReactNode } from 'react';

export function AuthCard({ title, children, footer }: { title: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <section className="auth-card">
      <h1>{title}</h1>
      {children}
      {footer && <div className="auth-card__footer">{footer}</div>}
    </section>
  );
}

interface TextFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  error?: string;
  autoComplete?: string;
  onChange: (value: string) => void;
}

export function TextField({ id, label, type = 'text', value, error, autoComplete, onChange }: TextFieldProps) {
  return (
    <div className={`form__field${error ? ' form__field--invalid' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} type={type} value={value} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
      {error && <span className="form__error">{error}</span>}
    </div>
  );
}
