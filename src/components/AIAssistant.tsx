import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Sparkles, Play, Zap, TrendingUp, Shield, Loader2, Save } from 'lucide-react';
import { PlayerToken, Language, CourtType } from '../types';

interface AIAssistantProps {
  players: PlayerToken[];
  lang: Language;
  courtType: CourtType;
  onApplyStrategy?: (strategy: Strategy) => void;
  onSaveStrategy?: (strategy: Strategy) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  strategies?: Strategy[];
  timestamp: number;
}

interface Strategy {
  id: string;
  title: string;
  description: string;
  steps: string[];
  playerMoves?: Array<{
    playerId: string;
    toX: number;
    toY: number;
  }>;
  ballPasses?: Array<{
    fromPlayer: string;
    toPlayer: string;
    sequence: number;
  }>;
}

interface AIResponse {
  analysis: string;
  strategies: Strategy[];
}

const translations = {
  zh: {
    title: 'AI 战术助手',
    subtitle: '智能分析 · 专业建议',
    placeholder: '描述当前局势，获取战术建议...',
    send: '发送',
    thinking: 'AI 正在分析...',
    applyStrategy: '演示',
    saveStrategy: '保存',
    example1: '根据当前站位，给红色方提供进攻战略',
    example2: '如何突破蓝色方的防守？',
    example3: '推荐一个快速反击战术',
    error: '请求失败，请重试',
    welcome: '你好！我是你的篮球战术助手',
    welcomeDesc: '告诉我场上的情况，我会为你提供专业的战术建议',
    strategyCount: '个战术方案',
    newChat: '新对话',
  },
  en: {
    title: 'AI Tactics Assistant',
    subtitle: 'Smart Analysis · Pro Advice',
    placeholder: 'Describe the situation for tactical advice...',
    send: 'Send',
    thinking: 'AI analyzing...',
    applyStrategy: 'Demo',
    saveStrategy: 'Save',
    example1: 'Provide offensive strategy for red team',
    example2: 'How to break blue team defense?',
    example3: 'Recommend a fast break tactic',
    error: 'Request failed, please retry',
    welcome: "Hello! I'm your basketball tactics assistant",
    welcomeDesc: "Tell me about the situation and I'll provide professional tactical advice",
    strategyCount: 'strategies',
    newChat: 'New Chat',
  },
};

const strategyIcons = {
  offense: <TrendingUp size={14} className="text-orange-400" />,
  defense: <Shield size={14} className="text-blue-400" />,
  fast: <Zap size={14} className="text-yellow-400" />,
};

