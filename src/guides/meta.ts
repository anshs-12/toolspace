/** Titles and dates of guides and other text pages, kept free of React so the build config can read them. */

export type GuideId = 'guide-compare-json' | 'guide-json-to-csv' | 'guide-compare-files' | 'guide-json-errors' | 'guide-pdf-tools' | 'guide-safe-paste' | 'guide-redact-pdf' | 'guide-json-errors-list' | 'guide-upload-limits' | 'guide-diffchecker' | 'guide-it-tools' | 'guide-vs-diffchecker' | 'guide-ilovepdf' | 'guide-sejda' | 'guide-pdf24' | 'changelog' | 'about' | 'contact' | 'mcp' | 'privacy' | 'terms' | 'pricing' | 'refund';

export { CONTACT_EMAIL } from '../site';
import { SITE_IDENTITY } from '../site';

export const GUIDE_META: Record<GuideId, { h1: string; lede: string; published: string; kind: 'guide' | 'about' | 'contact'; faq?: { q: string; a: string }[] }> = {
  'guide-compare-json': {
    h1: 'Compare two JSON files, ignoring key order',
    lede: 'Two JSON files that hold the same data can still diff as hundreds of changes, because key order and spacing differ. Sort the keys, keep the array order, then compare: the three steps, the code for each language, and what the result means.',
    published: '2026-10-17',
    kind: 'guide',
  },
  'guide-json-to-csv': {
    h1: 'Turning a JSON export into a CSV that Excel opens cleanly',
    lede: 'How to turn JSON, especially nested JSON from an API, into a CSV that opens cleanly in Excel or Google Sheets.',
    published: '2026-10-17',
    kind: 'guide',
  },
  'guide-compare-files': {
    h1: 'How to compare two files or code online',
    lede: 'See exactly what changed between two versions of a file or piece of code, and how to read the result, including a unified diff.',
    published: '2026-11-24',
    kind: 'guide',
  },
  'guide-json-errors': {
    h1: 'How to fix invalid JSON: common errors and fixes',
    lede: 'JSON gives no second chances: one stray comma or single quote breaks the whole file. The errors everyone hits, why they happen and how to fix each one.',
    published: '2026-11-27',
    kind: 'guide',
  },
  'guide-pdf-tools': {
    h1: 'Every PDF tool on toolspace, grouped by the job you have',
    lede: 'Every PDF job this site does, run inside the browser tab: no upload, no account, nothing kept. Here is the whole list, sorted by what you are trying to do.',
    published: '2026-12-13',
    kind: 'guide',
  },
  'guide-safe-paste': {
    h1: 'Is it safe to paste JSON, tokens or code into an online formatter?',
    lede: 'It depends on where the work happens. How to tell in a minute whether a tool sends your data away, and what to do if you already pasted a secret.',
    published: '2026-12-25',
    kind: 'guide',
  },
  'guide-redact-pdf': {
    h1: 'How to redact a PDF so the text cannot be recovered',
    lede: 'A black box drawn over a name hides it from your eyes and leaves it in the file. What real redaction does, how to check it, and the places a name hides besides the page.',
    published: '2026-12-25',
    kind: 'guide',
  },
  'guide-json-errors-list': {
    h1: 'JSON.parse error messages, and what each one means',
    lede: 'The exact words Chrome, Node and Safari use for broken JSON, what is really wrong each time, and the fix. Starting with the most common: Unexpected token <.',
    published: '2026-12-25',
    kind: 'guide',
  },
  'guide-upload-limits': {
    h1: 'How to get a PDF or photo under 100 KB, 200 KB or 500 KB',
    lede: 'Application forms reject files that are too big, often without saying what to do about it. How to get under the limit and stay readable, without sending your documents to another website first.',
    published: '2026-12-25',
    kind: 'guide',
  },
  'guide-diffchecker': {
    h1: 'A Diffchecker alternative that keeps your text in the browser',
    lede: 'If you are looking for a Diffchecker alternative because you would rather not paste code, logs or config into someone else’s server, this is the comparison: what the free plan limits, what runs in your tab here, and the jobs where Diffchecker is still the better tool.',
    published: '2026-12-25',
    kind: 'guide',
  },
  'guide-it-tools': {
    h1: 'An IT-Tools alternative that also handles PDF, audio and video',
    lede: 'IT-Tools is a good open source toolbox and this page says so. The difference is files: its own tool list has one PDF tool and a camera recorder, and nothing for audio or video. What each one covers, checked against IT-Tools’ list on 28 December 2026.',
    published: '2026-12-28',
    kind: 'guide',
  },
  'guide-vs-diffchecker': {
    h1: 'toolspace vs Diffchecker',
    lede: 'Two diff checkers built on different bets: one keeps your text in the tab and gives every option free, the other compares Word, Excel and folders and sells a desktop app. Which to pick, on one page.',
    published: '2026-12-28',
    kind: 'guide',
  },
  'guide-ilovepdf': {
    h1: 'An iLovePDF alternative that never uploads your PDF',
    lede: 'iLovePDF and Smallpdf are good at PDF jobs, and both do them on their servers under free-plan limits. This is the comparison: what those limits are, what the 35 PDF tools here do in your tab instead, and the jobs where the big two are still the better tool.',
    published: '2026-12-29',
    kind: 'guide',
    faq: [
      {
        q: 'Is toolspace really free, with no daily limit?',
        a: 'Yes. There is no account and no daily or per-task counter on the PDF tools; an optional Pro pass for batch features is planned, and nothing free today moves behind it. The practical limit is your browser memory, so a very large file can still be too much for a small device.',
      },
      {
        q: 'Do my PDFs get uploaded?',
        a: 'No. The PDF tools open, change and save the file inside your browser tab. You can check it: load a tool, switch your connection off, and the job still works.',
      },
      {
        q: 'Can toolspace convert a PDF to Word, or Word to PDF?',
        a: 'No. It extracts text, Markdown and images from a PDF, and builds a PDF from images, but it does not convert between PDF and Word, Excel or PowerPoint. For that, iLovePDF or Smallpdf is the better tool.',
      },
      {
        q: 'Are iLovePDF and Smallpdf safe to use?',
        a: 'By their own published policies, yes for ordinary documents: uploads are encrypted, iLovePDF says files are deleted within two hours and Smallpdf says free-tool files are deleted after one hour. The difference here is not safety effort, it is that the file never leaves your device at all.',
      },
    ],
  },
  'guide-sejda': {
    h1: 'A Sejda alternative that never uploads your PDF',
    lede: 'Sejda is a capable PDF editor whose free plan meters tasks by the hour and does the work on its servers. This is the comparison: what the free limits are, what runs in your tab here instead, and the jobs where Sejda is still the better tool.',
    published: '2026-12-29',
    kind: 'guide',
    faq: [
      {
        q: 'Is there really no hourly or daily limit here?',
        a: 'Yes. There is no account and no task counter on the PDF tools; an optional Pro pass for batch features is planned, and nothing free today moves behind it. The practical limit is your browser memory.',
      },
      {
        q: 'Do my PDFs get uploaded?',
        a: 'No. The PDF tools open, change and save the file inside your browser tab. Load a tool, switch your connection off, and the job still works.',
      },
      {
        q: 'Can toolspace edit the text inside a PDF?',
        a: 'No. It adds text, signatures and page numbers, and removes text by redaction, but it does not retype the words already on a page. For that, Sejda or a desktop editor is the better tool.',
      },
    ],
  },
  'guide-pdf24': {
    h1: 'A PDF24 alternative that runs in your browser',
    lede: 'PDF24 gives its tools away free and pays for them with advertising, and most of its online tools upload your file to its servers in Germany. This is the comparison: what is genuinely free there, what uploads, and where its desktop app still wins.',
    published: '2026-12-29',
    kind: 'guide',
    faq: [
      {
        q: 'Is PDF24 really free?',
        a: 'By its own pages, yes: the online tools and the Windows desktop app are free with no sign-up, funded by advertising online. Technical caps still apply online, such as 1,000 MB per file. Details read on PDF24 pages on 29 December 2026.',
      },
      {
        q: 'Does PDF24 upload my files?',
        a: 'Mostly, yes. In the December 2026 test PDF24 published of its tool pages, 85 uploaded as soon as a file was added and 14 worked in the browser only. Its desktop app works offline and does not upload.',
      },
      {
        q: 'Why use toolspace instead?',
        a: 'No upload on any tool, no advertising, and it works on any operating system in the browser. For OCR in many languages, Office conversions or a Windows desktop suite with a PDF printer, PDF24 is the better tool.',
      },
    ],
  },
  'changelog': {
    h1: 'Changelog',
    lede: 'What changed on toolspace, newest first: the tools added, the controls that changed how a page behaves, and the fixes a visitor would notice. Only those; refactors and test changes stay in the repository.',
    published: '2026-12-15',
    kind: 'guide',
  },
  'about': {
    h1: 'About toolspace',
    lede: SITE_IDENTITY,
    published: '2026-10-17',
    kind: 'about',
  },
  mcp: {
    h1: 'toolspace MCP server: 34 dev tools for your AI client',
    lede: 'One URL gives Claude Code, Cursor, VS Code or any MCP client 34 free developer tools: JSON, diff, encoding, text, regex, cron and more. Streamable HTTP, no key, no account, no session.',
    published: '2026-12-10',
    kind: 'about',
  },
  privacy: {
    h1: 'Privacy policy',
    lede: 'What toolspace collects, what it never sees, and where the little it counts goes.',
    published: '2026-12-16',
    kind: 'about',
  },
  terms: {
    h1: 'Terms of use',
    lede: 'The plain terms for using toolspace: free, open source, and provided as it is.',
    published: '2026-12-16',
    kind: 'about',
  },
  pricing: {
    h1: 'Pricing',
    lede: 'Every tool is free, with no account. An optional Pro pass for batch and power features is coming, and nothing free today moves behind it.',
    published: '2026-12-29',
    kind: 'about',
    faq: [
      { q: 'Is toolspace free?', a: 'Yes. Every tool on the site is free to use with no account, no ads and no daily counter. The practical limit is your browser memory.' },
      { q: 'What will Pro add?', a: 'Capacity and convenience: batch processing, saved presets and pipelines, and higher limits with an API key on the MCP endpoint. It will not lock away anything that is free today.' },
      { q: 'When can I buy Pro?', a: 'Not yet. There is no checkout on this page because Pro is still being built. Planned launch prices are listed so there are no surprises; the final prices will be shown here before anyone is charged.' },
    ],
  },
  refund: {
    h1: 'Refund and cancellation policy',
    lede: 'How refunds and cancellations will work for the planned Pro pass, in plain words.',
    published: '2026-12-29',
    kind: 'about',
  },
  contact: {
    h1: 'Contact',
    lede: 'Questions, feedback, a bug or an idea for a tool: email or open an issue.',
    published: '2026-10-17',
    kind: 'contact',
  },
};
