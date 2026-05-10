import React from 'react';
import ReactDOM from 'react-dom/client';
import { StandaloneParentApp } from './StandaloneParentApp';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <StandaloneParentApp />
  </React.StrictMode>
);
