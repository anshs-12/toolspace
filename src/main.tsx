import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import { mount } from '@/lib/mount';
import App from './App';
import { readPage } from './variant';
import './index.css';

// Entry for the diff pages (/diff-checker/ and /json-diff/); the home page uses home/main.tsx, the JSON tools tools/main.tsx
const root = document.getElementById('root')!;

mount(root, <App variant={readPage(root) === 'json-diff' ? 'json' : 'text'} />);