export const AIAssistant: React.FC<AIAssistantProps> = ({
  players,
  lang,
  courtType,
  onApplyStrategy,
  onSaveStrategy,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const t = translations[lang];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          players: players.map((p) => ({
            id: p.id,
            team: p.team,
            label: p.label,
            x: p.x,
            y: p.y,
          })),
          courtType,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: AIResponse = await response.json();

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.analysis,
        strategies: data.strategies,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error('AI request failed:', err);

      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ ${t.error}: ${err.message || 'Unknown error'}`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExampleClick = (example: string) => {
    setInput(example);
    inputRef.current?.focus();
  };

  const handleNewChat = () => {
    setMessages([]);
    setInput('');
  };

  const getStrategyIcon = (title: string) => {
    if (title.includes('进攻') || title.includes('offense') || title.includes('attack')) {
      return strategyIcons.offense;
    }
    if (title.includes('防守') || title.includes('defense')) {
      return strategyIcons.defense;
    }
    if (title.includes('快') || title.includes('fast')) {
      return strategyIcons.fast;
    }
    return strategyIcons.offense;
  };

  return (
    <>
      {/* 浮动按钮 - 优化动画 */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 group"
          title={t.title}
        >
          <div className="relative">
            {/* 外圈光晕 */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity animate-pulse"></div>

            {/* 主按钮 */}
            <div className="relative p-4 bg-gradient-to-br from-purple-600 via-purple-500 to-blue-600 text-white rounded-full shadow-2xl hover:scale-110 transition-all duration-300 active:scale-95 touch-manipulation">
              <Sparkles size={16} className="drop-shadow-lg" />

              {/* 在线指示器 */}
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500 border-2 border-white"></span>
              </span>
            </div>
          </div>
        </button>
      )}

      {/* AI助手面板 - 优化布局和动画 */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-40 w-[420px] max-w-[calc(100vw-3rem)] h-[680px] max-h-[calc(100vh-6rem)] bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 backdrop-blur-xl border border-zinc-700/50 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300">
          {/* 头部 - 优化渐变和布局 */}
          <div className="relative">
            {/* 背景渐变 */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/30 via-blue-600/30 to-purple-600/30 animate-gradient"></div>

            {/* 内容 */}
            <div className="relative flex items-center justify-between p-5 border-b border-zinc-700/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl shadow-lg">
                  <Sparkles size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">{t.title}</h3>
                  <p className="text-xs text-zinc-400">{t.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {messages.length > 0 && (
                  <button
                    onClick={handleNewChat}
                    className="p-2 hover:bg-zinc-800 rounded-lg transition text-zinc-400 hover:text-white text-xs"
                    title={t.newChat}
                  >
                    {t.newChat}
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-zinc-800 rounded-lg transition text-zinc-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* 消息区域 - 优化滚动和间距 */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
            {messages.length === 0 && (
              <div className="text-center py-12 space-y-6">
                {/* 欢迎动画 */}
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full blur-2xl opacity-30 animate-pulse"></div>
                  <div className="relative text-6xl">🏀</div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-lg font-bold text-white">{t.welcome}</h4>
                  <p className="text-sm text-zinc-400 max-w-xs mx-auto">{t.welcomeDesc}</p>
                </div>

                {/* 示例问题 - 优化样式 */}
                <div className="space-y-2 pt-4">
                  {[t.example1, t.example2, t.example3].map((example, i) => (
                    <button
                      key={i}
                      onClick={() => handleExampleClick(example)}
                      className="w-full text-left px-4 py-3 bg-gradient-to-r from-zinc-800/50 to-zinc-800/30 hover:from-zinc-800 hover:to-zinc-700 rounded-xl text-sm text-zinc-300 hover:text-white transition-all border border-zinc-700/50 hover:border-zinc-600 group"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-purple-400 group-hover:scale-110 transition-transform">
                          💡
                        </span>
                        <span className="flex-1">{example}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, index) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                } animate-in fade-in slide-in-from-bottom-2 duration-300`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/20'
                      : 'bg-zinc-800/80 text-zinc-100 border border-zinc-700/50 backdrop-blur-sm'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                  {/* 战术建议卡片 - 优化设计 */}
                  {msg.strategies && msg.strategies.length > 0 && (
                    <div className="mt-4 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-zinc-400 pb-2 border-b border-zinc-700/50">
                        <Sparkles size={12} className="text-purple-400" />
                        <span>
                          {msg.strategies.length} {t.strategyCount}
                        </span>
                      </div>

                      {msg.strategies.map((strategy, idx) => (
                        <div
                          key={strategy.id}
                          className="bg-gradient-to-br from-zinc-900/90 to-zinc-800/90 rounded-xl p-4 border border-zinc-700/50 hover:border-purple-500/30 transition-all group"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2 flex-1">
                              {getStrategyIcon(strategy.title)}
                              <h4 className="font-bold text-sm text-purple-400 group-hover:text-purple-300 transition-colors">
                                {strategy.title}
                              </h4>
                            </div>
                            <div className="flex items-center gap-2">
                              {onApplyStrategy && strategy.playerMoves && (
                                <button
                                  onClick={() => onApplyStrategy(strategy)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-600/20 to-blue-600/20 hover:from-purple-600/40 hover:to-blue-600/40 rounded-lg text-xs text-purple-300 hover:text-purple-200 transition-all border border-purple-500/20 hover:border-purple-500/40 hover:scale-105"
                                  title={t.applyStrategy}
                                >
                                  <Play size={12} />
                                  <span>{t.applyStrategy}</span>
                                </button>
                              )}
                              {onSaveStrategy && (
                                <button
                                  onClick={() => onSaveStrategy(strategy)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-green-600/20 to-emerald-600/20 hover:from-green-600/40 hover:to-emerald-600/40 rounded-lg text-xs text-green-300 hover:text-green-200 transition-all border border-green-500/20 hover:border-green-500/40 hover:scale-105"
                                  title={t.saveStrategy}
                                >
                                  <Save size={12} />
                                  <span>{t.saveStrategy}</span>
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-xs text-zinc-400 mb-3 leading-relaxed">
                            {strategy.description}
                          </p>

                          <div className="space-y-2 bg-zinc-900/50 rounded-lg p-3 border border-zinc-700/30">
                            {strategy.steps.map((step, i) => (
                              <div
                                key={i}
                                className="text-xs text-zinc-300 flex items-start gap-2 group/step"
                              >
                                <span className="text-purple-500 font-mono mt-0.5 group-hover/step:scale-110 transition-transform">
                                  {i + 1}.
                                </span>
                                <span className="flex-1">{step}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-zinc-800/80 rounded-2xl px-4 py-3 border border-zinc-700/50 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <Loader2 size={16} className="text-purple-400 animate-spin" />
                    <span className="text-sm text-zinc-400">{t.thinking}</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* 输入区域 - 优化设计 */}
          <div className="p-4 border-t border-zinc-700/50 bg-zinc-900/50 backdrop-blur-sm">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder={t.placeholder}
                className="flex-1 bg-zinc-800/80 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="px-5 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:from-zinc-700 disabled:to-zinc-700 disabled:cursor-not-allowed text-white rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 hover:scale-105 active:scale-95 shadow-lg hover:shadow-purple-500/20"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
