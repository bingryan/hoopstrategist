import React, { useState, useEffect } from 'react';
import { Court } from './components/Court';
import { AIAssistant } from './components/AIAssistant';
import { Toast } from './components/Toast';
import {
  Tool,
  TeamColor,
  Stroke,
  PlayerToken,
  PlayerMovement,
  CourtType,
  SavedPlay,
  Language,
  CourtTheme,
  PlayerTheme,
  GameFormat,
} from './types';
import { getClassicPlays } from './utils/playTemplates';
import { translations } from './utils/i18n';
import { courtThemes, playerThemes } from './utils/themes';
import {
  PenTool,
  Move,
  RotateCcw,
  Trash2,
  Play,
  Pause,
  Undo2,
  Box,
  Fingerprint,
  FolderOpen,
  Save,
  X,
  Check,
  Languages,
  Menu,
  Palette,
  ArrowRight,
} from 'lucide-react';

const App: React.FC = () => {
  // 从 localStorage 读取用户设置
  const loadSetting = <T,>(key: string, defaultValue: T): T => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  };

  // State - 持久化的用户设置
  const [lang, setLang] = useState<Language>(() => loadSetting('hs_lang', 'zh'));
  const t = translations[lang];

  const [tool, setTool] = useState<Tool>(Tool.PEN);
  const [color, setColor] = useState<string>(TeamColor.WHITE);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [playerMovements, setPlayerMovements] = useState<PlayerMovement[]>([]);
  const [rotation, setRotation] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [courtType, setCourtType] = useState<CourtType>(() => loadSetting('hs_courtType', 'full'));
  const [is3D, setIs3D] = useState(() => loadSetting('hs_is3D', false));
  const [gameFormat, setGameFormat] = useState<GameFormat>(() =>
    loadSetting('hs_gameFormat', '5v5')
  );

  // Mode State - 创建模式 vs 播放模式
  const [isCreateMode, setIsCreateMode] = useState(true);

  // Theme State - 持久化
  const [courtTheme, setCourtTheme] = useState<CourtTheme>(() =>
    loadSetting('hs_courtTheme', 'beige')
  );
  const [playerTheme, setPlayerTheme] = useState<PlayerTheme>(() =>
    loadSetting('hs_playerTheme', 'gradient')
  );

  // Menu State
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Key to force Court remount on load
  const [courtKey, setCourtKey] = useState(0);

  // Fullscreen State
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Screen Orientation State
  const [isPortrait, setIsPortrait] = useState(
    typeof window !== 'undefined' && window.innerHeight > window.innerWidth
  );

  // Fullscreen Hint State - 首次访问显示提示
  const [showFullscreenHint, setShowFullscreenHint] = useState(() => {
    const hasSeenHint = localStorage.getItem('hs_fullscreen_hint_seen');
    return !hasSeenHint && isPortrait;
  });

  // Library State
  const [showLibrary, setShowLibrary] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [savedPlays, setSavedPlays] = useState<SavedPlay[]>([]);

  // Toast State
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  };

  // Initial Players Setup
  const getInitialPlayers = (type: CourtType, format: GameFormat): PlayerToken[] => {
    const playerCount = parseInt(format[0]); // Extract number from '3v3', '4v4', '5v5'

    if (type === 'half') {
      // Half court positions based on player count
      const halfCourtPositions = {
        3: {
          teamA: [
            { id: 'a1', x: 60, y: 50, label: '1' },
            { id: 'a2', x: 25, y: 75, label: '2' },
            { id: 'a3', x: 25, y: 25, label: '3' },
          ],
          teamB: [
            { id: 'b1', x: 50, y: 50, label: '1' },
            { id: 'b2', x: 35, y: 70, label: '2' },
            { id: 'b3', x: 35, y: 30, label: '3' },
          ],
        },
        4: {
          teamA: [
            { id: 'a1', x: 60, y: 50, label: '1' },
            { id: 'a2', x: 20, y: 85, label: '2' },
            { id: 'a3', x: 20, y: 15, label: '3' },
            { id: 'a4', x: 35, y: 50, label: '4' },
          ],
          teamB: [
            { id: 'b1', x: 50, y: 50, label: '1' },
            { id: 'b2', x: 30, y: 80, label: '2' },
            { id: 'b3', x: 30, y: 20, label: '3' },
            { id: 'b4', x: 40, y: 50, label: '4' },
          ],
        },
        5: {
          teamA: [
            { id: 'a1', x: 60, y: 50, label: '1' },
            { id: 'a2', x: 20, y: 85, label: '2' },
            { id: 'a3', x: 20, y: 15, label: '3' },
            { id: 'a4', x: 35, y: 70, label: '4' },
            { id: 'a5', x: 35, y: 30, label: '5' },
          ],
          teamB: [
            { id: 'b1', x: 50, y: 50, label: '1' },
            { id: 'b2', x: 30, y: 80, label: '2' },
            { id: 'b3', x: 30, y: 20, label: '3' },
            { id: 'b4', x: 40, y: 65, label: '4' },
            { id: 'b5', x: 40, y: 35, label: '5' },
          ],
        },
      };

      const positions = halfCourtPositions[playerCount as 3 | 4 | 5];
      return [
        ...positions.teamA.map((p) => ({ ...p, team: 'A' as const, color: 'red' })),
        ...positions.teamB.map((p) => ({ ...p, team: 'B' as const, color: 'blue' })),
      ];
    }

    // Full court positions based on player count
    const fullCourtPositions = {
      3: {
        teamA: [
          { id: 'a1', x: 40, y: 88, label: '1' },
          { id: 'a2', x: 50, y: 88, label: '2' },
          { id: 'a3', x: 60, y: 88, label: '3' },
        ],
        teamB: [
          { id: 'b1', x: 40, y: 12, label: '1' },
          { id: 'b2', x: 50, y: 12, label: '2' },
          { id: 'b3', x: 60, y: 12, label: '3' },
        ],
      },
      4: {
        teamA: [
          { id: 'a1', x: 35, y: 88, label: '1' },
          { id: 'a2', x: 45, y: 88, label: '2' },
          { id: 'a3', x: 55, y: 88, label: '3' },
          { id: 'a4', x: 65, y: 88, label: '4' },
        ],
        teamB: [
          { id: 'b1', x: 35, y: 12, label: '1' },
          { id: 'b2', x: 45, y: 12, label: '2' },
          { id: 'b3', x: 55, y: 12, label: '3' },
          { id: 'b4', x: 65, y: 12, label: '4' },
        ],
      },
      5: {
        teamA: [
          { id: 'a1', x: 30, y: 88, label: '1' },
          { id: 'a2', x: 40, y: 88, label: '2' },
          { id: 'a3', x: 50, y: 88, label: '3' },
          { id: 'a4', x: 60, y: 88, label: '4' },
          { id: 'a5', x: 70, y: 88, label: '5' },
        ],
        teamB: [
          { id: 'b1', x: 30, y: 12, label: '1' },
          { id: 'b2', x: 40, y: 12, label: '2' },
          { id: 'b3', x: 50, y: 12, label: '3' },
          { id: 'b4', x: 60, y: 12, label: '4' },
          { id: 'b5', x: 70, y: 12, label: '5' },
        ],
      },
    };

    const positions = fullCourtPositions[playerCount as 3 | 4 | 5];
    return [
      ...positions.teamA.map((p) => ({ ...p, team: 'A' as const, color: 'red' })),
      ...positions.teamB.map((p) => ({ ...p, team: 'B' as const, color: 'blue' })),
    ];
  };

  const [players, setPlayers] = useState<PlayerToken[]>(getInitialPlayers('full', '5v5'));

  // Init Load - Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('hs_saved_plays');
    if (stored) {
      setSavedPlays(JSON.parse(stored));
    }

    // Debug: Test plays on mount
    const testPlays = getClassicPlays();
    console.log('🎯 Total classic plays:', testPlays.length);
    const firstPlay = testPlays[0];
    console.log('🎯 First play:', firstPlay.name);
    console.log('🎯 First play strokes:', firstPlay.strokes?.length || 0);
    if (firstPlay.strokes && firstPlay.strokes.length > 0) {
      console.log('🎯 First stroke:', firstPlay.strokes[0]);
    }

    // 监听全屏变化
    const handleFullscreenChange = () => {
      const isNowFullscreen = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );
      setIsFullscreen(isNowFullscreen);

      // 全屏时持续隐藏地址栏
      if (isNowFullscreen) {
        setTimeout(() => {
          window.scrollTo(0, 1);
          setTimeout(() => window.scrollTo(0, 0), 10);
        }, 100);
      }
    };

    // 监听屏幕方向变化
    const handleOrientationChange = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
      // 方向变化时也尝试隐藏地址栏
      setTimeout(() => {
        window.scrollTo(0, 1);
        setTimeout(() => window.scrollTo(0, 0), 10);
      }, 100);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    window.addEventListener('resize', handleOrientationChange);
    window.addEventListener('orientationchange', handleOrientationChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
      window.removeEventListener('resize', handleOrientationChange);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  // 保存用户设置到 localStorage
  useEffect(() => {
    localStorage.setItem('hs_lang', JSON.stringify(lang));
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('hs_courtType', JSON.stringify(courtType));
  }, [courtType]);

  useEffect(() => {
    localStorage.setItem('hs_is3D', JSON.stringify(is3D));
  }, [is3D]);

  useEffect(() => {
    localStorage.setItem('hs_gameFormat', JSON.stringify(gameFormat));
  }, [gameFormat]);

  useEffect(() => {
    localStorage.setItem('hs_courtTheme', JSON.stringify(courtTheme));
  }, [courtTheme]);

  useEffect(() => {
    localStorage.setItem('hs_playerTheme', JSON.stringify(playerTheme));
  }, [playerTheme]);

  // 移动端全屏优化 - 持续隐藏浏览器 UI
  useEffect(() => {
    if (!isFullscreen) return;

    let hideUIInterval: NodeJS.Timeout;

    // 持续尝试隐藏地址栏和工具栏
    const hideAddressBar = () => {
      window.scrollTo(0, 1);
      setTimeout(() => window.scrollTo(0, 0), 10);
    };

    // 立即执行一次
    hideAddressBar();

    // 每隔一段时间执行一次（处理用户滚动等情况）
    hideUIInterval = setInterval(hideAddressBar, 1000);

    // 监听触摸事件，触摸后也尝试隐藏
    const handleTouch = () => {
      setTimeout(hideAddressBar, 100);
    };

    document.addEventListener('touchstart', handleTouch);
    document.addEventListener('touchend', handleTouch);

    return () => {
      clearInterval(hideUIInterval);
      document.removeEventListener('touchstart', handleTouch);
      document.removeEventListener('touchend', handleTouch);
    };
  }, [isFullscreen]);

  // 全屏切换函数
  const toggleFullscreen = async () => {
    // 关闭提示
    if (showFullscreenHint) {
      setShowFullscreenHint(false);
      localStorage.setItem('hs_fullscreen_hint_seen', 'true');
    }

    try {
      if (!document.fullscreenElement && !(document as any).webkitFullscreenElement) {
        const elem = document.documentElement;

        // 先滚动到顶部，隐藏地址栏
        window.scrollTo(0, 1);
        setTimeout(() => window.scrollTo(0, 0), 0);

        // 尝试不同的全屏 API（兼容性）
        const fullscreenOptions = {
          navigationUI: 'hide' as any, // 隐藏导航栏
        };

        if (elem.requestFullscreen) {
          await elem.requestFullscreen(fullscreenOptions);
        } else if ((elem as any).webkitRequestFullscreen) {
          // Safari & Chrome iOS
          await (elem as any).webkitRequestFullscreen();
        } else if ((elem as any).webkitEnterFullscreen) {
          // 某些移动浏览器
          await (elem as any).webkitEnterFullscreen();
        } else if ((elem as any).mozRequestFullScreen) {
          // Firefox
          await (elem as any).mozRequestFullScreen();
        } else if ((elem as any).msRequestFullscreen) {
          // IE/Edge
          await (elem as any).msRequestFullscreen();
        }

        // 进入全屏后，再次尝试隐藏地址栏
        setTimeout(() => {
          window.scrollTo(0, 1);
          setTimeout(() => window.scrollTo(0, 0), 10);
        }, 100);

        // 等待全屏生效后再锁定方向
        setTimeout(async () => {
          // 移动端：尝试锁定横屏
          if (screen.orientation && (screen.orientation as any).lock) {
            try {
              await (screen.orientation as any).lock('landscape-primary');
              console.log('✅ Screen locked to landscape-primary');
            } catch (e) {
              console.log('⚠️ Screen orientation lock failed:', e);
              // 尝试备用方案
              try {
                await (screen.orientation as any).lock('landscape');
                console.log('✅ Screen locked to landscape');
              } catch (e2) {
                console.log('⚠️ Landscape lock not supported');
                // 如果锁定失败，提示用户手动旋转
                if (isPortrait) {
                  setTimeout(() => {
                    showToast(
                      lang === 'zh'
                        ? '请手动旋转设备到横屏以获得最佳体验 🔄'
                        : 'Please rotate your device to landscape for best experience 🔄',
                      'info'
                    );
                  }, 500);
                }
              }
            }
          } else if (isPortrait) {
            // 如果不支持方向锁定API，提示用户
            setTimeout(() => {
              showToast(
                lang === 'zh'
                  ? '请手动旋转设备到横屏以获得最佳体验 🔄'
                  : 'Please rotate your device to landscape for best experience 🔄',
                'info'
              );
            }, 500);
          }
        }, 100);
      } else {
        // 退出全屏
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        } else if ((document as any).webkitCancelFullScreen) {
          await (document as any).webkitCancelFullScreen();
        } else if ((document as any).mozCancelFullScreen) {
          await (document as any).mozCancelFullScreen();
        } else if ((document as any).msExitFullscreen) {
          await (document as any).msExitFullscreen();
        }

        // 解锁屏幕方向
        if (screen.orientation && (screen.orientation as any).unlock) {
          try {
            (screen.orientation as any).unlock();
            console.log('✅ Screen orientation unlocked');
          } catch (e) {
            console.log('⚠️ Screen unlock failed:', e);
          }
        }
      }
    } catch (err) {
      console.error('❌ Fullscreen error:', err);
      // 给用户友好的提示
      showToast(
        lang === 'zh'
          ? '全屏功能可能不被支持。请尝试：\n1. 手动旋转设备到横屏\n2. 使用浏览器菜单的全屏功能\n3. 在浏览器设置中允许全屏权限'
          : 'Fullscreen may not be supported. Try:\n1. Manually rotate device to landscape\n2. Use browser menu fullscreen\n3. Allow fullscreen in browser settings',
        'error'
      );
    }
  };

  // Handlers
  const clearBoard = () => {
    if (window.confirm(t.confirm.clear)) {
      setStrokes([]);
      setPlayerMovements([]);
      setPlayers(getInitialPlayers(courtType, gameFormat));
      setRotation(0);
      setIsPlaying(false);
      setIsCreateMode(true); // 重置后进入创建模式
      setIsMenuOpen(false);
    }
  };

  const undoLastStroke = () => {
    const lastStroke = strokes[strokes.length - 1];
    const lastMove = playerMovements[playerMovements.length - 1];

    if (!lastStroke && !lastMove) return;

    if (lastStroke && (!lastMove || lastStroke.createdAt > lastMove.createdAt)) {
      setStrokes((prev) => prev.slice(0, -1));
    } else {
      setPlayerMovements((prev) => prev.slice(0, -1));
    }
  };

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSavePlay = () => {
    if (!saveName.trim()) return;

    const newPlay: SavedPlay = {
      id: crypto.randomUUID(),
      name: saveName,
      type: 'user',
      courtType,
      players,
      strokes,
      playerMovements,
      ballPasses: [],
      createdAt: Date.now(),
    };

    const updatedPlays = [...savedPlays, newPlay];
    setSavedPlays(updatedPlays);
    localStorage.setItem('hs_saved_plays', JSON.stringify(updatedPlays));

    setShowSaveModal(false);
    setSaveName('');
    setIsMenuOpen(false);
    showToast(t.confirm.saved, 'success');
  };

  const handleLoadPlay = (play: SavedPlay) => {
    console.log('=== handleLoadPlay called ===');
    console.log('Play name:', play.name);
    console.log('Play strokes count:', play.strokes?.length || 0);

    // If there is unsaved work, confirm before loading
    if (strokes.length > 0 || playerMovements.length > 0) {
      // For a better UX in this demo, we skip the confirm if it's just a quick switch
    }

    // 1. Stop Playback immediately
    setIsPlaying(false);

    // 2. Calculate Time Offsets to make the tactic play NOW
    const now = Date.now();
    const allTimes = [
      ...play.strokes.flatMap((s) => s.points.map((p) => p.timestamp)),
      ...play.playerMovements.flatMap((m) => m.path.map((p) => p.timestamp)),
    ];

    // Use 0 as default start if no points exist, to sync with 'now'
    const originalStart = allTimes.length > 0 ? Math.min(...allTimes) : play.createdAt || 0;
    const timeOffset = now - originalStart;

    const newStrokes = play.strokes.map((s) => ({
      ...s,
      createdAt: s.createdAt + timeOffset,
      points: s.points.map((p) => ({
        ...p,
        timestamp: p.timestamp + timeOffset,
      })),
    }));

    // Debug: Log strokes
    console.log('Loading play:', play.name);
    console.log('Original strokes:', play.strokes.length);
    console.log('New strokes:', newStrokes.length);
    if (newStrokes.length > 0) {
      console.log('First stroke:', newStrokes[0]);
    }

    const newMovements = play.playerMovements.map((m) => ({
      ...m,
      createdAt: m.createdAt + timeOffset,
      path: m.path.map((p) => ({ ...p, timestamp: p.timestamp + timeOffset })),
    }));

    // 3. Batch Update State
    setCourtType(play.courtType);
    setPlayers(play.players);
    setStrokes(newStrokes);
    setPlayerMovements(newMovements);
    setRotation(0);
    setShowLibrary(false);
    setIsMenuOpen(false);
    setIsCreateMode(false); // 加载战术后进入播放模式

    // 4. Force Court Remount
    setCourtKey((prev) => prev + 1);

    // 5. Start Playback (Delayed to allow DOM/State to settle)
    setTimeout(() => {
      setIsPlaying(true);
    }, 100);
  };

  const deleteSavedPlay = (id: string) => {
    if (!window.confirm(t.confirm.delete)) return;
    const updated = savedPlays.filter((p) => p.id !== id);
    setSavedPlays(updated);
    localStorage.setItem('hs_saved_plays', JSON.stringify(updated));
  };

  // 保存AI战术
  const handleSaveStrategy = (strategy: any) => {
    if (!strategy) return;

    const newPlay: SavedPlay = {
      id: `ai-strategy-${Date.now()}`,
      name: strategy.title || 'AI 战术',
      strokes: [],
      playerMovements: [],
      players: getInitialPlayers(courtType, gameFormat),
      courtType,
      gameFormat,
      timestamp: Date.now(),
      // 保存战术的元数据
      metadata: {
        description: strategy.description,
        steps: strategy.steps,
        playerMoves: strategy.playerMoves,
        ballPasses: strategy.ballPasses,
      },
    };

    const updated = [newPlay, ...savedPlays];
    setSavedPlays(updated);
    localStorage.setItem('hoopstrategist_plays', JSON.stringify(updated));

    // 显示保存成功提示
    showToast(
      lang === 'zh'
        ? `✅ 战术 "${strategy.title}" 已保存！`
        : `✅ Strategy "${strategy.title}" saved!`,
      'success'
    );
  };

  // 应用AI战术建议
  const handleApplyStrategy = (strategy: any) => {
    if (!strategy.playerMoves) return;

    // 1. 先重置面板 - 清除之前的绘制和移动
    setStrokes([]);
    setPlayerMovements([]);
    setIsPlaying(false);

    // 2. 重置球员位置到初始状态
    setPlayers(getInitialPlayers(courtType, gameFormat));

    // 3. 等待状态更新后再开始新的演示
    setTimeout(() => {
      const now = Date.now();

      // 获取重置后的球员位置
      const resetPlayers = getInitialPlayers(courtType, gameFormat);

      // 创建球员移动动画
      const newMovements: PlayerMovement[] = strategy.playerMoves.map(
        (move: any, index: number) => ({
          id: `ai-move-${now}-${index}`,
          playerId: move.playerId,
          path: [
            {
              x: resetPlayers.find((p) => p.id === move.playerId)?.x || 50,
              y: resetPlayers.find((p) => p.id === move.playerId)?.y || 50,
              timestamp: now,
            },
            {
              x: move.toX,
              y: move.toY,
              timestamp: now + 2000, // 2秒动画
            },
          ],
          createdAt: now,
        })
      );

      // 创建传球路径（虚线箭头）
      const newStrokes: Stroke[] = [];
      if (strategy.ballPasses && Array.isArray(strategy.ballPasses)) {
        strategy.ballPasses.forEach((pass: any, index: number) => {
          const fromPlayer = resetPlayers.find((p) => p.id === pass.fromPlayer);
          const toPlayer = resetPlayers.find((p) => p.id === pass.toPlayer);

          if (fromPlayer && toPlayer) {
            // 计算传球的时间点（根据sequence）
            const passDelay = (pass.sequence || index + 1) * 500; // 每次传球间隔500ms
            const passTime = now + passDelay;

            // 创建传球路径（虚线箭头）
            const passStroke: Stroke = {
              id: `ai-pass-${now}-${index}`,
              points: [
                { x: fromPlayer.x, y: fromPlayer.y, timestamp: passTime },
                { x: toPlayer.x, y: toPlayer.y, timestamp: passTime + 300 }, // 传球动画300ms
              ],
              color: '#fbbf24', // 黄色表示传球
              width: 3,
              createdAt: passTime,
              isArrow: true,
              isDashed: true, // 虚线表示传球
            };

            newStrokes.push(passStroke);
          }
        });
      }

      setPlayerMovements(newMovements);
      if (newStrokes.length > 0) {
        setStrokes(newStrokes);
      }
      setIsCreateMode(false);

      // 4. 延迟启动播放，确保状态已更新
      setTimeout(() => setIsPlaying(true), 150);
    }, 100);
  };

  return (
    <div className="relative h-screen w-screen bg-zinc-900 text-zinc-100 overflow-hidden flex flex-col">
      {/* Floating Menu Toggle */}
      <button
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="absolute top-4 left-4 z-50 p-4 bg-zinc-800/90 backdrop-blur-md text-white rounded-full shadow-xl border border-zinc-700 hover:bg-zinc-700 transition active:scale-95 touch-manipulation"
      >
        {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      {/* Collapsible Control Panel (Dropdown) */}
      {isMenuOpen && (
        <div className="absolute top-20 left-4 right-4 md:right-auto z-40 bg-zinc-900/95 backdrop-blur-xl border border-zinc-700/50 rounded-2xl shadow-2xl p-4 flex flex-col gap-5 md:w-72 animate-in fade-in slide-in-from-left-5 duration-200 max-h-[85vh] overflow-y-auto touch-manipulation">
          {/* Section: Tools */}
          <div>
            <h3 className="text-[10px] uppercase font-bold text-zinc-500 mb-2 tracking-wider">
              Tools
            </h3>
            <div className="grid grid-cols-4 gap-2 bg-zinc-800/50 p-2 rounded-xl">
              <button
                onClick={() => setTool(Tool.POINTER)}
                disabled={is3D}
                className={`flex flex-col items-center gap-1 p-2 rounded-lg transition touch-manipulation ${
                  tool === Tool.POINTER
                    ? 'bg-zinc-700 text-blue-400 shadow-sm'
                    : 'text-zinc-400 active:text-white'
                } ${is3D ? 'opacity-30' : ''}`}
                title={t.tools.pointer}
              >
                <Move size={20} className="md:w-5 md:h-5" />
                <span className="text-[9px] font-medium whitespace-nowrap">{t.tools.pointer}</span>
              </button>
              <button
                onClick={() => setTool(Tool.MOVE_PLAYER)}
                disabled={is3D}
                className={`flex flex-col items-center gap-1 p-2 rounded-lg transition touch-manipulation ${
                  tool === Tool.MOVE_PLAYER
                    ? 'bg-zinc-700 text-blue-400 shadow-sm'
                    : 'text-zinc-400 active:text-white'
                } ${is3D ? 'opacity-30' : ''}`}
                title={t.tools.move}
              >
                <Fingerprint size={20} className="md:w-5 md:h-5" />
                <span className="text-[9px] font-medium whitespace-nowrap">{t.tools.move}</span>
              </button>
              <button
                onClick={() => setTool(Tool.PEN)}
                disabled={is3D}
                className={`flex flex-col items-center gap-1 p-2 rounded-lg transition touch-manipulation ${
                  tool === Tool.PEN
                    ? 'bg-zinc-700 text-blue-400 shadow-sm'
                    : 'text-zinc-400 active:text-white'
                } ${is3D ? 'opacity-30' : ''}`}
                title={t.tools.pen}
              >
                <PenTool size={20} className="md:w-5 md:h-5" />
                <span className="text-[9px] font-medium whitespace-nowrap">{t.tools.pen}</span>
              </button>
              <button
                onClick={() => setTool(Tool.ARROW)}
                disabled={is3D}
                className={`flex flex-col items-center gap-1 p-2 rounded-lg transition touch-manipulation ${
                  tool === Tool.ARROW
                    ? 'bg-zinc-700 text-blue-400 shadow-sm'
                    : 'text-zinc-400 active:text-white'
                } ${is3D ? 'opacity-30' : ''}`}
                title={t.tools.arrow}
              >
                <ArrowRight size={20} className="md:w-5 md:h-5" />
                <span className="text-[9px] font-medium whitespace-nowrap">{t.tools.arrow}</span>
              </button>
            </div>
          </div>

          {/* Section: Colors */}
          <div>
            <h3 className="text-[10px] uppercase font-bold text-zinc-500 mb-2 tracking-wider">
              Colors
            </h3>
            <div className="grid grid-cols-7 gap-2 md:gap-2 bg-zinc-800/50 p-3 rounded-xl">
              {[
                TeamColor.WHITE,
                TeamColor.BLACK,
                TeamColor.RED,
                TeamColor.ORANGE,
                TeamColor.YELLOW,
                TeamColor.GREEN,
                TeamColor.LIME,
                TeamColor.CYAN,
                TeamColor.BLUE,
                TeamColor.INDIGO,
                TeamColor.PURPLE,
                TeamColor.PINK,
                TeamColor.TEAL,
                TeamColor.GRAY,
              ].map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-9 h-9 md:w-7 md:h-7 rounded-full border-2 transition-transform touch-manipulation ${
                    color === c
                      ? 'border-white scale-110 shadow-lg ring-2 ring-white/30'
                      : 'border-zinc-600 active:scale-105 active:border-zinc-400'
                  }`}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
          </div>

          {/* Section: Board Settings */}
          <div>
            <h3 className="text-[10px] uppercase font-bold text-zinc-500 mb-2 tracking-wider">
              Board
            </h3>
            <div className="space-y-2">
              {/* Court Type */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setCourtType('full');
                    setPlayers(getInitialPlayers('full', gameFormat));
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition border border-zinc-700 ${
                    courtType === 'full'
                      ? 'bg-zinc-700 text-white'
                      : 'bg-zinc-800/50 text-zinc-400 hover:text-white'
                  }`}
                >
                  {t.tools.fullCourt}
                </button>
                <button
                  onClick={() => {
                    setCourtType('half');
                    setPlayers(getInitialPlayers('half', gameFormat));
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition border border-zinc-700 ${
                    courtType === 'half'
                      ? 'bg-zinc-700 text-white'
                      : 'bg-zinc-800/50 text-zinc-400 hover:text-white'
                  }`}
                >
                  {t.tools.halfCourt}
                </button>
              </div>

              {/* Game Format */}
              <div>
                <p className="text-[9px] text-zinc-400 mb-1.5">
                  {lang === 'zh' ? '对战形式' : 'Game Format'}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(['3v3', '4v4', '5v5'] as const).map((format) => (
                    <button
                      key={format}
                      onClick={() => {
                        setGameFormat(format);
                        setPlayers(getInitialPlayers(courtType, format));
                      }}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition border border-zinc-700 ${
                        gameFormat === format
                          ? 'bg-zinc-700 text-white'
                          : 'bg-zinc-800/50 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {format}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3D and Rotate */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setIs3D(!is3D)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition border border-zinc-700 flex items-center justify-center gap-2 ${
                    is3D
                      ? 'bg-blue-600 text-white border-blue-500'
                      : 'bg-zinc-800/50 text-zinc-400 hover:text-white'
                  }`}
                >
                  <Box size={14} /> {t.tools['3d']}
                </button>
                <button
                  onClick={() => setRotation((r) => r - 90)}
                  className="px-3 py-2 rounded-lg text-xs font-medium bg-zinc-800/50 text-zinc-400 hover:text-white border border-zinc-700 transition flex items-center justify-center gap-2"
                >
                  <RotateCcw size={14} /> {t.tools.rotate}
                </button>
              </div>
            </div>
          </div>

          {/* Section: Themes */}
          <div>
            <h3 className="text-[10px] uppercase font-bold text-zinc-500 mb-2 tracking-wider flex items-center gap-2">
              <Palette size={12} /> Themes
            </h3>

            {/* Court Theme */}
            <div className="mb-3">
              <p className="text-[9px] text-zinc-400 mb-1.5">Court Floor</p>
              <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                {(
                  [
                    'beige',
                    'teal',
                    'lime',
                    'blue',
                    'green',
                    'red',
                    'classic',
                    'maple',
                    'oak',
                    'parquet',
                    'bamboo',
                    'walnut',
                    'lakers',
                    'rockets',
                    'warriors',
                    'celtics',
                  ] as const
                ).map((theme) => (
                  <button
                    key={theme}
                    onClick={() => setCourtTheme(theme)}
                    className={`px-2 py-1.5 rounded text-[10px] font-medium transition border ${
                      courtTheme === theme
                        ? 'bg-zinc-700 text-white border-blue-500'
                        : 'bg-zinc-800/50 text-zinc-400 hover:text-white border-zinc-700'
                    }`}
                  >
                    {theme.charAt(0).toUpperCase() + theme.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Player Theme */}
            <div>
              <p className="text-[9px] text-zinc-400 mb-1.5">Player Style</p>
              <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">
                {(
                  [
                    'gradient',
                    'flat',
                    'neon',
                    'minimal',
                    'metallic',
                    'glass',
                    'retro',
                    'cartoon',
                  ] as const
                ).map((theme) => (
                  <button
                    key={theme}
                    onClick={() => setPlayerTheme(theme)}
                    className={`px-2 py-1.5 rounded text-[10px] font-medium transition border ${
                      playerTheme === theme
                        ? 'bg-zinc-700 text-white border-blue-500'
                        : 'bg-zinc-800/50 text-zinc-400 hover:text-white border-zinc-700'
                    }`}
                  >
                    {theme.charAt(0).toUpperCase() + theme.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section: Actions */}
          <div>
            <h3 className="text-[10px] uppercase font-bold text-zinc-500 mb-2 tracking-wider">
              Actions
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => setShowLibrary(true)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-800/50 hover:bg-zinc-700 text-zinc-300 hover:text-white transition touch-manipulation"
              >
                <FolderOpen size={18} /> {t.tools.library}
              </button>
              <button
                onClick={() => setShowSaveModal(true)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-800/50 hover:bg-zinc-700 text-zinc-300 hover:text-white transition touch-manipulation"
              >
                <Save size={18} /> {t.tools.save}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={undoLastStroke}
                  className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-zinc-800/50 hover:bg-zinc-700 text-zinc-300 hover:text-white transition touch-manipulation"
                >
                  <Undo2 size={18} /> <span className="text-xs">{t.tools.undo}</span>
                </button>
                <button
                  onClick={clearBoard}
                  className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-red-900/20 hover:bg-red-900/40 text-red-400 hover:text-red-300 border border-red-900/30 transition touch-manipulation"
                >
                  <Trash2 size={18} /> <span className="text-xs">{t.tools.clear}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Footer: Lang */}
          <div className="pt-4 border-t border-zinc-800 flex justify-between items-center">
            <button
              onClick={() => setLang((l) => (l === 'en' ? 'zh' : 'en'))}
              className="flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white transition"
            >
              <Languages size={16} /> {t.tools.lang}
            </button>
            <span className="text-[10px] text-zinc-600 font-mono">v1.0</span>
          </div>
        </div>
      )}

      {/* Top Controls - 根据模式显示不同按钮 - 手机端优化 */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
        <div className="bg-zinc-900/90 backdrop-blur-md rounded-full px-4 md:px-6 py-3 md:py-2.5 flex items-center gap-2 md:gap-3 border border-zinc-700 shadow-2xl transition-all touch-manipulation">
          {isCreateMode ? (
            // 创建模式：显示保存和重置按钮
            <>
              <button
                onClick={() => {
                  if (strokes.length === 0 && playerMovements.length === 0) return;
                  setIsCreateMode(false);
                  setTimeout(() => setIsPlaying(true), 100);
                }}
                disabled={strokes.length === 0 && playerMovements.length === 0}
                className="flex items-center gap-2 text-sm md:text-sm font-bold text-white active:text-blue-400 transition whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation p-1"
              >
                <Play size={20} className="fill-current md:w-[18px] md:h-[18px]" />
                <span className="hidden sm:inline">{lang === 'zh' ? '演示战术' : 'Preview'}</span>
                <span className="sm:hidden">{lang === 'zh' ? '演示' : 'Preview'}</span>
              </button>
              <div className="w-px h-6 bg-zinc-700"></div>
              <button
                onClick={() => setShowSaveModal(true)}
                disabled={strokes.length === 0 && playerMovements.length === 0}
                className="flex items-center gap-2 text-sm md:text-sm font-bold text-white active:text-green-400 transition whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation p-1"
              >
                <Save size={20} className="md:w-[18px] md:h-[18px]" />
                <span className="hidden sm:inline">{lang === 'zh' ? '保存战术' : 'Save'}</span>
                <span className="sm:hidden">{lang === 'zh' ? '保存' : 'Save'}</span>
              </button>
              <div className="w-px h-6 bg-zinc-700"></div>
              <button
                onClick={clearBoard}
                className="flex items-center gap-2 text-sm md:text-sm font-bold text-white active:text-red-400 transition whitespace-nowrap touch-manipulation p-1"
              >
                <RotateCcw size={20} className="md:w-[18px] md:h-[18px]" />
                <span className="hidden sm:inline">{lang === 'zh' ? '重置' : 'Reset'}</span>
                <span className="sm:hidden">{lang === 'zh' ? '重置' : 'Reset'}</span>
              </button>
            </>
          ) : (
            // 播放模式：显示播放按钮和返回创建按钮
            <>
              <button
                onClick={togglePlayback}
                className="flex items-center gap-2 text-sm md:text-sm font-bold text-white active:text-blue-400 transition whitespace-nowrap touch-manipulation p-1"
              >
                {isPlaying ? (
                  <Pause size={20} className="fill-current md:w-[18px] md:h-[18px]" />
                ) : (
                  <Play size={20} className="fill-current md:w-[18px] md:h-[18px]" />
                )}
                {isPlaying ? t.playback.pause : t.playback.play}
              </button>
              {isPlaying && (
                <div className="flex items-center gap-2 border-l border-zinc-700 pl-3">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                  </span>
                  <span className="text-xs font-mono text-green-400 hidden sm:inline">
                    {t.playback.realtime}
                  </span>
                </div>
              )}
              <div className="w-px h-6 bg-zinc-700"></div>
              <button
                onClick={() => {
                  setIsPlaying(false);
                  setIsCreateMode(true);
                }}
                className="flex items-center gap-2 text-sm md:text-sm font-bold text-white active:text-yellow-400 transition whitespace-nowrap touch-manipulation p-1"
              >
                <PenTool size={20} className="md:w-[18px] md:h-[18px]" />
                <span className="hidden sm:inline">{lang === 'zh' ? '继续编辑' : 'Edit'}</span>
                <span className="sm:hidden">{lang === 'zh' ? '编辑' : 'Edit'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Fullscreen Button - Top Right - 手机端优化 */}
      <button
        onClick={toggleFullscreen}
        className={`absolute top-4 right-4 z-30 p-4 md:p-3 rounded-full shadow-xl border transition-all touch-manipulation ${
          isFullscreen
            ? 'bg-green-600 border-green-500 text-white scale-110 animate-pulse'
            : 'bg-zinc-800/90 backdrop-blur-md border-zinc-700 text-white active:bg-zinc-700 active:scale-95'
        }`}
        title={
          isFullscreen
            ? lang === 'zh'
              ? '退出全屏'
              : 'Exit Fullscreen'
            : lang === 'zh'
            ? '全屏横屏'
            : 'Fullscreen'
        }
      >
        <span className="text-xl md:text-base">{isFullscreen ? '✕' : '⛶'}</span>
      </button>

      {/* Portrait Mode Hint - 竖屏提示 - 手机端优化 */}
      {isPortrait && !isFullscreen && (
        <div className="absolute bottom-6 left-4 right-4 z-30 pointer-events-none">
          <div className="bg-orange-600/95 backdrop-blur-md rounded-2xl px-4 py-3 flex flex-col items-center justify-center gap-2 border-2 border-orange-500 shadow-2xl animate-pulse">
            <div className="flex items-center gap-2">
              <span className="text-2xl">📱</span>
              <span className="text-sm md:text-base font-bold text-white text-center">
                {lang === 'zh' ? '建议横屏使用' : 'Rotate device'}
              </span>
              <span className="text-2xl">🔄</span>
            </div>
            <button
              onClick={toggleFullscreen}
              className="mt-1 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold text-white pointer-events-auto active:scale-95 transition"
            >
              {lang === 'zh' ? '点击全屏横屏 ⛶' : 'Tap for Fullscreen ⛶'}
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area - Full Screen No Padding */}
      <main className="flex-1 relative flex items-center justify-center overflow-hidden perspective-container bg-zinc-900">
        {/* Floating Quick Toolbar - Left Side */}
        {!isMenuOpen && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-2">
            {/* Tools */}
            <div className="bg-zinc-900/95 backdrop-blur-xl border border-zinc-700/50 rounded-2xl shadow-2xl p-2 flex flex-col gap-2">
              <button
                onClick={() => setTool(Tool.POINTER)}
                disabled={is3D}
                className={`p-3 rounded-xl transition flex items-center justify-center touch-manipulation ${
                  tool === Tool.POINTER
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-zinc-800/50 text-zinc-400 hover:text-white hover:bg-zinc-700'
                } ${is3D ? 'opacity-30 cursor-not-allowed' : ''}`}
                title={t.tools.pointer}
              >
                <Move size={24} />
              </button>
              <button
                onClick={() => setTool(Tool.MOVE_PLAYER)}
                disabled={is3D}
                className={`p-3 rounded-xl transition flex items-center justify-center touch-manipulation ${
                  tool === Tool.MOVE_PLAYER
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-zinc-800/50 text-zinc-400 hover:text-white hover:bg-zinc-700'
                } ${is3D ? 'opacity-30 cursor-not-allowed' : ''}`}
                title={t.tools.move}
              >
                <Fingerprint size={24} />
              </button>
              <button
                onClick={() => setTool(Tool.PEN)}
                disabled={is3D}
                className={`p-3 rounded-xl transition flex items-center justify-center touch-manipulation ${
                  tool === Tool.PEN
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-zinc-800/50 text-zinc-400 hover:text-white hover:bg-zinc-700'
                } ${is3D ? 'opacity-30 cursor-not-allowed' : ''}`}
                title={t.tools.pen}
              >
                <PenTool size={24} />
              </button>
              <button
                onClick={() => setTool(Tool.ARROW)}
                disabled={is3D}
                className={`p-3 rounded-xl transition flex items-center justify-center touch-manipulation ${
                  tool === Tool.ARROW
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-zinc-800/50 text-zinc-400 hover:text-white hover:bg-zinc-700'
                } ${is3D ? 'opacity-30 cursor-not-allowed' : ''}`}
                title={t.tools.arrow}
              >
                <ArrowRight size={24} />
              </button>
            </div>

            {/* Quick Actions */}
            <div className="bg-zinc-900/95 backdrop-blur-xl border border-zinc-700/50 rounded-2xl shadow-2xl p-2 flex flex-col gap-2">
              <button
                onClick={undoLastStroke}
                className="p-3 rounded-xl transition flex items-center justify-center touch-manipulation bg-zinc-800/50 text-zinc-400 hover:text-white hover:bg-zinc-700"
                title={t.tools.undo}
              >
                <Undo2 size={24} />
              </button>
              <button
                onClick={clearBoard}
                className="p-3 rounded-xl transition flex items-center justify-center touch-manipulation bg-red-900/20 hover:bg-red-900/40 text-red-400 hover:text-red-300 border border-red-900/30"
                title={t.tools.clear}
              >
                <Trash2 size={24} />
              </button>
            </div>
          </div>
        )}

        {/* Court Container - Responsive */}
        <div className="relative w-full h-full flex items-center justify-center p-2">
          <div
            className={`
                    relative shadow-2xl
                    ${
                      isPortrait
                        ? courtType === 'full'
                          ? 'w-full aspect-[2/1]'
                          : 'w-full aspect-[1.1/1]'
                        : 'w-full h-full'
                    }
                    ${is3D ? 'transform-3d rotate-x-20 scale-90' : ''}
                `}
            style={{
              transformStyle: 'preserve-3d',
              transform: is3D
                ? `perspective(1000px) rotateX(35deg) scale(0.9) rotateZ(${rotation}deg)`
                : undefined,
              maxWidth: isPortrait ? '100%' : undefined,
              maxHeight: isPortrait ? undefined : '100%',
            }}
          >
            {/* Side texture for 3D effect */}
            {is3D && (
              <div
                className="absolute inset-0 bg-[#8b5e34] translate-z-[-10px] rounded-lg"
                style={{ transform: 'translateZ(-10px) scale(1.01)' }}
              ></div>
            )}

            <Court
              key={courtKey}
              tool={tool}
              color={color}
              strokes={strokes}
              setStrokes={setStrokes}
              players={players}
              setPlayers={setPlayers}
              playerMovements={playerMovements}
              setPlayerMovements={setPlayerMovements}
              rotation={is3D ? 0 : rotation}
              isPlaying={isPlaying}
              onFinishPlayback={() => setIsPlaying(false)}
              courtType={courtType}
              is3D={is3D}
              courtTheme={courtThemes[courtTheme]}
              playerTheme={playerThemes[playerTheme]}
            />
          </div>
        </div>
      </main>

      {/* Library Modal */}
      {showLibrary && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-zinc-900 w-full max-w-4xl rounded-2xl border border-zinc-800 shadow-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <FolderOpen className="text-blue-500" /> {t.library.title}
              </h2>
              <button
                onClick={() => setShowLibrary(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Classic Plays */}
              <section>
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">
                  {t.library.classicSection}
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {getClassicPlays().map((play) => (
                    <button
                      key={play.id}
                      onClick={() => handleLoadPlay(play)}
                      className="bg-zinc-800 hover:bg-zinc-700 p-3 rounded-xl border border-zinc-700 hover:border-blue-500/50 transition text-left group flex flex-col h-full"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            play.courtType === 'full' ? 'bg-green-500' : 'bg-orange-500'
                          }`}
                        ></div>
                        <span className="text-[10px] text-zinc-500 uppercase">
                          {play.courtType === 'full' ? t.tools.fullCourt : t.tools.halfCourt}
                        </span>
                      </div>
                      <div className="font-bold text-white group-hover:text-blue-400 text-sm mb-1">
                        {play.name}
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-auto line-clamp-2 opacity-70">
                        {t.library.clickToLoad}
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Saved Plays */}
              <section>
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center justify-between">
                  <span>{t.library.savedSection}</span>
                  <span className="text-[10px] bg-zinc-800 px-2 py-1 rounded">
                    {savedPlays.length}
                  </span>
                </h3>
                {savedPlays.length === 0 ? (
                  <div className="text-zinc-600 italic text-sm p-4 border border-dashed border-zinc-800 rounded-lg">
                    {t.library.empty}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {savedPlays.map((play) => (
                      <div
                        key={play.id}
                        className="bg-zinc-800 p-4 rounded-xl border border-zinc-700 flex justify-between items-center group"
                      >
                        <button
                          onClick={() => handleLoadPlay(play)}
                          className="flex-1 text-left hover:text-blue-400 transition"
                        >
                          <div className="font-bold">{play.name}</div>
                          <div className="text-xs text-zinc-500">
                            {new Date(play.createdAt).toLocaleDateString()}
                          </div>
                        </button>
                        <button
                          onClick={() => deleteSavedPlay(play.id)}
                          className="p-2 text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-zinc-900 w-full max-w-md rounded-2xl border border-zinc-800 shadow-2xl p-6 animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold mb-4">{t.saveModal.title}</h2>
            <input
              autoFocus
              type="text"
              placeholder={t.saveModal.placeholder}
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white mb-6 focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowSaveModal(false)}
                className="px-4 py-2 rounded-lg text-zinc-400 hover:text-white"
              >
                {t.saveModal.cancel}
              </button>
              <button
                onClick={handleSavePlay}
                disabled={!saveName.trim()}
                className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg text-white font-medium flex items-center gap-2 disabled:opacity-50"
              >
                <Check size={18} /> {t.saveModal.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Hint Modal - 首次访问提示 */}
      {showFullscreenHint && isPortrait && (
        <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-6 backdrop-blur-md">
          <div className="bg-gradient-to-br from-zinc-900 to-zinc-800 w-full max-w-sm rounded-3xl border-2 border-orange-500/50 shadow-2xl p-6 animate-in zoom-in-95 duration-300">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4 animate-bounce">📱🔄</div>
              <h2 className="text-2xl font-bold mb-2 text-white">
                {lang === 'zh' ? '横屏体验更佳' : 'Better in Landscape'}
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {lang === 'zh'
                  ? '篮球战术板建议使用横屏模式，点击下方按钮进入全屏横屏模式'
                  : 'Basketball tactics board works best in landscape mode. Tap below for fullscreen'}
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={toggleFullscreen}
                className="w-full bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 px-6 py-4 rounded-xl text-white font-bold text-lg flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all"
              >
                <span className="text-2xl">⛶</span>
                {lang === 'zh' ? '进入全屏横屏' : 'Enter Fullscreen'}
              </button>

              <button
                onClick={() => {
                  setShowFullscreenHint(false);
                  localStorage.setItem('hs_fullscreen_hint_seen', 'true');
                }}
                className="w-full bg-zinc-800 hover:bg-zinc-700 px-6 py-3 rounded-xl text-zinc-300 hover:text-white font-medium transition"
              >
                {lang === 'zh' ? '稍后再说' : 'Maybe Later'}
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-zinc-700">
              <p className="text-xs text-zinc-500 text-center">
                {lang === 'zh'
                  ? '💡 提示：如果全屏后仍是竖屏，请手动旋转设备'
                  : '💡 Tip: If still portrait after fullscreen, rotate device manually'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* AI 战术助手 */}
      <AIAssistant
        players={players}
        lang={lang}
        courtType={courtType}
        onApplyStrategy={handleApplyStrategy}
        onSaveStrategy={handleSaveStrategy}
      />

      {/* Toast 通知 */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default App;
