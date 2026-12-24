import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import { mount } from '@/lib/mount';
import SectionLanding from './SectionLanding';
import { readPage } from '@/variant';
import '@/index.css';

// Entry for the section landing pages (/pdf-tools/, /image-tools/ ...)
const root = document.getElementById('root')!;

mount(root, <SectionLanding page={readPage(root)} />);
