/** Page text for the newer tools, one file per tool (merged into TOOL_CONTENT in ../content.ts). */
import type { ToolContent } from '../content';
import latex_editor from './latex-editor';
import uuid_generator from './uuid-generator';
import hash_generator from './hash-generator';
import cron_generator from './cron-generator';
import sitemap_xml from './sitemap-xml';
import serp_preview from './serp-preview';
import json_ld from './json-ld';
import csp_builder from './csp-builder';
import spf_dmarc from './spf-dmarc';
import ab_test from './ab-test';
import exif_remover from './exif-remover';
import startup_metrics from './startup-metrics';
import utm_builder from './utm-builder';
import slug_generator from './slug-generator';
import number_base_converter from './number-base-converter';
import html_entities from './html-entities';
import color_palette from './color-palette';
import contrast_checker from './contrast-checker';
import aspect_ratio from './aspect-ratio';
import image_compressor from './image-compressor';
import image_to_size from './image-to-size';
import image_resizer from './image-resizer';
import favicon_generator from './favicon-generator';
import svg_optimizer from './svg-optimizer';
import json_to_typescript from './json-to-typescript';
import yaml_validator from './yaml-validator';
import i18n_json_checker from './i18n-json-checker';
import line_cleaner from './line-cleaner';
import list_to_sql from './list-to-sql';
import mock_json from './mock-json';
import meta_tag_generator from './meta-tag-generator';
import robots_txt from './robots-txt';
import llms_txt from './llms-txt';
import http_status from './http-status';
import subnet_calculator from './subnet-calculator';
import chmod_calculator from './chmod-calculator';
import java_beautifier from './java-beautifier';
import javascript_beautifier from './javascript-beautifier';
import css_beautifier from './css-beautifier';
import html_beautifier from './html-beautifier';
import python_formatter from './python-formatter';
import sql_formatter from './sql-formatter';
import xml_formatter from './xml-formatter';
import px_to_rem from './px-to-rem';
import email_extractor from './email-extractor';
import user_agent_parser from './user-agent-parser';
import jsonpath_tester from './jsonpath-tester';
import image_to_pdf from './image-to-pdf';
import pdf_page_counter from './pdf-page-counter';
import merge_pdf from './merge-pdf';
import split_pdf from './split-pdf';
import organize_pdf from './organize-pdf';
import rotate_pdf from './rotate-pdf';
import delete_pdf_pages from './delete-pdf-pages';
import pdf_to_image from './pdf-to-image';
import add_page_numbers from './add-page-numbers';
import watermark_pdf from './watermark-pdf';
import crop_pdf from './crop-pdf';
import redact_pdf from './redact-pdf';
import resize_pdf from './resize-pdf';
import pdf_metadata from './pdf-metadata';
import pdf_to_text from './pdf-to-text';
import compress_pdf from './compress-pdf';
import grayscale_pdf from './grayscale-pdf';
import sign_pdf from './sign-pdf';
import header_footer_pdf from './header-footer-pdf';
import flatten_pdf from './flatten-pdf';
import n_up_pdf from './n-up-pdf';
import extract_images_pdf from './extract-images-pdf';
import fill_pdf_form from './fill-pdf-form';
import extract_pages from './extract-pages';
import image_watermark from './image-watermark';
import annotate_pdf from './annotate-pdf';
import ocr_pdf from './ocr-pdf';
import compare_pdf from './compare-pdf';
import remove_blank_pages from './remove-blank-pages';
import autocrop_pdf from './autocrop-pdf';
import pdf_to_markdown from './pdf-to-markdown';
import add_form_field from './add-form-field';
import split_pdf_bookmarks from './split-pdf-bookmarks';
import resize_pdf_to_size from './resize-pdf-to-size';
import rotate_pages from './rotate-pages';
import trim_audio from './trim-audio';
import audio_waveform from './audio-waveform';
import fade_audio from './fade-audio';
import normalise_audio from './normalise-audio';
import audio_speed from './audio-speed';
import audio_to_wav from './audio-to-wav';
import video_to_sticker from './video-to-sticker';
import video_to_frames from './video-to-frames';
import trim_video from './trim-video';
import compress_video from './compress-video';
import video_to_gif from './video-to-gif';

import compress_pdf_to_100kb from './compress-pdf-to-100kb';
import compress_pdf_to_200kb from './compress-pdf-to-200kb';
import compress_image_to_20kb from './compress-image-to-20kb';
import compress_image_to_50kb from './compress-image-to-50kb';
import exam_photo_resizer from './exam-photo-resizer';
import signature_resizer from './signature-resizer';
import toml_converter from './toml-converter';
import bcrypt_generator from './bcrypt-generator';
import gst_invoice_generator from './gst-invoice-generator';
import video_to_audio from './video-to-audio';
import mask_aadhaar from './mask-aadhaar';
import passport_photo from './passport-photo';
import id_card_front_back from './id-card-front-back';

