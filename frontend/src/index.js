// App entry point. Starts Google Analytics and Cloud Logging,
// then renders <App /> inside the Redux store provider.

import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import store from './redux/store';
import './styles/index.css';
import App from './App';
import { initAnalytics, installInteractionTracking } from './services/analytics';
import { installErrorLogging, logToCloud, LOG_LEVELS } from './services/logger';

initAnalytics();
installInteractionTracking();

// Cloud Logging: catch uncaught errors, and record that the app started
installErrorLogging();
logToCloud(LOG_LEVELS.INFO, 'app_loaded', {
  userAgent: navigator.userAgent,
  screen: `${window.innerWidth}x${window.innerHeight}`,
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
