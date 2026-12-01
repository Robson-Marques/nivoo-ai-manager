import { useState, type ReactNode } from 'react';
import { GlassControl, GlassInput, Surface } from '../App';

const CLIENTS = [
  { id: 'CLI-0024', name: 'Mariana Costa', email: 'mariana@exemplo.com', status: 'Ativo', date: '24/11/2026' },
  { id: 'CLI-0023', name: 'Rafael Lima', email: 'rafael@exemplo.com', status: 'Ativo', date: '23/11/2026' },
  { id: 'CLI-0022', name: 'Beatriz Alves', email: 'beatriz@exemplo.com', status: 'Pendente', date: '22/11/2026' },
  { id: 'CLI-0021', name: 'Lucas Ribeiro', email: 'lucas@exemplo.com', status: 'Inativo', date: '20/11/2026' },
];

function PageHead({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) {
  return (
    <div className="lg-page-head">
      <div>
        <div className="lg-eyebrow">{eyebrow}</div>
        <h2 className="lg-title">{title}</h2>
      </div>
      <span className="lg-spacer" />
      {action}
    </div>
  );
}

function ClientsTable() {
  return (
    <table className="lg-table">
      <thead>
        <tr>
          <th>Cliente</th>
          <th>E-mail</th>
          <th>Status</th>
          <th>Cadastro</th>
        </tr>
      </thead>
      <tbody>
        {CLIENTS.map((c) => (
          <tr key={c.id}>
            <td>
              <strong>{c.name}</strong>
              <div className="lg-muted" style={{ fontSize: 12 }}>{c.id}</div>
            </td>
            <td className="lg-muted">{c.email}</td>
            <td><span className="lg-badge">{c.status}</span></td>
            <td className="lg-muted">{c.date}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Dashboard({ onNew }: { onNew: () => void }) {
  const metrics = [
    { t: 'Clientes', v: '24', d: '+4 neste mês' },
    { t: 'Ativos', v: '18', d: '75% da base' },
    { t: 'Pendentes', v: '4', d: 'Aguardando ação' },
    { t: 'Inativos', v: '2', d: '8% da base' },
  ];
  return (
    <>
      <PageHead
        eyebrow="Painel"
        title="Visão geral"
        action={<GlassControl className="lg-control-fit"><button className="lg-btn" onClick={onNew}>+ Novo cliente</button></GlassControl>}
      />
      <div className="lg-metrics">
        {metrics.map((m) => (
          <Surface key={m.t} small contentClassName="lg-metric-inner">
            <span className="lg-muted">{m.t}</span>
            <strong>{m.v}</strong>
            <small className="lg-muted">{m.d}</small>
          </Surface>
        ))}
      </div>
      <Surface contentClassName="lg-panel-inner">
        <strong>Clientes recentes</strong>
        <ClientsTable />
      </Surface>
    </>
  );
}

export function Clients({ onNew }: { onNew: () => void }) {
  return (
    <>
      <PageHead
        eyebrow="Gestão de clientes"
        title="Clientes"
        action={<GlassControl className="lg-control-fit"><button className="lg-btn" onClick={onNew}>+ Novo cliente</button></GlassControl>}
      />
      <Surface contentClassName="lg-panel-inner">
        <strong>Lista de clientes</strong>
        <ClientsTable />
        <small className="lg-muted">Mostrando 4 de 24 clientes · Página 1 de 6</small>
      </Surface>
    </>
  );
}

export function ClientForm({ onDone }: { onDone: () => void }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  return (
    <>
      <PageHead eyebrow="Gestão de clientes" title="Novo cliente" />
      <Surface contentClassName="lg-panel-inner">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onDone();
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <div className="lg-form-grid">
            <div className="lg-field">
              <label htmlFor="nome">Nome completo</label>
              <GlassInput id="nome" value={nome} onChange={(e) => setNome(e.target.value)} />
            </div>
            <div className="lg-field">
              <label htmlFor="email">E-mail</label>
              <GlassInput id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="lg-field">
              <label htmlFor="tel">Telefone</label>
              <GlassInput id="tel" />
            </div>
            <div className="lg-field">
              <label htmlFor="status">Status</label>
              <GlassInput id="status" defaultValue="Ativo" />
            </div>
          </div>
          <div className="lg-form-actions">
            <GlassControl className="lg-control-fit"><button type="button" className="lg-btn secondary" onClick={onDone}>Cancelar</button></GlassControl>
            <GlassControl className="lg-control-fit"><button type="submit" className="lg-btn">Salvar cliente</button></GlassControl>
          </div>
        </form>
      </Surface>
    </>
  );
}
