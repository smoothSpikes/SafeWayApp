
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Service Worker Registration with relative path for subfolder support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((registration) => {
      console.log('SafeWay SW Registered: ', registration.scope);
    }).catch((error) => {
      console.log('SafeWay SW Registration Failed: ', error);
    });
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
