import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { settingsStore, useSettings } from '../lib/settings';
import { taskStore, useSyncStatus } from '../store/taskStore';

const HOURS = [0, 1, 2, 3, 4, 5, 6];
const hourLabel = (h: number) => (h === 0 ? 'Midnight' : `${h}:00 AM`);

export function SettingsSheet({ onClose }: { onClose: () => void }) {
  const { dayEndHour } = useSettings();
  const status = useSyncStatus();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = async () => {
    setBusy(true);
    setError(null);
    try {
      await taskStore.signIn(email, password);
      setPassword('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet title="Settings" onClose={onClose}>
      <div className="setting">
        <div>
          <p className="setting-label">Day ends at</p>
          <p className="hint">Before this hour, it still counts as the day before.</p>
        </div>
        <select value={dayEndHour} onChange={(e) => settingsStore.set({ dayEndHour: Number(e.target.value) })}>
          {HOURS.map((h) => (
            <option key={h} value={h}>
              {hourLabel(h)}
            </option>
          ))}
        </select>
      </div>

      <div className="setting column">
        <p className="setting-label">Sync</p>
        {status.kind === 'local' && (
          <p className="hint">
            Local-only: tasks are saved on this device. Add Supabase keys to sync your phone and laptop (see README).
          </p>
        )}

        {status.kind === 'signed-out' && (
          <>
            <p className="hint">Sign in to sync between devices.</p>
            <input className="field" type="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input
              className="field"
              type="password"
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && signIn()}
            />
            {error && <p className="hint">{error}</p>}
            <button className="btn primary" disabled={busy || !email || !password} onClick={signIn}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </>
        )}

        {(status.kind === 'synced' || status.kind === 'syncing' || status.kind === 'error') && (
          <>
            <p className="hint">
              {status.email}
              {' · '}
              {status.kind === 'syncing' && 'syncing…'}
              {status.kind === 'synced' && `synced ${new Date(status.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`}
              {status.kind === 'error' && `couldn't sync (${status.message}). Changes are safe on this device.`}
            </p>
            <div className="sheet-actions">
              <button className="btn" onClick={() => taskStore.sync()}>
                Sync now
              </button>
              <button className="btn quiet" onClick={() => taskStore.signOut()}>
                Sign out
              </button>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}
