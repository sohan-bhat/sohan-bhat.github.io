import React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import App from './App';

// Writes the page in the browser, for the dev server only.
export default function render() {
    flushSync(() => createRoot(document.getElementById('root')).render(<App path={window.location.pathname} />));
}
