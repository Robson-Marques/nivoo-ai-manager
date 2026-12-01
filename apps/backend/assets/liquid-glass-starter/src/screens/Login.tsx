import { useState } from 'react';
import { GlassControl, GlassInput, Surface } from '../App';

/** Login IS part of the interface: it uses the same glass surface as every
 * other screen, never a plain card. */
export function Login({ onLogin }: { onLogin: () => void }) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  return (
    <div className="lg-login">
      <Surface className="lg-login-card" contentClassName="lg-login-inner">
        <span className="lg-brand">
          <GlassControl className="lg-brand-mark" small><i>N</i></GlassControl>
          <strong>Gestão de Clientes</strong>
        </span>
        <div>
          <h1 className="lg-title">Entrar</h1>
          <p className="lg-muted" style={{ margin: '4px 0 0' }}>
            Acesse o painel de gestão de clientes.
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onLogin();
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div className="lg-field">
            <label htmlFor="user">Usuário</label>
          <GlassInput id="user" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" />
          </div>
          <div className="lg-field">
            <label htmlFor="pass">Senha</label>
          <GlassInput id="pass" type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" />
          </div>
          <GlassControl><button type="submit" className="lg-btn">Entrar</button></GlassControl>
        </form>
      </Surface>
    </div>
  );
}