export const NEW_TOOL_CONTENT = {
  'uuid-generator': uuid_generator,
  'hash-generator': hash_generator,
  'cron-generator': cron_generator,
  'sitemap-xml': sitemap_xml,
  'serp-preview': serp_preview,
  'json-ld': json_ld,
  'csp-builder': csp_builder,
  'spf-dmarc': spf_dmarc,
  'ab-test': ab_test,
  'exif-remover': exif_remover,
  'startup-metrics': startup_metrics,
  'utm-builder': utm_builder,
  'slug-generator': slug_generator,
  'number-base-converter': number_base_converter,
  'html-entities': html_entities,
  'color-palette': color_palette,
  'contrast-checker': contrast_checker,
  'aspect-ratio': aspect_ratio,
  'image-compressor': image_compressor,
  'image-to-size': image_to_size,
  'image-resizer': image_resizer,
  'favicon-generator': favicon_generator,
  'svg-optimizer': svg_optimizer,
  'json-to-typescript': json_to_typescript,
  'yaml-validator': yaml_validator,
  'i18n-json-checker': i18n_json_checker,
  'line-cleaner': line_cleaner,
  'list-to-sql': list_to_sql,
  'mock-json': mock_json,
  'meta-tag-generator': meta_tag_generator,
  'robots-txt': robots_txt,
  'llms-txt': llms_txt,
  'http-status': http_status,
  'subnet-calculator': subnet_calculator,
  'chmod-calculator': chmod_calculator,
  'java-beautifier': java_beautifier,
  'javascript-beautifier': javascript_beautifier,
  'css-beautifier': css_beautifier,
  'html-beautifier': html_beautifier,
  'python-formatter': python_formatter,
  'sql-formatter': sql_formatter,
  'xml-formatter': xml_formatter,
  'px-to-rem': px_to_rem,
  'email-extractor': email_extractor,
  'user-agent-parser': user_agent_parser,
  'jsonpath-tester': jsonpath_tester,
  'image-to-pdf': image_to_pdf,
  'pdf-page-counter': pdf_page_counter,
  'merge-pdf': merge_pdf,
  'split-pdf': split_pdf,
  'organize-pdf': organize_pdf,
  'rotate-pdf': rotate_pdf,
  'delete-pdf-pages': delete_pdf_pages,
  'pdf-to-image': pdf_to_image,
  'add-page-numbers': add_page_numbers,
  'watermark-pdf': watermark_pdf,
  'crop-pdf': crop_pdf,
  'redact-pdf': redact_pdf,
  'resize-pdf': resize_pdf,
  'pdf-metadata': pdf_metadata,
  'pdf-to-text': pdf_to_text,
  'compress-pdf': compress_pdf,
  'grayscale-pdf': grayscale_pdf,
  'sign-pdf': sign_pdf,
  'header-footer-pdf': header_footer_pdf,
  'flatten-pdf': flatten_pdf,
  'n-up-pdf': n_up_pdf,
  'extract-images-pdf': extract_images_pdf,
  'fill-pdf-form': fill_pdf_form,
  'extract-pages': extract_pages,
  'image-watermark': image_watermark,
  'annotate-pdf': annotate_pdf,
  'ocr-pdf': ocr_pdf,
  'compare-pdf': compare_pdf,
  'remove-blank-pages': remove_blank_pages,
  'autocrop-pdf': autocrop_pdf,
  'pdf-to-markdown': pdf_to_markdown,
  'add-form-field': add_form_field,
  'split-pdf-bookmarks': split_pdf_bookmarks,
  'resize-pdf-to-size': resize_pdf_to_size,
  'rotate-pages': rotate_pages,
  'trim-audio': trim_audio,
  'audio-waveform': audio_waveform,
  'fade-audio': fade_audio,
  'normalise-audio': normalise_audio,
  'audio-speed': audio_speed,
  'audio-to-wav': audio_to_wav,
  'video-to-sticker': video_to_sticker,
  'video-to-frames': video_to_frames,
  'trim-video': trim_video,
  'compress-video': compress_video,
  'video-to-gif': video_to_gif,
  'latex-editor': latex_editor,
  'compress-pdf-to-100kb': compress_pdf_to_100kb,
  'compress-pdf-to-200kb': compress_pdf_to_200kb,
  'compress-image-to-20kb': compress_image_to_20kb,
  'compress-image-to-50kb': compress_image_to_50kb,
  'exam-photo-resizer': exam_photo_resizer,
  'signature-resizer': signature_resizer,
  'toml-converter': toml_converter,
  'bcrypt-generator': bcrypt_generator,
  'gst-invoice-generator': gst_invoice_generator,
  'video-to-audio': video_to_audio,
  'mask-aadhaar': mask_aadhaar,
  'passport-photo': passport_photo,
  'id-card-front-back': id_card_front_back,
} satisfies Record<string, ToolContent>;
