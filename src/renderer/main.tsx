import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadAll } from './store';
import './styles/os.css';

createRoot(document.getElementById('root')!).render(<App />);
loadAll().catch((e) => { document.body.textContent = `MIN-HAPI OS could not start: ${String(e)}`; });
