'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Eye,
  Edit3,
  Code,
  Sparkles,
  X,
  Upload,
  Globe,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import CloudinaryImageUploader from '@/components/admin/CloudinaryImageUploader';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  // Modes: 'visual' (Default Visual WYSIWYG), 'code' (HTML Code for devs), 'preview' (Live Site Preview)
  const [activeMode, setActiveMode] = useState<'visual' | 'code' | 'preview'>('visual');
  const editableRef = useRef<HTMLDivElement>(null);
  const codeTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Image Selection & Quick Actions
  const [selectedImgNode, setSelectedImgNode] = useState<HTMLImageElement | null>(null);

  // Modern Modal States
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [linkNewTab, setLinkNewTab] = useState(true);

  const [showImageModal, setShowImageModal] = useState(false);
  const [imageTab, setImageTab] = useState<'upload' | 'url'>('upload');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageCaption, setImageCaption] = useState('');

  // Sync internal contentEditable with external value on mount or mode change
  useEffect(() => {
    if (activeMode === 'visual' && editableRef.current) {
      if (editableRef.current.innerHTML !== value) {
        editableRef.current.innerHTML = value || '';
      }
    }
  }, [activeMode, value]);

  const savedRangeRef = useRef<Range | null>(null);
  const savedCodeSelectionRef = useRef<{ start: number; end: number } | null>(null);
  const CURSOR_MARKER_ID = 'editor-cursor-marker';

  const removeCursorMarker = () => {
    if (editableRef.current) {
      const existing = editableRef.current.querySelector(`#${CURSOR_MARKER_ID}`);
      if (existing) existing.remove();
    }
  };

  const markCursorLocation = () => {
    if (activeMode === 'visual' && typeof window !== 'undefined') {
      if (!editableRef.current) return;

      removeCursorMarker();

      const sel = window.getSelection();
      let range: Range | null = null;

      if (sel && sel.rangeCount > 0) {
        const candidate = sel.getRangeAt(0);
        if (editableRef.current.contains(candidate.commonAncestorContainer)) {
          range = candidate.cloneRange();
        }
      }

      if (!range && savedRangeRef.current && editableRef.current.contains(savedRangeRef.current.commonAncestorContainer)) {
        range = savedRangeRef.current.cloneRange();
      }

      const marker = document.createElement('span');
      marker.id = CURSOR_MARKER_ID;
      marker.style.display = 'inline-block';
      marker.style.width = '0px';
      marker.style.height = '0px';
      marker.style.overflow = 'hidden';

      if (range) {
        try {
          range.collapse(true);
          range.insertNode(marker);
        } catch (_err) {
          editableRef.current.appendChild(marker);
        }
      } else {
        editableRef.current.appendChild(marker);
      }
    } else if (activeMode === 'code' && codeTextareaRef.current) {
      savedCodeSelectionRef.current = {
        start: codeTextareaRef.current.selectionStart,
        end: codeTextareaRef.current.selectionEnd,
      };
    }
  };

  const saveSelection = () => {
    if (activeMode === 'visual' && typeof window !== 'undefined') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        if (editableRef.current && editableRef.current.contains(range.commonAncestorContainer)) {
          savedRangeRef.current = range.cloneRange();
        }
      }
    } else if (activeMode === 'code' && codeTextareaRef.current) {
      savedCodeSelectionRef.current = {
        start: codeTextareaRef.current.selectionStart,
        end: codeTextareaRef.current.selectionEnd,
      };
    }
  };

  // Continuous listener to preserve cursor position whenever user clicks or types
  useEffect(() => {
    const handleSelectionChange = () => {
      if (activeMode === 'visual' && typeof window !== 'undefined') {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          if (editableRef.current && editableRef.current.contains(range.commonAncestorContainer)) {
            savedRangeRef.current = range.cloneRange();
          }
        }
      }
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [activeMode]);

  const insertHtmlAtCursor = (insertedHtml: string) => {
    if (activeMode === 'visual') {
      if (!editableRef.current) return;

      const marker = editableRef.current.querySelector(`#${CURSOR_MARKER_ID}`);

      // Build DOM fragment from HTML string
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = insertedHtml;
      const frag = document.createDocumentFragment();
      let lastInsertedNode: Node | null = null;
      while (tempDiv.firstChild) {
        lastInsertedNode = frag.appendChild(tempDiv.firstChild);
      }

      if (marker && marker.parentNode) {
        marker.parentNode.insertBefore(frag, marker);
        marker.remove();
      } else if (savedRangeRef.current && editableRef.current.contains(savedRangeRef.current.commonAncestorContainer)) {
        const range = savedRangeRef.current.cloneRange();
        range.deleteContents();
        range.insertNode(frag);
      } else {
        editableRef.current.appendChild(frag);
      }

      // Focus back to editable area
      editableRef.current.focus();

      if (lastInsertedNode && typeof window !== 'undefined') {
        const sel = window.getSelection();
        if (sel) {
          const newRange = document.createRange();
          newRange.setStartAfter(lastInsertedNode);
          newRange.collapse(true);
          sel.removeAllRanges();
          sel.addRange(newRange);
          savedRangeRef.current = newRange.cloneRange();
        }
      }

      onChange(editableRef.current.innerHTML);
    } else if (activeMode === 'code') {
      const textarea = codeTextareaRef.current;
      if (!textarea) {
        onChange(value + `\n${insertedHtml}\n`);
        return;
      }

      const start = savedCodeSelectionRef.current?.start ?? textarea.selectionStart ?? value.length;
      const end = savedCodeSelectionRef.current?.end ?? textarea.selectionEnd ?? value.length;

      const newValue = value.substring(0, start) + insertedHtml + value.substring(end);
      onChange(newValue);

      setTimeout(() => {
        textarea.focus();
        const newPos = start + insertedHtml.length;
        textarea.setSelectionRange(newPos, newPos);
      }, 0);
    }
  };

  // Execute formatting commands visually (execCommand)
  const execFormat = (command: string, valueArg: string = '') => {
    if (activeMode === 'visual') {
      if (editableRef.current) {
        editableRef.current.focus();
      }
      document.execCommand(command, false, valueArg);
      if (editableRef.current) {
        onChange(editableRef.current.innerHTML);
      }
    } else {
      insertCodeFormat(command, valueArg);
    }
  };

  const insertCodeFormat = (command: string, arg: string) => {
    const textarea = codeTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.substring(start, end);

    let replacement = '';
    if (command === 'bold') replacement = `<strong>${selected || 'văn bản in đậm'}</strong>`;
    if (command === 'italic') replacement = `<em>${selected || 'văn bản in nghiêng'}</em>`;
    if (command === 'underline') replacement = `<u>${selected || 'văn bản gạch chân'}</u>`;
    if (command === 'formatBlock') {
      if (arg === 'h2') replacement = `\n<h2 class="font-serif text-2xl font-semibold my-4 text-luxury-dark">${selected || 'Tiêu Đề Mục H2'}</h2>\n`;
      if (arg === 'h3') replacement = `\n<h3 class="font-serif text-xl font-medium my-3 text-luxury-dark">${selected || 'Tiêu Đề Phụ H3'}</h3>\n`;
      if (arg === 'blockquote') replacement = `\n<blockquote class="border-l-4 border-luxury-wood pl-4 py-2 my-4 italic text-luxury-dark bg-cream-50 font-serif">${selected || 'Lời dẫn trích dẫn kiến trúc đặc sắc'}</blockquote>\n`;
    }

    if (replacement) {
      const newValue = value.substring(0, start) + replacement + value.substring(end);
      onChange(newValue);
    }
  };

  // Modern Link Submission Handler
  const handleConfirmLink = () => {
    if (!linkUrl.trim()) return;

    const finalUrl = linkUrl.startsWith('http://') || linkUrl.startsWith('https://') ? linkUrl : `https://${linkUrl}`;
    const targetAttr = linkNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
    const linkHtml = `<a href="${finalUrl}"${targetAttr} class="text-luxury-wood font-medium underline hover:text-luxury-dark transition-colors">${linkText.trim() || finalUrl}</a>`;

    insertHtmlAtCursor(linkHtml);

    // Reset & Close Modal
    setLinkUrl('');
    setLinkText('');
    removeCursorMarker();
    setShowLinkModal(false);
  };

  // Modern Image Insertion Handler via Cloudinary Upload
  const handleCloudinaryUploadSuccess = (urls: string[]) => {
    if (!urls || urls.length === 0) return;

    let insertedHtml = '';
    urls.forEach((url) => {
      insertedHtml += `<figure class="my-6"><img src="${url}" alt="Hình ảnh bài viết" class="w-full h-auto rounded border border-luxury-border shadow-md leading-none"/><figcaption class="text-center text-xs text-luxury-muted mt-2 italic font-light">${imageCaption || 'Hình ảnh không gian kiến trúc nội thất'}</figcaption></figure>\n`;
    });

    insertHtmlAtCursor(insertedHtml);

    setImageCaption('');
    removeCursorMarker();
    setShowImageModal(false);
  };

  // Modern Image Insertion Handler via Direct URL
  const handleConfirmUrlImage = () => {
    if (!imageUrlInput.trim()) return;

    const htmlImg = `<figure class="my-6"><img src="${imageUrlInput.trim()}" alt="${imageCaption || ''}" class="w-full h-auto rounded border border-luxury-border shadow-md"/><figcaption class="text-center text-xs text-luxury-muted mt-2 italic font-light">${imageCaption || ''}</figcaption></figure>`;

    insertHtmlAtCursor(htmlImg);

    setImageUrlInput('');
    setImageCaption('');
    removeCursorMarker();
    setShowImageModal(false);
  };

  const handleEditorClick = (e: React.SyntheticEvent<HTMLDivElement>) => {
    saveSelection();
    const target = e.target as HTMLElement;
    if (target.tagName === 'IMG') {
      setSelectedImgNode(target as HTMLImageElement);
    } else {
      setSelectedImgNode(null);
    }
  };

  const handleContentInput = (e: React.SyntheticEvent<HTMLDivElement>) => {
    saveSelection();
    const target = e.target as HTMLElement;
    if (target.tagName === 'IMG') {
      setSelectedImgNode(target as HTMLImageElement);
    } else {
      setSelectedImgNode(null);
    }
    if (editableRef.current) {
      onChange(editableRef.current.innerHTML);
    }
  };

  const handleDeleteSelectedImage = () => {
    if (!selectedImgNode) return;
    const figure = selectedImgNode.closest('figure') || selectedImgNode;
    figure.remove();
    setSelectedImgNode(null);
    if (editableRef.current) {
      onChange(editableRef.current.innerHTML);
    }
  };

  return (
    <div className="border border-luxury-border bg-white shadow-md rounded-none font-sans relative">
      {/* Quick Image Action Floating Bar */}
      {selectedImgNode && activeMode === 'visual' && (
        <div className="sticky top-2 z-30 mx-6 mb-2 bg-luxury-dark text-white p-2.5 px-4 rounded shadow-xl flex items-center justify-between gap-3 animate-fade-in border border-luxury-wood">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
            <span className="font-semibold text-cream-100">Đã chọn 1 hình ảnh trong bài viết</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDeleteSelectedImage}
              className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1 rounded flex items-center gap-1.5 font-medium transition-colors cursor-pointer shadow-sm"
              title="Xóa hình ảnh này khỏi bài viết"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa Ảnh Này</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedImgNode(null)}
              className="text-gray-400 hover:text-white p-1"
              title="Đóng thanh công cụ"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Editor Top Bar */}
      {/* Editor Top Bar */}
      <div className="bg-cream-100 border-b border-luxury-border p-3 flex flex-wrap items-center justify-between gap-3">
        {/* Visual Formatting Toolbar */}
        <div className="flex items-center gap-1 flex-wrap text-luxury-dark">
          <button
            type="button"
            onClick={() => execFormat('bold')}
            className="p-2 hover:bg-cream-200 border border-transparent hover:border-luxury-border rounded transition-colors text-xs font-bold"
            title="In Đậm (Ctrl+B)"
          >
            <Bold className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => execFormat('italic')}
            className="p-2 hover:bg-cream-200 border border-transparent hover:border-luxury-border rounded transition-colors text-xs italic"
            title="In Nghiêng (Ctrl+I)"
          >
            <Italic className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => execFormat('underline')}
            className="p-2 hover:bg-cream-200 border border-transparent hover:border-luxury-border rounded transition-colors text-xs"
            title="Gạch Chân (Ctrl+U)"
          >
            <UnderlineIcon className="w-4 h-4" />
          </button>

          <div className="h-5 w-px bg-luxury-border mx-1" />

          {/* Heading H2 / H3 */}
          <button
            type="button"
            onClick={() => execFormat('formatBlock', 'h2')}
            className="p-2 hover:bg-cream-200 border border-transparent hover:border-luxury-border rounded transition-colors text-xs font-semibold flex items-center gap-1"
            title="Tiêu Đề Lớn H2"
          >
            <Heading2 className="w-4 h-4 text-luxury-wood" />
            <span className="text-[11px] font-bold">H2</span>
          </button>

          <button
            type="button"
            onClick={() => execFormat('formatBlock', 'h3')}
            className="p-2 hover:bg-cream-200 border border-transparent hover:border-luxury-border rounded transition-colors text-xs font-semibold flex items-center gap-1"
            title="Tiêu Đề Phụ H3"
          >
            <Heading3 className="w-4 h-4 text-luxury-wood" />
            <span className="text-[11px] font-bold">H3</span>
          </button>

          <div className="h-5 w-px bg-luxury-border mx-1" />

          {/* Bullet List & Order List */}
          <button
            type="button"
            onClick={() => execFormat('insertUnorderedList')}
            className="p-2 hover:bg-cream-200 border border-transparent hover:border-luxury-border rounded transition-colors text-xs"
            title="Danh Sách Dấu Dòng"
          >
            <List className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => execFormat('insertOrderedList')}
            className="p-2 hover:bg-cream-200 border border-transparent hover:border-luxury-border rounded transition-colors text-xs"
            title="Danh Sách Số Thứ Tự"
          >
            <ListOrdered className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => execFormat('formatBlock', 'blockquote')}
            className="p-2 hover:bg-cream-200 border border-transparent hover:border-luxury-border rounded transition-colors text-xs"
            title="Trích Dẫn Nổi Bật (Blockquote)"
          >
            <Quote className="w-4 h-4 text-luxury-wood" />
          </button>

          <div className="h-5 w-px bg-luxury-border mx-1" />

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              markCursorLocation();
            }}
            onClick={() => {
              markCursorLocation();
              setShowLinkModal(true);
            }}
            className="p-2 hover:bg-cream-200 border border-transparent hover:border-luxury-border rounded transition-colors text-xs text-luxury-wood flex items-center gap-1 font-medium"
            title="Chèn Đường Dẫn Link"
          >
            <LinkIcon className="w-4 h-4" />
            <span className="text-[11px]">Chèn Link</span>
          </button>

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              markCursorLocation();
            }}
            onClick={() => {
              markCursorLocation();
              setShowImageModal(true);
            }}
            className="p-2 hover:bg-cream-200 border border-transparent hover:border-luxury-border rounded transition-colors text-xs text-luxury-wood flex items-center gap-1 font-medium"
            title="Chèn Hình Ảnh Vào Bài Viết"
          >
            <ImageIcon className="w-4 h-4" />
            <span className="text-[11px]">Chèn Ảnh</span>
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex items-center bg-white border border-luxury-border p-1 rounded-none shadow-xs text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveMode('visual')}
            className={`px-3 py-1.5 flex items-center gap-1.5 transition-colors ${
              activeMode === 'visual'
                ? 'bg-luxury-dark text-white font-bold shadow-xs'
                : 'text-luxury-muted hover:text-luxury-dark'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5 text-luxury-wood" />
            <span>Soạn Thảo Trực Quan (WYSIWYG)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('preview')}
            className={`px-3 py-1.5 flex items-center gap-1.5 transition-colors ${
              activeMode === 'preview'
                ? 'bg-luxury-dark text-white font-bold shadow-xs'
                : 'text-luxury-muted hover:text-luxury-dark'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-luxury-wood" />
            <span>Xem Trước Trang Web</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('code')}
            className={`px-3 py-1.5 flex items-center gap-1.5 transition-colors ${
              activeMode === 'code'
                ? 'bg-luxury-dark text-white font-bold shadow-xs'
                : 'text-luxury-muted hover:text-luxury-dark'
            }`}
          >
            <Code className="w-3.5 h-3.5 text-gray-400" />
            <span>Mã HTML (Cho Dev)</span>
          </button>
        </div>
      </div>

      {/* Editor Content Box */}
      <div className="min-h-[360px] p-6 bg-white relative">
        {activeMode === 'visual' && (
          <div
            ref={editableRef}
            contentEditable
            onClick={handleContentInput}
            onInput={handleContentInput}
            onBlur={handleContentInput}
            onMouseUp={saveSelection}
            onKeyUp={handleContentInput}
            onFocus={saveSelection}
            className="w-full min-h-[340px] outline-none text-sm text-luxury-dark leading-relaxed font-sans prose max-w-none focus:ring-0 cursor-text"
            style={{ minHeight: '340px' }}
          />
        )}

        {activeMode === 'code' && (
          <textarea
            ref={codeTextareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onMouseUp={saveSelection}
            onKeyUp={saveSelection}
            onFocus={saveSelection}
            onSelect={saveSelection}
            placeholder={placeholder || 'Nhập mã HTML tại đây...'}
            className="w-full p-4 min-h-[340px] text-xs font-mono text-luxury-dark focus:outline-none resize-y leading-relaxed bg-cream-50 border border-luxury-border"
          />
        )}

        {activeMode === 'preview' && (
          <div className="p-4 min-h-[340px] bg-white border border-luxury-border text-sm text-luxury-dark leading-relaxed font-sans prose max-w-none">
            {value ? (
              <div dangerouslySetInnerHTML={{ __html: value }} />
            ) : (
              <div className="text-luxury-muted italic text-center py-16">
                Chưa có nội dung để hiển thị xem trước. Hãy nhập nội dung bài viết ở chế độ Soạn Thảo Trực Quan.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom User Tip Banner */}
      <div className="bg-cream-100 border-t border-luxury-border p-2.5 px-4 flex items-center justify-between text-[11px] text-luxury-muted">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-luxury-wood" />
          <span>Giao diện soạn thảo WYSIWYG trực quan - Người dùng chỉ cần gõ văn bản & chọn nút định dạng.</span>
        </span>
        <span className="font-mono text-luxury-dark font-medium">Atelier Arch Rich Text v2.0</span>
      </div>

      {/* MODERN LINK INSERTION MODAL */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-luxury-border w-full max-w-md p-6 shadow-2xl space-y-5 relative">
            <div className="flex items-center justify-between border-b border-luxury-border pb-3">
              <h3 className="font-serif text-lg font-semibold text-luxury-dark flex items-center gap-2">
                <LinkIcon className="w-4 h-4 text-luxury-wood" />
                <span>Chèn Đường Dẫn Liên Kết (Hyperlink)</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  removeCursorMarker();
                  setShowLinkModal(false);
                }}
                className="p-1 text-gray-400 hover:text-luxury-dark transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1 text-luxury-dark">
                  Đường Dẫn Link (URL) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-luxury-muted absolute left-3 top-3" />
                  <input
                    type="url"
                    placeholder="https://example.com/du-an"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood font-mono"
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1 text-luxury-dark">
                  Văn Bản Hiển Thị (Link Text)
                </label>
                <input
                  type="text"
                  placeholder="Xem chi tiết bộ sưu tập biệt thự..."
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  className="w-full p-2.5 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="linkNewTab"
                  checked={linkNewTab}
                  onChange={(e) => setLinkNewTab(e.target.checked)}
                  className="w-4 h-4 accent-luxury-dark cursor-pointer"
                />
                <label htmlFor="linkNewTab" className="text-xs text-luxury-dark font-medium cursor-pointer flex items-center gap-1">
                  <span>Mở liên kết trong thẻ mới</span>
                  <ExternalLink className="w-3 h-3 text-luxury-muted" />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-luxury-border">
              <button
                type="button"
                onClick={() => {
                  removeCursorMarker();
                  setShowLinkModal(false);
                }}
                className="px-4 py-2 border border-luxury-border text-xs uppercase tracking-wider font-semibold hover:bg-gray-100"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmLink}
                className="px-5 py-2 bg-luxury-dark text-white text-xs uppercase tracking-wider font-semibold hover:bg-luxury-wood transition-colors shadow-sm"
              >
                Chèn Liên Kết
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODERN IMAGE INSERTION MODAL (Supports Direct Cloudinary Upload & Image URL) */}
      {showImageModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-luxury-border w-full max-w-xl p-6 shadow-2xl space-y-5 relative">
            <div className="flex items-center justify-between border-b border-luxury-border pb-3">
              <h3 className="font-serif text-lg font-semibold text-luxury-dark flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-luxury-wood" />
                <span>Chèn Hình Ảnh Vào Bài Viết</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  removeCursorMarker();
                  setShowImageModal(false);
                }}
                className="p-1 text-gray-400 hover:text-luxury-dark transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Tabs: Cloudinary Upload vs Direct URL */}
            <div className="flex border-b border-luxury-border text-xs font-semibold">
              <button
                type="button"
                onClick={() => setImageTab('upload')}
                className={`pb-2 px-4 flex items-center gap-1.5 border-b-2 transition-colors ${
                  imageTab === 'upload'
                    ? 'border-luxury-dark text-luxury-dark font-bold'
                    : 'border-transparent text-luxury-muted hover:text-luxury-dark'
                }`}
              >
                <Upload className="w-3.5 h-3.5 text-luxury-wood" />
                <span>Tải Ảnh Từ Máy Tính (Cloudinary CDN)</span>
              </button>

              <button
                type="button"
                onClick={() => setImageTab('url')}
                className={`pb-2 px-4 flex items-center gap-1.5 border-b-2 transition-colors ${
                  imageTab === 'url'
                    ? 'border-luxury-dark text-luxury-dark font-bold'
                    : 'border-transparent text-luxury-muted hover:text-luxury-dark'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-luxury-wood" />
                <span>Nhập Đường Dẫn Ảnh (URL)</span>
              </button>
            </div>

            {/* Caption Input */}
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold mb-1 text-luxury-dark">
                Chú Thích / Mô Tả Hình Ảnh (Caption)
              </label>
              <input
                type="text"
                placeholder="Hình ảnh phối cảnh 3D phòng khách biệt thự..."
                value={imageCaption}
                onChange={(e) => setImageCaption(e.target.value)}
                className="w-full p-2.5 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
              />
            </div>

            {/* Tab 1: Cloudinary Upload Zone */}
            {imageTab === 'upload' && (
              <div className="space-y-3 pt-1">
                <CloudinaryImageUploader
                  onUploadSuccess={handleCloudinaryUploadSuccess}
                  maxFiles={5}
                  label="Tải Ảnh Lên Cloudinary CDN (Tối Đa 5 Ảnh)"
                />
              </div>
            )}

            {/* Tab 2: Direct URL Input Zone */}
            {imageTab === 'url' && (
              <div className="space-y-4 pt-1">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1 text-luxury-dark">
                    Link Đường Dẫn Ảnh <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    className="w-full p-2.5 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood font-mono"
                  />
                </div>

                {imageUrlInput && (
                  <div className="aspect-[16/9] border border-luxury-border overflow-hidden bg-cream-100 relative max-h-48">
                    <img src={imageUrlInput} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      removeCursorMarker();
                      setShowImageModal(false);
                    }}
                    className="px-4 py-2 border border-luxury-border text-xs uppercase tracking-wider font-semibold hover:bg-gray-100"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmUrlImage}
                    className="px-5 py-2 bg-luxury-dark text-white text-xs uppercase tracking-wider font-semibold hover:bg-luxury-wood transition-colors shadow-sm"
                  >
                    Chèn Ảnh Vào Bài Viết
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
