import { useMemo, useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, X, ChevronDown } from 'lucide-react';
import { useTwinStore } from '@/store/useStore';
import { generateAICards, SAMPLE_PROMPTS, DISTRICTS, POINTS_OF_INTEREST } from '@/data/mockData';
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
      className={`glass-panel px-3.5 py-3 border ${accent.border} flex flex-col gap-1.5 shrink-0 w-[210px]`}
    >
      <div className="flex items-center justify-between">
        <div className={`w-7 h-7 rounded-lg ${accent.bg} flex items-center justify-center`}>
          <Icon size={14} className={accent.text} />
        </div>
        <span className="text-[10px] font-mono text-ink-faint">{card.updatedAgo}</span>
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

function simulateAssistantReply(prompt: string): { text: string; flyTo?: { center: [number, number]; zoom: number } } {
  const lower = prompt.toLowerCase();

  const matchedDistrict = DISTRICTS.find((d) => lower.includes(d.name.toLowerCase()));
  const matchedPOI = POINTS_OF_INTEREST.find((p) => lower.includes(p.name.toLowerCase().split(' ')[0].toLowerCase()));

  if (lower.includes('traffic')) {
    const target = matchedDistrict ?? DISTRICTS[0];
    return {
      text: `Pulling live traffic simulation near ${target.name}. Current conditions show moderate-to-heavy congestion on primary arterial roads, with average speeds around 18–26 km/h. I've enabled the Traffic layer and centered the map there.`,
      flyTo: { center: target.center, zoom: 14 },
    };
  }
  if (lower.includes('fly to') || lower.includes('electronic city') || lower.includes('go to')) {
    const target = matchedDistrict ?? DISTRICTS.find((d) => d.id === 'electronic-city')!;
    return {
      text: `Flying to ${target.name}. This zone has an estimated population of ${target.population.toLocaleString('en-IN')} and a current AQI of ${target.aqi}.`,
      flyTo: { center: target.center, zoom: 14.5 },
    };
  }
  if (lower.includes('metro')) {
    return {
      text: `Highlighting Namma Metro lines and stations across the network. Purple and Green lines are shown with live station markers.`,
      flyTo: { center: [77.5905, 12.9794], zoom: 12.5 },
    };
  }
  if (lower.includes('flood')) {
    return {
      text: `Showing flood-prone zones based on historical waterlogging patterns. Silk Board, Baiyappanahalli, and Hebbal show the highest simulated risk this monsoon season.`,
      flyTo: { center: [77.6229, 12.9172], zoom: 12 },
    };
  }
  if (lower.includes('hospital')) {
    const target = matchedDistrict ?? DISTRICTS[0];
    return {
      text: `Displaying hospitals near ${target.name}. The nearest major facilities are highlighted on the map with red markers.`,
      flyTo: { center: target.center, zoom: 13.5 },
    };
  }
  if (matchedPOI) {
    return {
      text: `Here's ${matchedPOI.name}. Flying there now.`,
      flyTo: { center: matchedPOI.coordinates, zoom: 15 },
    };
  }

  return {
    text: `I've simulated a response for "${prompt}". Try asking about traffic, flooding, metro stations, hospitals, or a specific district to see the map react.`,
  };
}

export default function AIPanel() {
  const { aiPanelOpen, toggleAIPanel, chatMessages, addChatMessage, flyTo, setLayer, setHighlightMetro } =
    useTwinStore();
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const cards = useMemo(generateAICards, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [chatMessages, isThinking]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: text, timestamp: Date.now() };
    addChatMessage(userMsg);
    setInput('');
    setIsThinking(true);
    setShowChat(true);

    const lower = text.toLowerCase();
    if (lower.includes('traffic')) setLayer('traffic', true);
    if (lower.includes('metro')) {
      setLayer('metro', true);
      setHighlightMetro(true);
      setTimeout(() => setHighlightMetro(false), 3500);
    }
    if (lower.includes('flood')) setLayer('floodRisk', true);
    if (lower.includes('hospital')) setLayer('hospitals', true);

    setTimeout(() => {
      const reply = simulateAssistantReply(text);
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: reply.text,
        timestamp: Date.now(),
        flyTo: reply.flyTo,
      };
      addChatMessage(assistantMsg);
      if (reply.flyTo) flyTo(reply.flyTo);
      setIsThinking(false);
    }, 900 + Math.random() * 500);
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
      className="pointer-events-auto glass-panel-solid hud-scanline w-[380px] flex flex-col overflow-hidden"
      style={{ maxHeight: showChat ? '520px' : 'auto' }}
    >
      <div className="px-4 py-3 flex items-center gap-2 border-b border-glass">
        <div className="relative w-6 h-6 rounded-lg bg-pulse-cyan/15 flex items-center justify-center">
          <Sparkles size={13} className="text-pulse-cyan" />
          <span className="absolute inset-0 rounded-lg bg-pulse-cyan/40 animate-pulse-ring" />
        </div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-primary">AI Command Center</h2>
        <span className="ml-auto text-[10px] font-mono text-alert-green flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-alert-green" /> ONLINE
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
            animate={{ height: 320 }}
            exit={{ height: 0 }}
            className="overflow-y-auto px-4 py-3 flex flex-col gap-2.5"
          >
            {chatMessages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] px-3 py-2 rounded-2xl text-[13px] leading-snug ${
                  m.role === 'user'
                    ? 'bg-signal-blue/20 text-ink-primary self-end rounded-br-sm'
                    : 'bg-white/[0.04] text-ink-primary self-start rounded-bl-sm border border-glass'
                }`}
              >
                {m.content}
              </div>
            ))}
            {isThinking && (
              <div className="self-start flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/[0.04] border border-glass">
                <span className="w-1.5 h-1.5 rounded-full bg-pulse-cyan animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-pulse-cyan animate-bounce" style={{ animationDelay: '120ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-pulse-cyan animate-bounce" style={{ animationDelay: '240ms' }} />
              </div>
            )}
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
