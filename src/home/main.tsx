import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import { mount } from '@/lib/mount';
import { decodeHash } from '@/lib/share';
import HomeApp from './HomeApp';
import '@/index.css';

// Links shared before the diff checker moved to /diff-checker/ look like /#<texts>
if (decodeHash(window.location.hash)) {
  window.location.replace(`/diff-checker/${window.location.hash}`);
} else {
  mount(document.getElementById('root')!, <HomeApp />);
}
