import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './app.css';
import '@liqui-design/glass/tokens.css';
import '@liqui-design/glass/styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
