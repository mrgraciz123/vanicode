'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Editor from '@monaco-editor/react';

export interface GeneratedFile {
  path: string;
  content: string;
}

interface MonacoPreviewProps {
  files: GeneratedFile[];
  isStreaming: boolean;
}

function getLanguage(path: string): string {
  if (path.endsWith('.tsx') || path.endsWith('.ts')) return 'typescript';
  if (path.endsWith('.css')) return 'css';
  if (path.endsWith('.md')) return 'markdown';
  if (path.endsWith('.json')) return 'json';
  if (path.endsWith('.js') || path.endsWith('.jsx')) return 'javascript';
  return 'typescript';
}

function getFileIcon(path: string): string {
  if (path.endsWith('.tsx') || path.endsWith('.ts')) return '📘';
  if (path.endsWith('.css')) return '🎨';
  if (path.endsWith('.md')) return '📄';
  if (path.endsWith('.json')) return '📋';
  if (path.endsWith('.env') || path.includes('.env')) return '🔐';
  if (path.startsWith('lib/') || path.startsWith('utils/')) return '🔧';
  return '📁';
}

function getFileName(path: string): string {
  return path.split('/').pop() ?? path;
}

function getFolder(path: string): string | null {
  const parts = path.split('/');
  return parts.length > 1 ? parts[0] : null;
}

