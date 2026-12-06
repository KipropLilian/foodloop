import { useState } from 'react';
import { loadSession, saveSession, type Session } from './api';
import AuthPanel from './components/AuthPanel';
import DonorView from './components/DonorView';
import ImpactCard from './components/ImpactCard';
import FoodIllustration from './components/FoodIllustration';
import ResidentView from './components/ResidentView';

type Notice = { kind: 'ok' | 'error'; text: string };

export default function App() {
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [notice, setNotice] = useState<Notice | null>(null);

  function handleSession(next: Session | null) {
    saveSession(next);
    setSession(next);
    setNotice(null);
  }

  return (
    <div className="app">
      <header className="top">
        <div>
          <h1>FoodLoop</h1>
          <p className="tagline">Surplus food from local businesses, reserved before it goes to waste.</p>
        </div>
        <FoodIllustration />
        {session && (
          <div className="account">
            <span className="muted">{session.user.name} · {session.user.role === 'DONOR' ? 'Donor' : 'Resident'}</span>
            <button onClick={() => handleSession(null)}>Log out</button>
          </div>
        )}
      </header>

      <ImpactCard />

      {notice && (
        <div className={`banner ${notice.kind}`} role="status">
          {notice.text}
          <button className="dismiss" onClick={() => setNotice(null)} aria-label="Dismiss">×</button>
        </div>
      )}

      {session ? (
        session.user.role === 'DONOR' ? (
          <DonorView session={session} notify={(kind, text) => setNotice({ kind, text })} />
        ) : (
          <ResidentView session={session} notify={(kind, text) => setNotice({ kind, text })} />
        )
      ) : (
        <AuthPanel onSession={handleSession} />
      )}
    </div>
  );
}
