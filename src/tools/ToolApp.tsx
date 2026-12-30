import { Component, lazy, Suspense, useEffect, type ComponentType, type ReactNode } from 'react';
import { toast } from 'sonner';
import type { PageId } from '@/site';
import { useTheme } from '@/lib/theme';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import SiteHeader from '@/components/SiteHeader';
import ToolShell, { ToolGuide } from '@/components/ToolShell';
import { Footer } from '@/components/Landing';
import type { ToolContent, ToolId } from './content';
import { useSavedStatus } from './saved';
import type PdfWorkspaceView from '@/components/pdf/PdfWorkspace';
import type { WorkspaceStart } from '@/components/pdf/PdfWorkspace';

/**
 * The PDF tool pages the workspace already covers: the page keeps its own title,
 * description and copy, and the workspace opens on that tool's action.
 */
export const WORKSPACE_PAGES: Partial<Record<ToolId, WorkspaceStart>> = {
  'merge-pdf': 'merge',
  'split-pdf': 'split',
  'organize-pdf': 'reorder',
  'delete-pdf-pages': 'delete',
  'add-page-numbers': 'numbers',
  'header-footer-pdf': 'heads',
  'watermark-pdf': 'watermark',
  'resize-pdf': 'resize',
  'grayscale-pdf': 'gray',
  'pdf-to-text': 'text',
  'rotate-pdf': 'rotate',
  'rotate-pages': 'rotate',
  'pdf-to-image': 'img',
  'flatten-pdf': 'flat',
  'n-up-pdf': 'nup',
  'compress-pdf': 'compress',
  'crop-pdf': 'crop',
  'extract-images-pdf': 'images',
  'image-to-pdf': 'addImages',
  'extract-pages': 'extract',
};

/** Rotate, delete and reorder are the workspace's own modes; the rest open a row. */
const WORKSPACE_MODES = new Set<WorkspaceStart>(['rotate', 'delete', 'reorder']);

/*
 * One import per tool, held as a function so the page's own tool can be asked for
 * before React has hydrated: its chunk then downloads alongside the app instead of
 * after it, which takes a round trip off the time until the tool is usable.
 */
