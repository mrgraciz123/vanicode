'use client';

import { useMemo } from 'react';

export interface PlannerSpec {
  app_name: string;
  description: string;
  pages: string[];
  database_tables: string[];
  features: string[];
  auth_required: boolean;
  web3_enabled: boolean;
  color_theme: string;
}

interface LivePreviewProps {
  spec: PlannerSpec | null;
  isGenerating: boolean;
}

const COLOR_GRADIENTS: Record<string, string> = {
  purple: '#7c3aed, #06b6d4',
  blue: '#2563eb, #06b6d4',
  green: '#059669, #0d9488',
  orange: '#ea580c, #dc2626',
  pink: '#db2777, #7c3aed',
};

export default function LivePreview({ spec, isGenerating }: LivePreviewProps) {
  const previewHTML = useMemo(() => {
    if (!spec) return '';

    const gradient = COLOR_GRADIENTS[spec.color_theme] ?? COLOR_GRADIENTS.purple;

    return `<!DOCTYPE html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="https://cdn.tailwindcss.com"></script>
<style>
  body { background: #0a0a1a; color: #e2e8f0; font-family: -apple-system, system-ui, sans-serif; margin: 0; padding: 0; overflow-x: hidden; }
  .gradient-text { background: linear-gradient(135deg, ${gradient}); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
  .gradient-bg { background: linear-gradient(135deg, ${gradient}); }
  ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-thumb { background: rgba(124,58,237,0.4); border-radius: 99px; }
  .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; }
  .glassmorphism { background: rgba(255,255,255,0.04); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.08); }
  @keyframes fade-in { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }
  .animate-in { animation: fade-in 0.5s ease forwards; }
</style>
</head>
<body class="min-h-screen bg-[#0a0a1a]">

<!-- Nav -->
<header class="glassmorphism px-5 py-3 flex items-center justify-between sticky top-0 z-10">
  <div class="flex items-center gap-3">
    <div class="gradient-bg w-8 h-8 rounded-lg flex items-center justify-center font-black text-white text-sm">
      ${spec.app_name[0]}
    </div>
    <span class="font-bold text-sm gradient-text">${spec.app_name}</span>
  </div>
  <div class="flex items-center gap-2">
    ${spec.pages.slice(0, 3).map(p => `<button class="text-xs text-gray-400 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors">${p}</button>`).join('')}
  </div>
</header>

<main class="max-w-lg mx-auto px-5 py-6 space-y-5">
  <!-- Hero -->
  <div class="animate-in" style="animation-delay:0.1s; opacity:0">
    <h1 class="text-3xl font-black gradient-text leading-tight">${spec.app_name}</h1>
    <p class="text-gray-400 text-sm mt-2 leading-relaxed">${spec.description}</p>
    <button class="mt-4 gradient-bg px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity">
      Get Started →
    </button>
  </div>

  <!-- Stats -->
  <div class="grid grid-cols-3 gap-3 animate-in" style="animation-delay:0.2s; opacity:0">
    <div class="card p-4 text-center">
      <div class="text-2xl font-black gradient-text">∞</div>
      <div class="text-xs text-gray-500 mt-1">Scale</div>
    </div>
    <div class="card p-4 text-center">
      <div class="text-2xl font-black text-green-400">0s</div>
      <div class="text-xs text-gray-500 mt-1">Setup</div>
    </div>
    <div class="card p-4 text-center">
      <div class="text-2xl font-black text-yellow-400">${spec.pages.length}</div>
      <div class="text-xs text-gray-500 mt-1">Pages</div>
    </div>
  </div>

  <!-- Features -->
  <div class="card p-4 space-y-2 animate-in" style="animation-delay:0.3s; opacity:0">
    <div class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Features</div>
    ${spec.features.map((f, i) => `
    <div class="flex items-start gap-3 p-2.5 rounded-lg hover:bg-white/3 transition-colors" style="animation-delay:${0.35 + i * 0.05}s">
      <div class="gradient-bg w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5">
        <svg class="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
        </svg>
      </div>
      <span class="text-gray-300 text-xs leading-relaxed">${f}</span>
    </div>`).join('')}
  </div>

  <!-- Tech Stack badges -->
  <div class="animate-in" style="animation-delay:0.5s; opacity:0">
    <div class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Tech Stack</div>
    <div class="flex flex-wrap gap-2">
      ${['Next.js 15', 'TypeScript', 'Tailwind CSS', 'Supabase', ...(spec.auth_required ? ['Auth'] : [])].map(t =>
        `<span class="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300">${t}</span>`
      ).join('')}
    </div>
  </div>

  <!-- DB Tables -->
  ${spec.database_tables?.length > 0 ? `
  <div class="card p-4 animate-in" style="animation-delay:0.6s; opacity:0">
    <div class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Database Schema</div>
    <div class="space-y-1.5">
      ${spec.database_tables.map((t: string) => `
      <div class="flex items-center gap-2 text-xs">
        <span class="text-purple-400 font-mono">table</span>
        <span class="text-gray-300 font-mono">${t}</span>
      </div>`).join('')}
    </div>
  </div>` : ''}
</main>
</body></html>`;
  }, [spec]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden border-b border-white/5 min-h-0">
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-white/5 bg-black/40 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-base">🖥️</span>
          <h2 className="text-sm font-semibold text-gray-300">
            {spec ? spec.app_name : 'App Preview'}
          </h2>
        </div>
        {spec && (
          <span className="flex items-center gap-1.5 text-[10px] px-2 py-0.5 rounded-full bg-green-900/30 border border-green-500/20 text-green-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Live
          </span>
        )}
      </div>

      {/* Preview iframe / placeholder */}
      <div className="flex-1 overflow-hidden bg-[#0a0a1a]">
        {!spec && !isGenerating && (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-4">
            <span className="text-4xl">🖥️</span>
            <p className="text-gray-600 text-xs leading-relaxed">
              Your app preview will appear here after generation
            </p>
          </div>
        )}

        {isGenerating && !spec && (
          <div className="h-full flex flex-col items-center justify-center gap-3">
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full bg-purple-500 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
            <p className="text-gray-600 text-xs">Planning your app...</p>
          </div>
        )}

        {spec && (
          <iframe
            srcDoc={previewHTML}
            title={`${spec.app_name} Preview`}
            sandbox="allow-scripts"
            className="w-full h-full border-0"
          />
        )}
      </div>
    </div>
  );
}
