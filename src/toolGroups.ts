/**
 * Which tools sit in which section. Kept free of React so the build (vite.config.ts) can read it for
 * breadcrumbs and section lists; the icons and colours that go with it are in components/ToolShell.tsx.
 */
import type { PageId } from './site';

export type ToolPageId = Exclude<PageId, 'home' | 'pdf-tools' | 'image-tools' | 'web-tools' | 'json-tools' | 'text-tools' | 'encode-tools' | 'formatters-tools' | 'design-tools' | 'audio-tools' | 'video-tools' | 'code-tools' | 'generate-tools'>;

export const TOOL_GROUPS: { label: string; ids: ToolPageId[] }[] = [
  // Within each group, the most searched-for tool comes first
  { label: 'Compare', ids: ['diff-checker', 'json-diff'] },
  { label: 'JSON', ids: ['json-formatter', 'json-validator', 'i18n-json-checker', 'json-to-csv', 'csv-to-json', 'json-to-yaml', 'toml-converter', 'json-viewer', 'json-to-typescript', 'yaml-validator', 'jsonpath-tester'] },
  { label: 'Encode', ids: ['base64', 'unix-timestamp', 'jwt-decoder', 'url-encoder', 'hash-generator', 'bcrypt-generator', 'number-base-converter', 'html-entities'] },
  { label: 'Text', ids: ['word-counter', 'case-converter', 'title-case', 'lorem-ipsum', 'line-cleaner', 'slug-generator', 'list-to-sql', 'email-extractor'] },
  { label: 'Generate', ids: ['qr-code', 'password-generator', 'uuid-generator', 'mock-json'] },
  { label: 'Design', ids: ['color-converter', 'css-gradient', 'color-palette', 'contrast-checker', 'aspect-ratio', 'px-to-rem'] },
  { label: 'Image', ids: ['image-compressor', 'image-to-size', 'mask-aadhaar', 'passport-photo', 'id-card-front-back', 'exam-photo-resizer', 'signature-resizer', 'compress-image-to-20kb', 'compress-image-to-50kb', 'image-resizer', 'exif-remover', 'favicon-generator', 'svg-optimizer'] },
  { label: 'Video', ids: ['video-to-gif', 'video-to-audio', 'video-to-sticker', 'video-to-frames', 'trim-video', 'compress-video'] },
  { label: 'Audio', ids: ['trim-audio', 'fade-audio', 'normalise-audio', 'audio-speed', 'audio-to-wav', 'audio-waveform'] },
  { label: 'PDF', ids: ['merge-pdf', 'split-pdf', 'organize-pdf', 'delete-pdf-pages', 'add-page-numbers', 'header-footer-pdf', 'watermark-pdf', 'redact-pdf', 'crop-pdf', 'resize-pdf', 'compress-pdf', 'grayscale-pdf', 'pdf-metadata', 'pdf-to-text', 'rotate-pdf', 'image-to-pdf', 'pdf-to-image', 'pdf-page-counter', 'sign-pdf', 'flatten-pdf', 'n-up-pdf', 'extract-images-pdf', 'fill-pdf-form', 'extract-pages', 'image-watermark', 'annotate-pdf', 'ocr-pdf', 'compare-pdf', 'remove-blank-pages', 'autocrop-pdf', 'pdf-to-markdown', 'add-form-field', 'split-pdf-bookmarks', 'resize-pdf-to-size', 'compress-pdf-to-100kb', 'compress-pdf-to-200kb', 'rotate-pages'] },
  { label: 'Web', ids: ['meta-tag-generator', 'robots-txt', 'llms-txt', 'sitemap-xml', 'serp-preview', 'json-ld', 'utm-builder', 'ab-test', 'csp-builder', 'spf-dmarc', 'http-status', 'subnet-calculator', 'user-agent-parser'] },
  { label: 'Business', ids: ['gst-invoice-generator', 'startup-metrics'] },
  { label: 'Code', ids: ['code-beautifier', 'regex-tester', 'markdown-preview', 'latex-editor', 'cron-generator', 'chmod-calculator'] },
  { label: 'Formatters', ids: ['sql-formatter', 'python-formatter', 'javascript-beautifier', 'java-beautifier', 'html-beautifier', 'css-beautifier', 'xml-formatter'] },
  { label: 'Guides', ids: ['guide-compare-json', 'guide-json-to-csv', 'guide-compare-files', 'guide-json-errors', 'guide-pdf-tools', 'guide-safe-paste', 'guide-redact-pdf', 'guide-json-errors-list', 'guide-upload-limits', 'guide-diffchecker', 'guide-it-tools', 'guide-vs-diffchecker', 'guide-ilovepdf', 'guide-sejda', 'guide-pdf24', 'pricing', 'refund', 'changelog'] },
];

/** The category a page belongs to, if any. */
export function groupOf(id: PageId): string | undefined {
  return TOOL_GROUPS.find((g) => g.ids.includes(id as ToolPageId))?.label;
}

/** Groups of tools (everything but the guides). */
export const TOOL_ONLY_GROUPS = TOOL_GROUPS.filter((g) => g.label !== 'Guides');
