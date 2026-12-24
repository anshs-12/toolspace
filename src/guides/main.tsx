import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import { mount } from '@/lib/mount';
import { readPage } from '@/variant';
import GuideApp from './GuideApp';
import type { GuideId } from './content';
import '@/index.css';

// Entry for the guide pages
const root = document.getElementById('root')!;

mount(root, <GuideApp page={readPage(root) as GuideId} />);
