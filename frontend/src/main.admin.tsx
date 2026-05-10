import React from 'react';
import ReactDOM from 'react-dom/client';
import { StandaloneAdminApp } from './StandaloneAdminApp';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <StandaloneAdminApp />
  </React.StrictMode>
);
