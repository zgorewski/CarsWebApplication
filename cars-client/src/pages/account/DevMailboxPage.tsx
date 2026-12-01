import { useCallback, useEffect, useState } from 'react';
import { ErrorMessage, EmptyState, Loading } from '../../components/Feedback';
import { accountService } from '../../services/accountService';
import type { DevEmail } from '../../services/accountService';

/**
 * Skrzynka deweloperska: wiadomości, które Cars.API zapisuje zamiast wysyłać, gdy nie skonfigurowano SMTP.
 * Pozwala przejść rejestrację i reset hasła lokalnie (linki prowadzą do tej aplikacji).
 */
export function DevMailboxPage() {
  const [emails, setEmails] = useState<DevEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    accountService
      .devEmails()
      .then(setEmails)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Błąd'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  return (
    <section>
      <div className="page-header">
        <h1>Skrzynka deweloperska</h1>
        <button type="button" className="btn btn--secondary" onClick={load}>
          Odśwież
        </button>
      </div>
      <p className="muted">
        Wiadomości wysłane przez Cars.API w trybie Development (bez serwera SMTP). Po skonfigurowaniu SMTP w User Secrets
        e-maile trafiają na prawdziwe skrzynki.
      </p>
      {loading && <Loading />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && emails.length === 0 && <EmptyState>Brak wiadomości.</EmptyState>}
      <div className="mailbox">
        {emails.map((m) => (
          <article key={m.sentAt + m.to + m.subject} className="mailbox__item">
            <header>
              <strong>{m.subject}</strong>
              <span className="muted">
                do: {m.to} · {new Date(m.sentAt).toLocaleString('pl-PL')}
              </span>
            </header>
            {m.links.map((link) => (
              <a key={link} href={link} className="btn btn--small">
                Otwórz link z wiadomości
              </a>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
