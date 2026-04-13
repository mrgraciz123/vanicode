'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic } from 'lucide-react';

interface VoiceInputProps {
  onTranscriptChange: (text: string) => void;
  onSubmit: (text: string) => void;
  isGenerating: boolean;
}

export default function VoiceInput({ onTranscriptChange, onSubmit, isGenerating }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [manualInput, setManualInput] = useState('');
  const recognitionRef = useRef<any>(null);

  const startListening = () => {
    setError('');
    setTranscript('');

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('माइक नहीं मिला — Please use Google Chrome for voice input.');
      return;
    }

    const instance = new SpeechRecognition();
    recognitionRef.current = instance;
    instance.lang = 'hi-IN';
    instance.interimResults = true;
    instance.continuous = true;
    instance.maxAlternatives = 1;

    instance.onstart = () => setIsListening(true);

    instance.onresult = (event: any) => {
      let text = '';
      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      setTranscript(text);
      onTranscriptChange(text);
    };

    instance.onerror = (event: any) => {
      console.error('Speech error:', event.error);
      if (event.error === 'no-speech') {
        setError('कोई आवाज़ नहीं — No speech detected. Try again or use text.');
      } else if (event.error === 'not-allowed') {
        setError('माइक बंद है — Microphone access denied. Please allow mic in browser settings.');
      } else {
        setError(`Voice error (${event.error}) — बोलने में समस्या है। टाइप करें।`);
      }
      setIsListening(false);
    };

    instance.onend = () => {
      setIsListening(false);
    };

    instance.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const handleManualSubmit = () => {
    const text = manualInput.trim();
    if (!text) return;
    onTranscriptChange(text);
    onSubmit(text);
  };

  const activeInput = transcript || manualInput;

  return (
    <div className="p-4 space-y-4">
      {/* Title */}
      <div className="text-center pt-2">
        <div className="text-2xl mb-1">🎙️</div>
        <h2 className="font-bold text-white text-sm">अपना idea बोलो</h2>
        <p className="text-[11px] text-gray-600 mt-0.5">Speak in Hindi or type below</p>
      </div>

      {/* Mic Button */}
      <button
        id="mic-button"
        onClick={isListening ? stopListening : startListening}
        disabled={isGenerating}
        className={`w-full py-4 rounded-2xl flex flex-col items-center justify-center gap-3 font-semibold text-sm transition-all duration-300 relative overflow-hidden ${
          isListening
            ? 'bg-red-600/80 border border-red-500/50 text-white'
            : isGenerating
            ? 'bg-white/5 border border-white/5 text-gray-600 cursor-not-allowed'
            : 'bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 hover:scale-[1.02] text-white shadow-lg shadow-purple-600/20 active:scale-[0.98]'
        }`}
      >
        {isListening ? (
          <>
            {/* Waveform bars */}
            <div className="flex items-end gap-1 h-7">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="waveform-bar"
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
            <span>⏹️ Stop Listening</span>
          </>
        ) : (
          <>
            <Mic size={24} />
            <span>{isGenerating ? 'Generating...' : '🎙️ Click to Speak in Hindi'}</span>
          </>
        )}
      </button>

      {/* Language tag */}
      <div className="flex items-center justify-center gap-2">
        <span className="text-[10px] px-2.5 py-1 rounded-full bg-purple-900/40 border border-purple-500/20 text-purple-400 font-mono">
          hi-IN / Hinglish
        </span>
        <span className="text-[10px] text-gray-700">Auto-detect</span>
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-3 rounded-xl bg-red-950/50 border border-red-500/20 text-red-300 text-xs leading-relaxed"
          >
            ⚠️ {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice transcript */}
      <AnimatePresence>
        {transcript && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-3 bg-cyan-900/20 border border-cyan-500/20 rounded-xl space-y-2"
          >
            <p className="text-[10px] text-cyan-500 uppercase tracking-wider font-semibold">
              आपने कहा · You said:
            </p>
            <p className="text-white text-sm leading-relaxed">{transcript}</p>
            <button
              id="voice-submit-btn"
              onClick={() => onSubmit(transcript)}
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white text-sm font-semibold hover:scale-[1.02] hover:opacity-90 transition-all disabled:opacity-50 disabled:scale-100"
            >
              <Send size={14} />
              Generate App Now
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-white/5" />
        <span className="text-[10px] text-gray-700 uppercase tracking-wider">या टाइप करें</span>
        <div className="flex-1 h-px bg-white/5" />
      </div>

      {/* Text input fallback */}
      <div className="space-y-2">
        <textarea
          id="idea-textarea"
          value={manualInput}
          onChange={(e) => {
            setManualInput(e.target.value);
            onTranscriptChange(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleManualSubmit();
          }}
          placeholder="Ek todo app banana hai jisme user login kar sake... (Ctrl+Enter to submit)"
          disabled={isGenerating}
          className="w-full bg-white/4 border border-white/8 rounded-xl px-4 py-3 text-white text-sm placeholder:text-gray-700 focus:outline-none focus:border-purple-500/40 focus:bg-white/6 transition-all resize-none h-[90px] disabled:opacity-50"
        />
        <button
          id="text-submit-btn"
          onClick={handleManualSubmit}
          disabled={isGenerating || !manualInput.trim()}
          className="w-full py-3 rounded-xl font-semibold text-sm bg-white text-black hover:bg-gray-100 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-30 disabled:scale-100 disabled:cursor-not-allowed"
        >
          ✨ Generate App
        </button>
      </div>
    </div>
  );
}