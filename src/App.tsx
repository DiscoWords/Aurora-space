import { HashRouter } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import { AppShell } from './components/AppShell';

export default function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </HashRouter>
  );
}
