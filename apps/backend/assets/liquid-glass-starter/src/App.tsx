import { useState, type ReactNode } from 'react';
import {
  NivooGlassRoot,
  NivooGlassBackdrop,
  NivooGlassSurface,
} from '../design-system/liquid-glass/engine/nivoo';
import { Login } from './screens/Login';
import { Dashboard, Clients, ClientForm } from './screens/Workspace';

/** Thin wrapper over the optical surface so every panel in the app uses the
 * same original engine — never a hand-rolled CSS card. Tune radius/refraction
 * per surface size as the visual selector preview does. */
export function Surface({
  children,
  className,
  contentClassName,
  small,
}: {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  small?: boolean;
}) {
  return (
    <NivooGlassSurface
      className={className}
      contentClassName={contentClassName}
      radius={small ? 18 : 22}
      refraction={small ? 80 : 110}
      bezel={small ? 16 : 22}
      blur={2}
    >
      {children}
    </NivooGlassSurface>
  );
}

type View = 'dashboard' | 'clients' | 'form';

export function App() {
  const [logged, setLogged] = useState(false);
  const [dark, setDark] = useState(false);
  const [view, setView] = useState<View>('dashboard');
  const accent = '#1d4ed8';

  return (
    <NivooGlassRoot
      className="lg-root"
      variant="crystal-glass"
      dark={dark}
      accent={accent}
      backdrop={<NivooGlassBackdrop dark={dark} />}
    >
      {!logged ? (
        <Login onLogin={() => setLogged(true)} />
      ) : (
        <div className="lg-shell">
          <Surface small className="lg-nav" contentClassName="lg-nav-inner">
            <span className="lg-brand">
              <i>N</i>
              <strong>Gestão de Clientes</strong>
            </span>
            <span className="lg-spacer" />
            <button className="lg-btn secondary" style={{ width: 'auto' }} onClick={() => setDark((v) => !v)}>
              {dark ? 'Tema claro' : 'Tema escuro'}
            </button>
            <span className="lg-avatar">JD</span>
          </Surface>

          <div className="lg-body">
            <Surface small className="lg-side" contentClassName="lg-side-inner">
              <a className={view === 'dashboard' ? 'active' : undefined} onClick={() => setView('dashboard')}>
                ◈ Visão geral
              </a>
              <a className={view === 'clients' ? 'active' : undefined} onClick={() => setView('clients')}>
                ◎ Clientes
              </a>
              <a className={view === 'form' ? 'active' : undefined} onClick={() => setView('form')}>
                ✎ Novo cliente
              </a>
              <a onClick={() => setLogged(false)}>⇦ Sair</a>
            </Surface>

            <div className="lg-main">
              {view === 'dashboard' && <Dashboard onNew={() => setView('form')} />}
              {view === 'clients' && <Clients onNew={() => setView('form')} />}
              {view === 'form' && <ClientForm onDone={() => setView('clients')} />}
            </div>
          </div>
        </div>
      )}
    </NivooGlassRoot>
  );
}
