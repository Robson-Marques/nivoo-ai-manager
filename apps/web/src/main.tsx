import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LiquiBackdrop } from '@liqui-design/glass';
import '@liqui-design/glass/tokens.css';
import '@liqui-design/glass/styles.css';
import './styles.css';
import { Layout } from './Layout';
import { Contas } from './pages/Contas';
import { Diagnostico } from './pages/Diagnostico';
import { Inicio } from './pages/Inicio';
import { Modelos } from './pages/Modelos';
import { Projeto } from './pages/Projeto';
import { VideoStudio } from './pages/VideoStudio';
import { StudioHome } from './pages/StudioHome';
import { TelaDeEntrada } from './TelaDeEntrada';
import { PreviaEmNovaAba } from './pages/PreviaRemota';

function App() {
  return (
    <BrowserRouter>
      <LiquiBackdrop className="nv-app-backdrop" backdrop={<div className="nv-app-backdrop-scene" aria-hidden="true" />}>
        <div className="nv-app-layer">
          <TelaDeEntrada />
          <Routes>
            <Route path="/previa/:pid" element={<PreviaEmNovaAba />} />
            <Route element={<Layout />}>
              <Route path="/" element={<Inicio />} />
              <Route path="/p/:pid" element={<Projeto />} />
              <Route path="/p/:pid/studio" element={<VideoStudio />} />
              <Route path="/studio" element={<StudioHome />} />
              <Route path="/studio/:pid" element={<VideoStudio />} />
              <Route path="/p/:pid/c/:cid" element={<Projeto />} />
              <Route path="/agentes" element={<Modelos />} />
              <Route path="/modelos" element={<Modelos />} />
              <Route path="/contas" element={<Contas />} />
              <Route path="/diagnostico" element={<Diagnostico />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </div>
      </LiquiBackdrop>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
