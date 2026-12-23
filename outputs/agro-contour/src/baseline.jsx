import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/BaselineApp';
import { StoreProvider } from './app/Store';
import { createMockApi } from './shared/api';
import './styles.css';
const api = createMockApi();
createRoot(document.getElementById('root')).render(<React.StrictMode><StoreProvider api={api}><App/></StoreProvider></React.StrictMode>);
