import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'i18n JSON checker',
  lede: 'Drop in your JSON locale files, one per language, and see what has drifted: missing keys, extra keys, empty or untranslated strings, placeholder mismatches and duplicate keys. Fix the gaps and download the synced files. Runs in your browser; files are never uploaded or saved.',
  steps: [
    { title: 'Add your locale files', body: 'Drop in the JSON files, one per language (en.json, de.json, ...), or pick them from your disk. They are read in this tab only.' },
    { title: 'Read the report', body: 'Each language is compared against the base: which keys are missing, which are extra, which values are empty, identical to the base, or use different {{placeholders}}. Values that are identical on purpose (brand names, "OK") can be ignored per key.' },
    { title: 'Fix and download', body: 'Preview what changes, then download each fixed file. Missing keys are filled with empty strings (or the base text, still marked untranslated), keys are sorted like the base, and extra keys are removed only where you ticked them.' },
  ],
  faq: [
    { q: 'What does the checker look for?', a: 'Missing keys versus the base file, extra keys, empty strings, values identical to the base (usually untranslated), placeholder mismatches like {{name}} versus {{username}}, HTML tag mismatches like <b> in the base but <i> in a translation, ICU plural and select blocks with no \"other\" branch or with translated keywords like \"eins\" instead of \"one\", translations more than 30% longer than the base string (they can overflow buttons), value type mismatches, and duplicate keys inside one file. Identical-to-base values that are intentional, like brand names or "OK", can be ignored per key with the ignore button next to the flag; ignored keys move to their own list and stay visible. A "Preview messages" toggle renders each flagged message with sample values, including ICU plural and select branches, so you can see what a flagged string would look like when it ships.' },
    { q: 'Does it translate anything?', a: 'No. Filling a missing key inserts an empty string, or a copy of the base text if you choose that. Base-filled values still count as untranslated in the re-check, so nothing looks translated that isn’t.' },
    { q: 'Are my files uploaded anywhere?', a: 'No. The files are read in your browser tab and never sent to a server or saved. Closing the tab discards them.' },
    { q: 'Will it delete keys on its own?', a: 'No. Extra keys are listed for review and removed only where you tick them. Duplicate keys are reported with their line numbers but never merged automatically.' },
    { q: 'Which placeholder styles are compared?', a: 'i18next-style {{name}} (including formats like {{count, number}}) ICU-style {name}, and the argument of ICU plural, select and selectordinal blocks, such as {count, plural, ...}. For those blocks the checker compares the argument name and type, not the branch labels (one, few, other), because languages use different plural categories. It does not validate the ICU syntax or check that each language has the categories it needs. printf-style %s placeholders are not compared yet.' },
    { q: 'Which file format is supported?', a: 'JSON locale files with a flat or nested key structure, as used by i18next, react-intl (compiled), vue-i18n and similar libraries. YAML, ARB, PO and XLIFF are not supported yet.' },
  ],
  example: {
    intro: 'An English base file and a German file that has drifted: one key was never translated, and one placeholder was renamed.',
    inputLabel: 'en.json, then de.json',
    input: "{\n  \"greeting\": \"Hello, {{name}}!\",\n  \"save\": \"Save\",\n  \"cancel\": \"Cancel\"\n}\n\n{\n  \"greeting\": \"Hallo, {{username}}!\",\n  \"save\": \"Speichern\"\n}",
    outputLabel: 'what the report finds',
    output: "greeting  placeholder  en has {{name}}, de has {{username}}\ncancel    missing      in en but not in de",
    note: 'The fixed de.json gets cancel as an empty string, or as the English text if you choose that. The placeholder is left for you: only a translator knows which name is right.',
  },
  mistakes: [
    { title: 'Shipping a placeholder mismatch', body: 'A translation with {{username}} where the base has {{name}} renders a broken string at runtime. The checker compares placeholders per key so these show up before release. HTML tags are compared the same way, so a <b> that became an <i> shows up too.' },
    { title: 'Deleting extra keys without reviewing them', body: 'An extra key can be a leftover, or a translation the base file lost. Review the list and tick only the keys you actually want removed.' },
    { title: 'Counting base-filled keys as done', body: 'Copying the base text into a missing key is a placeholder, not a translation. The re-check keeps counting those values as untranslated so they stay on the list.' },
  ],
  related: ['json-validator', 'json-diff', 'json-formatter', 'json-viewer', 'guide-json-errors'],
  sources: [
    { title: 'i18next documentation: interpolation', url: 'https://www.i18next.com/translation-function/interpolation', about: 'the {{name}} placeholder syntax the checker compares' },
    { title: 'Unicode MessageFormat (ICU) syntax', url: 'https://unicode-org.github.io/icu/userguide/format_parse/messages/', about: 'the {name} message-format placeholders the checker compares' },
  ],
};

export default content;
