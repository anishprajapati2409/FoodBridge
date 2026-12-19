import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { DemoUserProvider } from './context/DemoUserContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <DemoUserProvider>
        <App />
      </DemoUserProvider>
    </BrowserRouter>
  </React.StrictMode>
);
