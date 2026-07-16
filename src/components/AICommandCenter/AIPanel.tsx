import { useMemo, useRef, useState, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, X, ChevronDown, Cpu } from 'lucide-react';
import { useTwinStore } from '@/store/useStore';
import { useSimulationStore } from '@/store/useSimulationStore';
import { SAMPLE_PROMPTS } from '@/data/mockData';
import { selectAICards } from '@/sim/selectors';
import { planAndExecute, type PlanStep } from '@/sim/planner';
import { resolveIcon } from '@/utils/icons';
import type { ChatMessage, AICard as AICardType } from '@/types';

const ACCENT_CLASSES: Record<AICardType['accent'], { text: string; bg: string; border: string }> = {
  blue: { text: 'text-signal-blue', bg: 'bg-signal-blue/10', border: 'border-signal-blue/20' },
  cyan: { text: 'text-pulse-cyan', bg: 'bg-pulse-cyan/10', border: 'border-pulse-cyan/20' },
  amber: { text: 'text-alert-amber', bg: 'bg-alert-amber/10', border: 'border-alert-amber/20' },
  red: { text: 'text-alert-red', bg: 'bg-alert-red/10', border: 'border-alert-red/20' },
  green: { text: 'text-alert-green', bg: 'bg-alert-green/10', border: 'border-alert-green/20' },
};

function AICardItem({ card, delay }: { card: AICardType; delay: number }) {
  const Icon = resolveIcon(card.icon);
  const accent = ACCENT_CLASSES[card.accent];
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.015 }}
      className={`glass-panel px-3.5 py-3 border ${accent.border} flex flex-col gap-1.5 shrink-0 w-[220px]`}
    >
      <div className="flex items-center justify-between">
        <div className={`w-7 h-7 rounded-lg ${accent.bg} flex items-center justify-center`}>
          <Icon size={14} className={accent.text} />
        </div>
        <span className="flex items-center gap-1 text-[10px] font-mono text-alert-green">
          <span className="w-1 h-1 rounded-full bg-alert-green animate-pulse" /> {card.updatedAgo}
        </span>
      </div>
      <p className="text-[13px] font-medium text-ink-primary leading-tight">{card.title}</p>
      <p className="text-[11px] text-ink-muted leading-snug line-clamp-2">{card.summary}</p>
      <div className="flex items-baseline gap-1 mt-0.5">
        <span className={`font-display text-lg font-semibold ${accent.text}`}>{card.metric}</span>
        <span className="text-[10px] text-ink-faint">{card.metricLabel}</span>
      </div>
    </motion.div>
  );
}

function PlanTrace({ steps, thinking }: { steps: PlanStep[]; thinking: boolean }) {
  return (
    <div className="self-start max-w-[92%] px-3 py-2.5 rounded-2xl bg-white/[0.03] border border-glass rounded-bl-sm flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-pulse-cyan mb-0.5">
        <Cpu size={11} />
        Planner / Executor
      </div>
      {steps.map((step, i) => (
        <motion.div
          key={step.id}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.18 }}
          className="flex items-start gap-1.5 text-[11px] text-ink-muted font-mono leading-snug"
        >
          <span className="text-pulse-cyan shrink-0">›</span>
          {step.label}
        </motion.div>
      ))}
      {thinking && (
        <div className="flex items-center gap-1.5 pt-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-pulse-cyan animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-1.5 h-1.5 rounded-full bg-pulse-cyan animate-bounce" style={{ animationDelay: '120ms' }} />
          <span className="w-1.5 h-1.5 rounded-full bg-pulse-cyan animate-bounce" style={{ animationDelay: '240ms' }} />
        </div>
      )}
    </div>
  );
}

