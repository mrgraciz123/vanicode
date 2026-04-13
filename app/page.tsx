'use client';

import { useState } from 'react';
import VoiceInput from '@/components/VoiceInput';
import AgentStatus, { type AgentStage } from '@/components/AgentStatus';
import MonacoPreview, { type GeneratedFile } from '@/components/MonacoPreview';
import LivePreview, { type PlannerSpec } from '@/components/LivePreview';
import WalletDeploy from '@/components/WalletDeploy';

export default function Home() {
  const [status, setStatus] = useState<AgentStage>('idle');
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);
  const [plannerSpec, setPlannerSpec] = useState<PlannerSpec | null>(null);
  const [apiError, setApiError] = useState('');

  const handleTranscriptChange = (text: string) => {
    if (text && status === 'idle') setStatus('listening');
    else if (!text && status === 'listening') setStatus('idle');
  };

  const handleSubmit = async (finalTranscript: string) => {
    if (!finalTranscript.trim()) return;

    setStatus('planning');
    setGeneratedFiles([]);
    setPlannerSpec(null);
    setApiError('');

    // Frontend 16-second failsafe
    const controller = new AbortController();
    const failsafeTimeout = setTimeout(() => controller.abort(), 16000);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: finalTranscript }),
        signal: controller.signal
      });

      if (!response.body) throw new Error('No response body from server');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE lines are terminated by \n\n; process complete events only
        const parts = buffer.split('\n\n');
        buffer = parts.pop() ?? '';

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith('data: ')) continue;
          try {
            const data = JSON.parse(line.slice(6));

            switch (data.stage) {
              case 'planning':
                setStatus('planning');
                break;

              case 'coding':
                setStatus('coding');
                if (data.spec) setPlannerSpec(data.spec);
                break;

              case 'reviewing':
                setStatus('reviewing');
                if (Array.isArray(data.files) && data.files.length > 0) {
                  setGeneratedFiles(data.files);
                }
                break;

              case 'done':
                if (Array.isArray(data.files) && data.files.length > 0) {
                  setGeneratedFiles(data.files);
                }
                if (data.spec) setPlannerSpec(data.spec);
                if (data.error) setApiError(`⚠️ Groq error: ${data.error}`);
                setStatus('done');
                setTimeout(() => setStatus('idle'), 10_000);
                break;
                
              case 'error':
                setApiError(data.error ?? 'Generation failed.');
                setStatus('error');
                break;
            }
          } catch {
            // Ignore malformed JSON lines
          }
        }
      }
      
      // Cleanup backup timeout
      clearTimeout(failsafeTimeout);

    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.error('Stream aborted by 16s frontend timeout.');
        setApiError('Generation timed out entirely after 15 seconds. Please try again.');
        setStatus('error');
      } else {
        console.error('Stream error:', error);
        setApiError(error?.message ?? 'Connection failed — check your internet and Groq API key.');
        setStatus('error');
      }
    }
  };

  const isGenerating = status === 'planning' || status === 'coding' || status === 'reviewing';
  const appName = plannerSpec?.app_name ?? 'Generated App';

  return (
    <div className="h-full flex flex-col bg-[#050510] text-white overflow-hidden">
      {/* ── Header ── */}
      <header className="shrink-0 px-5 py-3 border-b border-white/5 bg-black/60 backdrop-blur-xl flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          {/* Logo */}
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-600/30">
            <span className="font-black text-white text-sm">V</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight">
            Vani<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Code</span>
          </h1>
          <span className="px-2 py-0.5 rounded-md text-[9px] uppercase tracking-[0.15em] bg-purple-950/70 border border-purple-500/20 text-purple-300 font-black">
            AI
          </span>
        </div>

        {/* Status + branding */}
        <div className="flex items-center gap-4 text-xs text-gray-600">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Groq Llama-3.3-70B
          </span>
          <span className="hidden sm:flex w-px h-4 bg-white/8" />
          <span className="hidden sm:block">CODERUSH 2.0</span>
        </div>
      </header>

      {/* ── 3-Panel Layout ── */}
      <main className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">

        {/* LEFT — Voice + Agent Status */}
        <aside className="w-full md:w-[272px] shrink-0 flex flex-col border-r border-white/5 bg-gradient-to-b from-purple-950/15 via-black/50 to-black overflow-y-auto">
          <VoiceInput
            onTranscriptChange={handleTranscriptChange}
            onSubmit={handleSubmit}
            isGenerating={isGenerating}
          />
          <AgentStatus status={status} />
          {/* Error display */}
          {apiError && (
            <div className="mx-4 mb-4 p-3 rounded-xl bg-yellow-950/40 border border-yellow-500/20 text-yellow-300 text-[11px] leading-relaxed">
              {apiError}
            </div>
          )}
        </aside>

        {/* CENTER — Monaco Editor */}
        <section className="flex-1 min-w-0 overflow-hidden">
          <MonacoPreview files={generatedFiles} isStreaming={isGenerating} />
        </section>

        {/* RIGHT — Live Preview + Web3 Deploy */}
        <aside className="w-full md:w-[290px] shrink-0 flex flex-col border-l border-white/5 bg-gradient-to-b from-cyan-950/8 via-black/50 to-black overflow-hidden">
          <LivePreview spec={plannerSpec} isGenerating={isGenerating} />
          <WalletDeploy
            appName={appName}
            enabled={generatedFiles.length > 0}
            files={generatedFiles}
          />
        </aside>
      </main>
    </div>
  );
}