export default function MonacoPreview({ files, isStreaming }: MonacoPreviewProps) {
  const [activeFile, setActiveFile] = useState<GeneratedFile | null>(null);
  const [displayedContent, setDisplayedContent] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [openFolders, setOpenFolders] = useState<Set<string>>(new Set(['app', 'components', 'lib']));
  const typewriterRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const charIndexRef = useRef(0);

  // When files update, set first file active
  useEffect(() => {
    if (files.length > 0 && !activeFile) {
      setActiveFile(files[0]);
    }
    // Update content of currently open file if it changed
    if (activeFile) {
      const updated = files.find((f) => f.path === activeFile.path);
      if (updated && updated.content !== activeFile.content) {
        setActiveFile(updated);
      }
    }
  }, [files]); // eslint-disable-line

  // Typewriter effect when active file changes
  useEffect(() => {
    if (!activeFile) {
      setDisplayedContent('');
      return;
    }

    if (typewriterRef.current) clearInterval(typewriterRef.current);

    const content = activeFile.content;
    charIndexRef.current = 0;

    // Reveal in chunks — bigger = faster. ~60 steps total regardless of length
    const chunkSize = Math.max(8, Math.ceil(content.length / 55));

    setDisplayedContent('');
    typewriterRef.current = setInterval(() => {
      charIndexRef.current += chunkSize;
      if (charIndexRef.current >= content.length) {
        setDisplayedContent(content);
        if (typewriterRef.current) clearInterval(typewriterRef.current);
      } else {
        setDisplayedContent(content.slice(0, charIndexRef.current));
      }
    }, 18);

    return () => {
      if (typewriterRef.current) clearInterval(typewriterRef.current);
    };
  }, [activeFile?.path, activeFile?.content]); // eslint-disable-line

  const handleCopy = useCallback(() => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }, [activeFile]);

  const handleDownload = useCallback(() => {
    const all = files
      .map((f) => `// ========== ${f.path} ==========\n${f.content}`)
      .join('\n\n');
    const blob = new Blob([all], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vanicode-generated-app.txt';
    a.click();
    URL.revokeObjectURL(url);
  }, [files]);

  const toggleFolder = (folder: string) => {
    setOpenFolders((prev) => {
      const next = new Set(prev);
      next.has(folder) ? next.delete(folder) : next.add(folder);
      return next;
    });
  };

  // Group files by folder
  const fileTree = files.reduce<Record<string, GeneratedFile[]>>((acc, file) => {
    const folder = getFolder(file.path) ?? '(root)';
    if (!acc[folder]) acc[folder] = [];
    acc[folder].push(file);
    return acc;
  }, {});

  // ── Empty state ───────────────────────────────────────────────────────────
  if (files.length === 0) {
    return (
      <div className="w-full h-full flex flex-col bg-[#0d0d1e]">
        {/* Toolbar */}
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40 shrink-0">
          <span className="w-3 h-3 rounded-full bg-red-500/60" />
          <span className="w-3 h-3 rounded-full bg-yellow-500/60" />
          <span className="w-3 h-3 rounded-full bg-green-500/60" />
          <span className="ml-3 text-xs text-gray-600 font-mono">VaniCode Editor</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-4">
          <div className="w-20 h-20 rounded-2xl bg-purple-900/20 border border-purple-500/10 flex items-center justify-center text-4xl">
            {isStreaming ? '⚙️' : '🎙️'}
          </div>
          <div>
            <h3 className="text-gray-300 font-semibold text-lg">
              {isStreaming ? 'Generating your app...' : 'Speak or type your idea'}
            </h3>
            <p className="text-gray-600 text-sm mt-1 max-w-xs leading-relaxed">
              {isStreaming
                ? 'AI agents are planning and writing your code. Files will appear here live.'
                : 'Your complete Next.js application will appear here after generation.'}
            </p>
          </div>
          {isStreaming && (
            <div className="flex gap-1.5 mt-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Main editor ───────────────────────────────────────────────────────────
  return (
    <div className="w-full h-full flex flex-col bg-[#0d0d1e]">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-black/50 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500/70" />
          <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <span className="w-3 h-3 rounded-full bg-green-500/70" />
          <span className="ml-3 text-xs text-gray-500 font-mono">
            {files.length} file{files.length !== 1 ? 's' : ''} generated
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
          >
            {isCopied ? '✅ Copied!' : '📋 Copy'}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
          >
            ⬇️ Download
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* File Tree sidebar */}
        <div className="w-52 shrink-0 border-r border-white/5 bg-black/30 overflow-y-auto">
          <div className="px-3 py-2.5 text-[10px] font-bold text-gray-600 uppercase tracking-widest border-b border-white/5">
            Explorer
          </div>
          <div className="py-1.5">
            {Object.entries(fileTree).map(([folder, folderFiles]) => (
              <div key={folder}>
                {folder !== '(root)' ? (
                  <>
                    <button
                      onClick={() => toggleFolder(folder)}
                      className="w-full flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      <span className="text-gray-600 text-[10px]">
                        {openFolders.has(folder) ? '▼' : '▶'}
                      </span>
                      <span className="font-mono font-semibold">{folder}/</span>
                    </button>
                    {openFolders.has(folder) &&
                      folderFiles.map((file) => (
                        <FileTreeItem
                          key={file.path}
                          file={file}
                          isActive={activeFile?.path === file.path}
                          onClick={() => setActiveFile(file)}
                          indent
                        />
                      ))}
                  </>
                ) : (
                  folderFiles.map((file) => (
                    <FileTreeItem
                      key={file.path}
                      file={file}
                      isActive={activeFile?.path === file.path}
                      onClick={() => setActiveFile(file)}
                    />
                  ))
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Editor area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Active file tab */}
          {activeFile && (
            <div className="flex items-center border-b border-white/5 bg-black/20 shrink-0 overflow-x-auto">
              <div className="flex items-center gap-2 px-4 py-2 text-xs text-purple-200 bg-purple-900/20 border-b-2 border-purple-500 font-mono whitespace-nowrap">
                <span>{getFileIcon(activeFile.path)}</span>
                <span>{activeFile.path}</span>
                {isStreaming && (
                  <span className="inline-block w-1.5 h-3.5 bg-purple-400 animate-pulse rounded-sm ml-1" />
                )}
              </div>
            </div>
          )}

          {/* Monaco Editor */}
          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language={activeFile ? getLanguage(activeFile.path) : 'typescript'}
              theme="vs-dark"
              value={displayedContent || '// ⚙️ Generating your app...'}
              options={{
                minimap: { enabled: true, scale: 1, renderCharacters: false },
                fontSize: 13,
                fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", monospace',
                fontLigatures: true,
                wordWrap: 'on',
                readOnly: false,
                padding: { top: 14, bottom: 14 },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorSmoothCaretAnimation: 'on',
                lineNumbers: 'on',
                renderLineHighlight: 'all',
                bracketPairColorization: { enabled: true },
                guides: { bracketPairs: 'active' },
                scrollbar: { verticalScrollbarSize: 4, horizontalScrollbarSize: 4 },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function FileTreeItem({
  file,
  isActive,
  onClick,
  indent = false,
}: {
  file: GeneratedFile;
  isActive: boolean;
  onClick: () => void;
  indent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 py-1.5 text-left text-xs transition-all border-l-2 ${
        isActive
          ? 'bg-purple-600/15 text-purple-200 border-purple-500'
          : 'text-gray-400 hover:bg-white/4 hover:text-gray-200 border-transparent'
      } ${indent ? 'pl-7 pr-3' : 'px-3'}`}
    >
      <span className="text-sm shrink-0">{getFileIcon(file.path)}</span>
      <span className="truncate font-mono">{getFileName(file.path)}</span>
    </button>
  );
}
