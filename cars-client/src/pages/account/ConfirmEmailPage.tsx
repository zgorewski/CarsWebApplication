import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthCard } from '../../components/AuthCard';
import { Loading } from '../../components/Feedback';
import { accountService } from '../../services/accountService';

/** Strona z linku w e-mailu: /confirm-email?userId=...&token=... */
export function ConfirmEmailPage() {
  const [params] = useSearchParams();
  const [state, setState] = useState<{ ok: boolean; message: string } | null>(null);
  const sent = useRef(false); // StrictMode wywołuje efekt dwa razy – potwierdzamy tylko raz

  useEffect(() => {
    const userId = params.get('userId');
    const token = params.get('token');
    if (!userId || !token) {
      setState({ ok: false, message: 'Link potwierdzający jest niekompletny.' });
      return;
    }
    if (sent.current) return;
    sent.current = true;
    accountService
      .confirmEmail(userId, token)
      .then((res) => setState({ ok: true, message: res.message }))
      .catch((err: unknown) => setState({ ok: false, message: err instanceof Error ? err.message : 'Nie udało się potwierdzić adresu.' }));
  }, [params]);

  return (
    <AuthCard title="Potwierdzenie adresu e-mail" footer={<Link to="/login">Przejdź do logowania</Link>}>
      {!state && <Loading text="Potwierdzanie adresu e-mail…" />}
      {state && (
        <div className={`feedback ${state.ok ? 'feedback--success' : 'feedback--error'}`} data-testid="confirm-result">
          {state.message}
        </div>
      )}
    </AuthCard>
  );
}
