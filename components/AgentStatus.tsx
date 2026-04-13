'use client';

import { motion, AnimatePresence } from 'framer-motion';

export type AgentStage = 'idle' | 'listening' | 'planning' | 'coding' | 'reviewing' | 'done' | 'error';

interface AgentStatusProps {
  status: AgentStage;
}

const PIPELINE_STAGES = [
  {
    key: 'planning',
    label: 'Planner',
    emoji: '🧠',
    activeText: 'Understanding your idea...',
    color: 'purple',
  },
  {
    key: 'coding',
    label: 'Coder',
    emoji: '⚙️',
    activeText: 'Writing your app code...',
    color: 'cyan',
  },
  {
    key: 'reviewing',
    label: 'Reviewer',
    emoji: '🔍',
    activeText: 'Fixing & polishing...',
    color: 'pink',
  },
  {
    key: 'done',
    label: 'Done',
    emoji: '✅',
    activeText: 'App is ready!',
    color: 'green',
  },
] as const;

const STAGE_ORDER: AgentStage[] = ['planning', 'coding', 'reviewing', 'done'];

function getStageIndex(status: AgentStage): number {
  return STAGE_ORDER.indexOf(status);
}

const colorMap = {
  purple: {
    active: 'bg-purple-900/40 border-purple-500/50',
    dot: 'bg-purple-400',
    text: 'text-purple-300',
    icon: 'bg-purple-600/40',
  },
  cyan: {
    active: 'bg-cyan-900/30 border-cyan-500/40',
    dot: 'bg-cyan-400',
    text: 'text-cyan-300',
    icon: 'bg-cyan-700/30',
  },
  pink: {
    active: 'bg-pink-900/30 border-pink-500/40',
    dot: 'bg-pink-400',
    text: 'text-pink-300',
    icon: 'bg-pink-700/30',
  },
  green: {
    active: 'bg-green-900/30 border-green-500/40',
    dot: 'bg-green-400',
    text: 'text-green-300',
    icon: 'bg-green-700/30',
  },
};

export default function AgentStatus({ status }: AgentStatusProps) {
  const currentIndex = getStageIndex(status);
  const isPipelineActive = currentIndex >= 0;

  return (
    <div className="px-4 pb-6 space-y-2.5">
      {/* Section label */}
      <div className="text-[10px] font-bold text-gray-600 uppercase tracking-widest px-1 pt-2">
        Agent Pipeline
      </div>

      {/* Error state display */}
      <AnimatePresence>
        {status === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl border bg-red-900/30 border-red-500/30"
          >
            <span className="text-lg">⚠️</span>
            <div>
              <div className="text-sm font-medium text-red-400">Pipeline Stopped</div>
              <div className="text-[10px] text-red-300/70 mt-0.5">API Limit Reached</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Idle / Listening state */}
      <AnimatePresence>
        {(!isPipelineActive && status !== 'error') && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
              status === 'listening'
                ? 'bg-cyan-900/30 border-cyan-500/30'
                : 'bg-white/3 border-white/5'
            }`}
          >
            <span className="text-lg">{status === 'listening' ? '🎙️' : '🤖'}</span>
            <div>
              <div className={`text-sm font-medium ${status === 'listening' ? 'text-cyan-300' : 'text-gray-500'}`}>
                {status === 'listening' ? 'Listening...' : 'VaniCode AI Ready'}
              </div>
              <div className="text-[10px] text-gray-600 mt-0.5">
                {status === 'listening' ? 'Waiting for your voice...' : 'Speak or type your idea'}
              </div>
            </div>
            {status === 'listening' && (
              <div className="ml-auto flex items-end gap-1 h-5">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="waveform-bar"
                    style={{ animationDelay: `${i * 0.12}s` }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pipeline steps */}
      {PIPELINE_STAGES.map((stage, i) => {
        const isPast = i < currentIndex;
        const isActive = i === currentIndex;
        const isFuture = i > currentIndex;
        const colors = colorMap[stage.color];

        return (
          <motion.div
            key={stage.key}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04, duration: 0.25 }}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all duration-500 ${
              isActive
                ? `${colors.active} shadow-lg`
                : isPast
                ? 'bg-green-900/15 border-green-500/15'
                : 'bg-white/2 border-white/4 opacity-35'
            }`}
          >
            {/* Icon */}
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 ${
                isActive ? colors.icon : isPast ? 'bg-green-600/20' : 'bg-white/5'
              }`}
            >
              {isActive ? (
                <motion.span
                  animate={{ rotate: stage.key !== 'done' ? 360 : 0 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                >
                  {stage.emoji}
                </motion.span>
              ) : (
                <span>{isPast ? '✅' : stage.emoji}</span>
              )}
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <div
                className={`text-xs font-semibold leading-tight ${
                  isActive ? colors.text : isPast ? 'text-green-400' : 'text-gray-600'
                }`}
              >
                {stage.label} Agent
              </div>
              {isActive && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`text-[10px] mt-0.5 ${colors.text} opacity-70`}
                >
                  {stage.activeText}
                </motion.div>
              )}
            </div>

            {/* Pulse indicator */}
            {isActive && (
              <motion.div
                animate={{ scale: [1, 1.6, 1], opacity: [1, 0.4, 1] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className={`w-2 h-2 rounded-full shrink-0 ${colors.dot}`}
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