function AIPanel() {
  const { aiPanelOpen, toggleAIPanel, chatMessages, addChatMessage, flyTo, setLayer, setHighlightMetro } =
    useTwinStore();
  const snapshot = useSimulationStore((s) => s.snapshot);
  const [input, setInput] = useState('');
  const [pendingSteps, setPendingSteps] = useState<PlanStep[] | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const cards = useMemo(() => selectAICards(snapshot), [snapshot]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [chatMessages, isThinking, pendingSteps]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: text, timestamp: Date.now() };
    addChatMessage(userMsg);
    setInput('');
    setShowChat(true);

    // Plan against the simulation snapshot at the moment the query was asked.
    const result = planAndExecute(text, snapshot);
    setPendingSteps([]);
    setIsThinking(true);

    // Reveal plan steps sequentially, then execute (toggle layers/camera) and
    // append the synthesized response — gives the reasoning trace a visible
    // "thinking" cadence instead of an instant canned reply.
    result.planSteps.forEach((step, i) => {
      setTimeout(() => {
        setPendingSteps((prev) => (prev ? [...prev, step] : [step]));
      }, i * 260);
    });

    const totalDelay = result.planSteps.length * 260 + 350;
    setTimeout(() => {
      result.layers.forEach((layerId) => setLayer(layerId, true));
      if (result.highlightMetro) {
        setHighlightMetro(true);
        setTimeout(() => setHighlightMetro(false), 3500);
      }
      if (result.flyTo) flyTo(result.flyTo);

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: result.response,
        timestamp: Date.now(),
        flyTo: result.flyTo,
        planSteps: result.planSteps.map((s) => s.label),
        layersActivated: result.layers,
      };
      addChatMessage(assistantMsg);
      setIsThinking(false);
      setPendingSteps(null);
    }, totalDelay);
  };

  if (!aiPanelOpen) {
    return (
      <button
        onClick={toggleAIPanel}
        className="pointer-events-auto glass-panel-solid w-11 h-11 rounded-2xl flex items-center justify-center hover:shadow-glowCyan transition-shadow"
        aria-label="Open AI command center"
      >
        <Sparkles size={18} className="text-pulse-cyan" />
      </button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-auto glass-panel-solid hud-scanline w-[400px] flex flex-col overflow-hidden"
      style={{ maxHeight: showChat ? '540px' : 'auto' }}
    >
      <div className="px-4 py-3 flex items-center gap-2 border-b border-glass">
        <div className="relative w-6 h-6 rounded-lg bg-pulse-cyan/15 flex items-center justify-center">
          <Sparkles size={13} className="text-pulse-cyan" />
          <span className="absolute inset-0 rounded-lg bg-pulse-cyan/40 animate-pulse-ring" />
        </div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-primary">AI Command Center</h2>
        <span className="ml-auto text-[10px] font-mono text-alert-green flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-alert-green animate-pulse" /> REASONING LIVE
        </span>
        <button onClick={toggleAIPanel} className="ml-1 text-ink-muted hover:text-ink-primary transition-colors">
          <X size={15} />
        </button>
      </div>

      {!showChat && (
        <div className="flex gap-2.5 overflow-x-auto px-4 py-3.5" style={{ scrollbarWidth: 'thin' }}>
          {cards.map((card, i) => (
            <AICardItem key={card.id} card={card} delay={i * 0.05} />
          ))}
        </div>
      )}

      <AnimatePresence>
        {showChat && (
          <motion.div
            ref={scrollRef}
            initial={{ height: 0 }}
            animate={{ height: 340 }}
            exit={{ height: 0 }}
            className="overflow-y-auto px-4 py-3 flex flex-col gap-2.5"
          >
            {chatMessages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[88%] px-3 py-2 rounded-2xl text-[13px] leading-snug ${
                  m.role === 'user'
                    ? 'bg-signal-blue/20 text-ink-primary self-end rounded-br-sm'
                    : 'bg-white/[0.04] text-ink-primary self-start rounded-bl-sm border border-glass'
                }`}
              >
                {m.content}
              </div>
            ))}
            {pendingSteps && <PlanTrace steps={pendingSteps} thinking={isThinking} />}
          </motion.div>
        )}
      </AnimatePresence>

      {!showChat && (
        <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto">
          {SAMPLE_PROMPTS.map((p) => (
            <button
              key={p.id}
              onClick={() => handleSend(p.prompt)}
              className="shrink-0 text-[11px] px-2.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-signal-blue/15 border border-glass text-ink-muted hover:text-ink-primary transition-colors whitespace-nowrap"
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      <div className="px-3.5 pb-3.5 pt-1 flex items-center gap-2 border-t border-glass">
        {showChat && (
          <button onClick={() => setShowChat(false)} className="text-ink-muted hover:text-ink-primary">
            <ChevronDown size={16} />
          </button>
        )}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
          onFocus={() => setShowChat(true)}
          placeholder="Ask the city anything…"
          className="flex-1 bg-white/[0.04] border border-glass rounded-xl px-3 py-2 text-[13px] outline-none focus:border-signal-blue/50 transition-colors placeholder:text-ink-faint"
        />
        <button
          onClick={() => handleSend(input)}
          className="w-8 h-8 rounded-xl bg-signal-blue/20 hover:bg-signal-blue/30 flex items-center justify-center transition-colors shrink-0"
          aria-label="Send message"
        >
          <Send size={14} className="text-signal-blue" />
        </button>
      </div>
    </motion.div>
  );
}

export default memo(AIPanel);