const TOOL_LOADERS = {
  'json-formatter': () => import('./JsonFormatter'),
  'json-validator': () => import('./JsonValidator'),
  'i18n-json-checker': () => import('./I18nJsonCheckerTool'),
  'json-to-csv': () => import('./JsonToCsv'),
  'csv-to-json': () => import('./CsvToJson'),
  'json-to-yaml': () => import('./JsonToYaml'),
  'json-viewer': () => import('./JsonViewer'),
  base64: () => import('./Base64Tool'),
  'unix-timestamp': () => import('./TimestampTool'),
  'jwt-decoder': () => import('./JwtTool'),
  'regex-tester': () => import('./RegexTool'),
  'url-encoder': () => import('./UrlTool'),
  'case-converter': () => import('./CaseTool'),
  'title-case': () => import('./TitleCaseTool'),
  'word-counter': () => import('./WordCounterTool'),
  'password-generator': () => import('./PasswordTool'),
  'lorem-ipsum': () => import('./LoremTool'),
  'qr-code': () => import('./QrTool'),
  'color-converter': () => import('./ColorTool'),
  'css-gradient': () => import('./GradientTool'),
  'code-beautifier': () => import('./BeautifyTool'),
  'markdown-preview': () => import('./MarkdownTool'),
  'latex-editor': () => import('./LatexTool'),
  'uuid-generator': () => import('./UuidTool'),
  'hash-generator': () => import('./HashTool'),
  'cron-generator': () => import('./CronTool'),
  'sitemap-xml': () => import('./SitemapTool'),
  'serp-preview': () => import('./SerpPreviewTool'),
  'json-ld': () => import('./JsonLdTool'),
  'csp-builder': () => import('./CspTool'),
  'spf-dmarc': () => import('./MailAuthTool'),
  'ab-test': () => import('./AbTestTool'),
  'exif-remover': () => import('./ExifTool'),
  'startup-metrics': () => import('./StartupMetricsTool'),
  'utm-builder': () => import('./UtmTool'),
  'slug-generator': () => import('./SlugTool'),
  'number-base-converter': () => import('./NumberBaseTool'),
  'html-entities': () => import('./HtmlEntityTool'),
  'color-palette': () => import('./PaletteTool'),
  'contrast-checker': () => import('./ContrastTool'),
  'aspect-ratio': () => import('./AspectRatioTool'),
  'image-compressor': () => import('./ImageCompressTool'),
  'image-to-size': () => import('./ImageToSizeTool'),
  'image-resizer': () => import('./ImageResizeTool'),
  'favicon-generator': () => import('./FaviconTool'),
  'svg-optimizer': () => import('./SvgTool'),
  'json-to-typescript': () => import('./JsonToTsTool'),
  'yaml-validator': () => import('./YamlValidatorTool'),
  'line-cleaner': () => import('./LineCleanerTool'),
  'list-to-sql': () => import('./ListToSqlTool'),
  'mock-json': () => import('./MockDataTool'),
  'meta-tag-generator': () => import('./MetaTagTool'),
  'robots-txt': () => import('./RobotsTool'),
  'llms-txt': () => import('./LlmsTxtTool'),
  'http-status': () => import('./HttpStatusTool'),
  'subnet-calculator': () => import('./SubnetTool'),
  'chmod-calculator': () => import('./ChmodTool'),
  'java-beautifier': (() => import('./BeautifyTool').then((m) => ({ default: () => <m.default fixedLang="java" /> }))) as () => Promise<{ default: ComponentType }>,
  'javascript-beautifier': (() => import('./BeautifyTool').then((m) => ({ default: () => <m.default fixedLang="javascript" /> }))) as () => Promise<{ default: ComponentType }>,
  'css-beautifier': (() => import('./BeautifyTool').then((m) => ({ default: () => <m.default fixedLang="css" /> }))) as () => Promise<{ default: ComponentType }>,
  'html-beautifier': (() => import('./BeautifyTool').then((m) => ({ default: () => <m.default fixedLang="html" /> }))) as () => Promise<{ default: ComponentType }>,
  'python-formatter': (() => import('./BeautifyTool').then((m) => ({ default: () => <m.default fixedLang="python" /> }))) as () => Promise<{ default: ComponentType }>,
  'sql-formatter': (() => import('./BeautifyTool').then((m) => ({ default: () => <m.default fixedLang="sql" /> }))) as () => Promise<{ default: ComponentType }>,
  'xml-formatter': (() => import('./BeautifyTool').then((m) => ({ default: () => <m.default fixedLang="xml" /> }))) as () => Promise<{ default: ComponentType }>,
  'px-to-rem': () => import('./PxRemTool'),
  'email-extractor': () => import('./EmailExtractorTool'),
  'user-agent-parser': () => import('./UserAgentTool'),
  'jsonpath-tester': () => import('./JsonPathTool'),
  'image-to-pdf': () => import('./ImageToPdfTool'),
  'pdf-page-counter': () => import('./PdfPageCounterTool'),
  'merge-pdf': () => import('./MergePdfTool'),
  'split-pdf': () => import('./SplitPdfTool'),
  'organize-pdf': () => import('./OrganizePdfTool'),
  'rotate-pdf': () => import('./RotatePdfTool'),
  'delete-pdf-pages': () => import('./DeletePdfPagesTool'),
  'pdf-to-image': () => import('./PdfToImageTool'),
  'add-page-numbers': () => import('./AddPageNumbersTool'),
  'watermark-pdf': () => import('./WatermarkPdfTool'),
  'redact-pdf': () => import('./RedactPdfTool'),
  'crop-pdf': () => import('./CropPdfTool'),
  'resize-pdf': () => import('./ResizePdfTool'),
  'pdf-metadata': () => import('./PdfMetadataTool'),
  'pdf-to-text': () => import('./PdfToTextTool'),
  'compress-pdf': () => import('./CompressPdfTool'),
  'grayscale-pdf': () => import('./GrayscalePdfTool'),
  'sign-pdf': () => import('./SignPdfTool'),
  'header-footer-pdf': () => import('./HeaderFooterPdfTool'),
  'flatten-pdf': () => import('./FlattenPdfTool'),
  'n-up-pdf': () => import('./NupPdfTool'),
  'extract-images-pdf': () => import('./ExtractImagesPdfTool'),
  'fill-pdf-form': () => import('./FillFormPdfTool'),
  'extract-pages': () => import('./ExtractPagesPdfTool'),
  'image-watermark': () => import('./ImageMarkPdfTool'),
  'annotate-pdf': () => import('./AnnotatePdfTool'),
  'ocr-pdf': () => import('./OcrPdfTool'),
  'compare-pdf': () => import('./ComparePdfTool'),
  'remove-blank-pages': () => import('./RemoveBlankPdfTool'),
  'autocrop-pdf': () => import('./AutocropPdfTool'),
  'pdf-to-markdown': () => import('./PdfToMarkdownTool'),
  'add-form-field': () => import('./AddFieldPdfTool'),
  'split-pdf-bookmarks': () => import('./SplitBookmarksPdfTool'),
  'resize-pdf-to-size': () => import('./ResizeToSizePdfTool'),
  'rotate-pages': () => import('./RotatePagesPdfTool'),
  'trim-audio': () => import('./TrimAudioTool'),
  'audio-waveform': () => import('./AudioWaveformTool'),
  'fade-audio': () => import('./FadeAudioTool'),
  'video-to-sticker': () => import('./StickerTool'),
  'video-to-frames': () => import('./VideoFramesTool'),
  'trim-video': () => import('./TrimVideoTool'),
  'compress-video': () => import('./CompressVideoTool'),
  'video-to-gif': () => import('./GifTool'),
  'normalise-audio': () => import('./NormaliseAudioTool'),
  'audio-speed': () => import('./AudioSpeedTool'),
  'audio-to-wav': () => import('./AudioToWavTool'),
  'compress-pdf-to-100kb': (() => import('./ResizeToSizePdfTool').then((m) => ({ default: () => <m.default preset="100 KB" /> }))) as () => Promise<{ default: ComponentType }>,
  'compress-pdf-to-200kb': (() => import('./ResizeToSizePdfTool').then((m) => ({ default: () => <m.default preset="200 KB" /> }))) as () => Promise<{ default: ComponentType }>,
  'compress-image-to-20kb': (() => import('./ImageToSizeTool').then((m) => ({ default: () => <m.default preset="20 KB" /> }))) as () => Promise<{ default: ComponentType }>,
  'compress-image-to-50kb': (() => import('./ImageToSizeTool').then((m) => ({ default: () => <m.default preset="50 KB" /> }))) as () => Promise<{ default: ComponentType }>,
  'exam-photo-resizer': () => import('./ExamPhotoTool'),
  'toml-converter': () => import('./TomlTool'),
  'bcrypt-generator': () => import('./BcryptTool'),
  'gst-invoice-generator': () => import('./GstInvoiceTool'),
  'video-to-audio': () => import('./VideoToAudioTool'),
  'mask-aadhaar': () => import('./MaskIdTool'),
  'passport-photo': () => import('./PassportPhotoTool'),
  'id-card-front-back': () => import('./IdFrontBackTool'),
  'signature-resizer': (() => import('./ExamPhotoTool').then((m) => ({ default: () => <m.default preset="signature" /> }))) as () => Promise<{ default: ComponentType }>,
} satisfies Record<ToolId, () => Promise<{ default: ComponentType }>>;

