import React from 'react';
import ReactDOM from 'react-dom/client';
import { MultiApp } from './MultiApp';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MultiApp />
  </React.StrictMode>
);