const TOOLS = Object.fromEntries(
  Object.entries(TOOL_LOADERS).map(([id, load]) => [id, lazy(load as () => Promise<{ default: ComponentType }>)]),
) as Record<ToolId, React.LazyExoticComponent<ComponentType>>;

const pageToolId = typeof document === 'undefined' ? undefined : (document.getElementById('root')?.dataset.page ?? undefined);
// The workspace pages never show their old single tool, so its chunk is not fetched for them
const pageToolLoader = pageToolId && !(pageToolId in WORKSPACE_PAGES) ? (TOOL_LOADERS as Record<string, (() => Promise<unknown>) | undefined>)[pageToolId] : undefined;
if (pageToolLoader) void pageToolLoader();

/** Keeps a failing tool from blanking the page: shows what happened and a way back. */
class ToolErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="grid min-h-[320px] place-items-center p-6 text-center">
        <div className="max-w-[52ch]">
          <p className="text-[15px] font-semibold">This tool hit an error and stopped.</p>
          <p className="mt-1 text-[14px] text-muted-foreground">
            {(this.state.error.message || 'Unknown error').replace(/\.$/, '')}. Your input wasn’t sent anywhere. Reload the page to start again.
          </p>
          <button type="button" className="mt-4 rounded-md border px-3 py-1.5 text-[13.5px]" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      </div>
    );
  }
}

/** Says so when the input came from a shared link. */
function LinkNotice() {
  const { restored } = useSavedStatus();
  useEffect(() => {
    if (restored === 'link') toast('Loaded the input from a shared link');
  }, [restored]);
  return null;
}

/** Layout shared by the tool pages: sidebar, compact heading, the tool, then how-to and FAQ. */
export default function ToolApp({ page, content, PdfWorkspace }: {
  page: PageId;
  /** This page's own text: the other pages' text is not part of the script. */
  content: ToolContent;
  /** The PDF editor, handed in only on the pages that open it. */
  PdfWorkspace?: typeof PdfWorkspaceView;
}) {
  const { resolved, setChoice: setTheme } = useTheme();
  const id = page as ToolId;
  const Tool = TOOLS[id];
  const workspaceStart = WORKSPACE_PAGES[id];

  return (
    <TooltipProvider delayDuration={300}>
      <SiteHeader current={page} app resolvedTheme={resolved} onThemeChange={setTheme} />
      <ToolShell
        current={id}
        title={content.h1}
        description={content.lede}
        editing={content.editing}
        tool={
          workspaceStart && PdfWorkspace ? (
            <ToolErrorBoundary>
              <Suspense fallback={<div className="grid min-h-[480px] place-items-center text-sm text-muted-foreground">Loading…</div>}>
                {WORKSPACE_MODES.has(workspaceStart) ? <PdfWorkspace operation={workspaceStart as 'rotate' | 'delete' | 'reorder'} /> : <PdfWorkspace startWith={workspaceStart} />}
              </Suspense>
            </ToolErrorBoundary>
          ) : (
            <div className="workspace">
              <ToolErrorBoundary>
                <Suspense fallback={<div className="grid min-h-[480px] place-items-center text-sm text-muted-foreground">Loading…</div>}>
                  <Tool />
                </Suspense>
              </ToolErrorBoundary>
              <LinkNotice />
            </div>
          )
        }
      >
        <ToolGuide steps={content.steps} faq={content.faq} example={content.example} mistakes={content.mistakes} related={content.related} sources={content.sources} privacyProof={content.privacyProof} />
        <Footer current={page} />
      </ToolShell>
      <Toaster theme={resolved} position="bottom-center" />
    </TooltipProvider>
  );
}
