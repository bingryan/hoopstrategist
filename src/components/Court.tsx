import React, { useRef, useEffect, useState } from 'react';
import { Tool, Stroke, PlayerToken, PlayerMovement, CourtType } from '../types';

interface CourtTheme {
  name: string;
  background: string;
  border: string;
  hideLines?: boolean;
}

interface PlayerTheme {
  name: string;
  teamA: {
    background: string;
    border: string;
    shadow: string;
  };
  teamB: {
    background: string;
    border: string;
    shadow: string;
  };
}

interface CourtProps {
  tool: Tool;
  color: string;
  strokes: Stroke[];
  setStrokes: React.Dispatch<React.SetStateAction<Stroke[]>>;
  players: PlayerToken[];
  setPlayers: React.Dispatch<React.SetStateAction<PlayerToken[]>>;
  playerMovements: PlayerMovement[];
  setPlayerMovements: React.Dispatch<React.SetStateAction<PlayerMovement[]>>;
  rotation: number;
  isPlaying: boolean;
  onFinishPlayback: () => void;
  courtType: CourtType;
  is3D: boolean;
  courtTheme: CourtTheme;
  playerTheme: PlayerTheme;
}

export const Court: React.FC<CourtProps> = ({
  tool,
  color,
  strokes,
  setStrokes,
  players,
  setPlayers,
  playerMovements,
  setPlayerMovements,
  rotation,
  isPlaying,
  onFinishPlayback,
  courtType,
  is3D,
  courtTheme,
  playerTheme,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Active Pointers Map: pointerId -> playerId
  const [activePointers, setActivePointers] = useState<Map<number, string>>(new Map());
  // Active Movements Map: playerId -> PlayerMovement (being recorded)
  const [activeMovements, setActiveMovements] = useState<Map<string, PlayerMovement>>(new Map());
  // Active Stroke (Single user only for drawing)
  const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null);
  // Active/Selected Player for highlighting
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null);

  // Playback state
  const [animatedPlayers, setAnimatedPlayers] = useState<PlayerToken[]>(players);

  // Helper to get coordinates relative to canvas (0-100%)
  const getRelativeCoords = (e: React.PointerEvent | PointerEvent) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  // Helper for absolute pixel coords for canvas drawing
  const getCanvasCoords = (e: React.PointerEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  // --- INPUT HANDLERS (Pointer Events for Mouse & Touch) ---

  const handlePointerDown = (e: React.PointerEvent, targetPlayerId?: string) => {
    if (isPlaying || is3D) return;

    // Capture pointer to ensure we get move/up events even if cursor leaves div
    e.currentTarget.setPointerCapture(e.pointerId);

    // 1. DRAWING (Pen or Arrow)
    if ((tool === Tool.PEN || tool === Tool.ARROW) && !targetPlayerId) {
      const { x, y } = getCanvasCoords(e);
      const newStroke: Stroke = {
        id: crypto.randomUUID(),
        points: [{ x, y, timestamp: Date.now() }],
        color: color,
        width: 3,
        createdAt: Date.now(),
        isArrow: tool === Tool.ARROW,
      };
      setCurrentStroke(newStroke);
    }

    // 2. MOVING PLAYERS (Record movement path)
    if (tool === Tool.MOVE_PLAYER && targetPlayerId) {
      e.stopPropagation(); // Prevent creating a stroke if we clicked a player
      setActivePlayerId(targetPlayerId); // Highlight selected player

      // Start recording player movement
      const player = players.find((p) => p.id === targetPlayerId);
      if (player) {
        const { x, y } = getRelativeCoords(e);
        const newMovement: PlayerMovement = {
          id: crypto.randomUUID(),
          playerId: targetPlayerId,
          path: [{ x: player.x, y: player.y, timestamp: Date.now() }],
          createdAt: Date.now(),
        };
        setActiveMovements((prev) => new Map(prev).set(targetPlayerId, newMovement));
        setActivePointers((prev) => new Map(prev).set(e.pointerId, targetPlayerId));
      }
    }

    // 3. POINTER TOOL - Move player position
    if (tool === Tool.POINTER && targetPlayerId) {
      e.stopPropagation();
      setActivePlayerId(targetPlayerId); // Highlight selected player
      setActivePointers((prev) => new Map(prev).set(e.pointerId, targetPlayerId));
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isPlaying || is3D) return;
    e.preventDefault();

    // 1. DRAWING (Pen or Arrow)
    if (currentStroke && (tool === Tool.PEN || tool === Tool.ARROW)) {
      const { x, y } = getCanvasCoords(e);
      setCurrentStroke((prev) =>
        prev
          ? {
              ...prev,
              points: [...prev.points, { x, y, timestamp: Date.now() }],
            }
          : null
      );
    }

    // 2. MOVE_PLAYER TOOL - Record movement path
    const playerId = activePointers.get(e.pointerId);
    if (playerId && tool === Tool.MOVE_PLAYER) {
      const { x, y } = getRelativeCoords(e);
      // Update movement path
      setActiveMovements((prev) => {
        const movement = prev.get(playerId);
        if (movement) {
          const updated = new Map(prev);
          updated.set(playerId, {
            ...movement,
            path: [...movement.path, { x, y, timestamp: Date.now() }],
          });
          return updated;
        }
        return prev;
      });
      // Update visual position
      setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, x, y } : p)));
    }

    // 3. POINTER TOOL - Move player position
    if (playerId && tool === Tool.POINTER) {
      const { x, y } = getRelativeCoords(e);
      // Update Visual Position
      setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, x, y } : p)));
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    // Clear active player highlight
    setActivePlayerId(null);

    // 1. END DRAWING
    if (currentStroke) {
      setStrokes((prev) => [...prev, currentStroke]);
      setCurrentStroke(null);
    }

    // 2. END MOVE_PLAYER TOOL (save movement)
    const playerId = activePointers.get(e.pointerId);
    if (playerId && tool === Tool.MOVE_PLAYER) {
      const movement = activeMovements.get(playerId);
      if (movement && movement.path.length > 1) {
        setPlayerMovements((prev) => [...prev, movement]);
      }
      setActiveMovements((prev) => {
        const newMap = new Map(prev);
        newMap.delete(playerId);
        return newMap;
      });
      setActivePointers((prev) => {
        const newMap = new Map(prev);
        newMap.delete(e.pointerId);
        return newMap;
      });
    }

    // 3. END POINTER TOOL (moving player)
    if (playerId && tool === Tool.POINTER) {
      setActivePointers((prev) => {
        const newMap = new Map(prev);
        newMap.delete(e.pointerId);
        return newMap;
      });
    }

    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // --- RENDER LOOP (Static & Playback) ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Canvas Resize Logic
    const parent = canvas.parentElement;
    if (parent) {
      // Match resolution to visual size
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }

    let animationFrameId: number;
    let playbackStartRef: number | null = null;

    // Calculate earliest event time to sync playback
    const allStartTimes = [
      ...strokes.map((s) => s.createdAt),
      ...playerMovements.map((m) => m.createdAt),
    ].filter((t): t is number => typeof t === 'number');

    // If we have data, start from the data time. If not, use Date.now() so sim doesn't end immediately
    const globalStartTime = allStartTimes.length > 0 ? Math.min(...allStartTimes) : Date.now();
    const globalEndTime =
      allStartTimes.length > 0
        ? Math.max(
            ...strokes.map((s) => s.points[s.points.length - 1]?.timestamp || 0),
            ...playerMovements.map((m) => m.path[m.path.length - 1]?.timestamp || 0)
          )
        : Date.now();

    const render = (timestamp: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Helper to convert percentage coordinates (0-100) to pixel coordinates
      const percentToPixel = (point: { x: number; y: number }) => {
        // If coordinates are already in pixel range (> 100), return as-is
        if (point.x > 100 || point.y > 100) {
          return point;
        }
        // Otherwise convert from percentage to pixels
        return {
          x: (point.x / 100) * canvas.width,
          y: (point.y / 100) * canvas.height,
        };
      };

      const drawPath = (
        points: { x: number; y: number }[],
        color: string,
        width: number,
        handDrawn: boolean = true,
        isDashed: boolean = false
      ) => {
        if (points.length < 2) return;
        const pixelPoints = points.map(percentToPixel);

        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // 设置虚线样式
        if (isDashed) {
          ctx.setLineDash([10, 5]); // 虚线：10px 实线，5px 间隔
        } else {
          ctx.setLineDash([]); // 实线
        }

        if (handDrawn && pixelPoints.length > 2) {
          // Hand-drawn style using quadratic curves with slight randomness
          ctx.moveTo(pixelPoints[0].x, pixelPoints[0].y);

          for (let i = 1; i < pixelPoints.length - 1; i++) {
            const xc = (pixelPoints[i].x + pixelPoints[i + 1].x) / 2;
            const yc = (pixelPoints[i].y + pixelPoints[i + 1].y) / 2;

            // Add slight wobble for hand-drawn effect
            const wobble = 0.5;
            const wobbleX = (Math.random() - 0.5) * wobble;
            const wobbleY = (Math.random() - 0.5) * wobble;

            ctx.quadraticCurveTo(pixelPoints[i].x + wobbleX, pixelPoints[i].y + wobbleY, xc, yc);
          }

          // Draw last segment
          const last = pixelPoints[pixelPoints.length - 1];
          const secondLast = pixelPoints[pixelPoints.length - 2];
          ctx.quadraticCurveTo(secondLast.x, secondLast.y, last.x, last.y);
        } else {
          // Simple straight lines
          ctx.moveTo(pixelPoints[0].x, pixelPoints[0].y);
          for (let i = 1; i < pixelPoints.length; i++) {
            ctx.lineTo(pixelPoints[i].x, pixelPoints[i].y);
          }
        }

        ctx.stroke();
        ctx.setLineDash([]); // 重置虚线样式
      };

      const drawArrow = (
        points: { x: number; y: number }[],
        color: string,
        width: number,
        handDrawn: boolean = true,
        isDashed: boolean = false
      ) => {
        if (points.length < 2) return;

        // Convert to pixel coordinates
        const pixelPoints = points.map(percentToPixel);

        // Draw the line with hand-drawn effect
        drawPath(points, color, width, handDrawn, isDashed);

        // Draw arrowhead at the end (use pixel coordinates)
        const lastPoint = pixelPoints[pixelPoints.length - 1];
        const secondLastPoint = pixelPoints[pixelPoints.length - 2];

        const angle = Math.atan2(lastPoint.y - secondLastPoint.y, lastPoint.x - secondLastPoint.x);

        const arrowLength = width * 4.5;
        const arrowAngle = Math.PI / 7; // Slightly wider arrow

        // Add slight wobble to arrowhead for hand-drawn effect
        const wobble = handDrawn ? 0.8 : 0;
        const wobble1 = (Math.random() - 0.5) * wobble;
        const wobble2 = (Math.random() - 0.5) * wobble;

        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(
          lastPoint.x - arrowLength * Math.cos(angle - arrowAngle) + wobble1,
          lastPoint.y - arrowLength * Math.sin(angle - arrowAngle) + wobble1
        );
        ctx.lineTo(
          lastPoint.x - arrowLength * Math.cos(angle + arrowAngle) + wobble2,
          lastPoint.y - arrowLength * Math.sin(angle + arrowAngle) + wobble2
        );
        ctx.closePath();
        ctx.fill();
      };

      if (isPlaying) {
        if (playbackStartRef === null) {
          playbackStartRef = timestamp;
          console.log('Playback started. Total strokes:', strokes.length);
          strokes.forEach((s, i) => {
            console.log(`Stroke ${i}:`, {
              isArrow: s.isArrow,
              points: s.points.length,
              color: s.color,
              firstPoint: s.points[0],
              lastPoint: s.points[s.points.length - 1],
            });
          });
        }
        const elapsed = timestamp - playbackStartRef;

        // Current Virtual Time of the simulation
        const currentSimTime = globalStartTime + elapsed;
        let stillPlaying = false;

        // 1. Render Strokes
        strokes.forEach((stroke) => {
          const visiblePoints = stroke.points.filter((p) => p.timestamp <= currentSimTime);

          if (visiblePoints.length > 0) {
            if (stroke.isArrow) {
              drawArrow(visiblePoints, stroke.color, stroke.width, true, stroke.isDashed);
            } else {
              drawPath(visiblePoints, stroke.color, stroke.width, true, stroke.isDashed);
            }
          }

          // Check if this stroke is still "active" or in the future
          if (
            stroke.points.length > 0 &&
            stroke.points[stroke.points.length - 1].timestamp > currentSimTime
          ) {
            stillPlaying = true;
          }
        });

        // 1.5. Render Player Movement Arrows
        playerMovements.forEach((movement) => {
          if (movement.path.length < 2) return;

          // Get the player to use their color
          const player = players.find((p) => p.id === movement.playerId);
          // 将 'red' 和 'blue' 字符串转换为实际的颜色值
          let movementColor = '#ffffff';
          if (player) {
            if (player.team === 'A') {
              movementColor = '#ef4444'; // 红色 (red-500)
            } else if (player.team === 'B') {
              movementColor = '#3b82f6'; // 蓝色 (blue-500)
            }
          }

          // Filter visible points based on current time
          const visiblePoints = movement.path.filter((p) => p.timestamp <= currentSimTime);

          if (visiblePoints.length > 1) {
            // Convert percentage coordinates to pixel coordinates for drawing
            const pixelPoints = visiblePoints.map((p) => ({
              x: (p.x / 100) * canvas.width,
              y: (p.y / 100) * canvas.height,
            }));

            // Draw movement path as arrow
            drawArrow(pixelPoints, movementColor, 5, true);
          }

          // Check if movement is still active
          if (
            movement.path.length > 0 &&
            movement.path[movement.path.length - 1].timestamp > currentSimTime
          ) {
            stillPlaying = true;
          }
        });

        // 2. Render Players
        const nextPlayers = players.map((originalPlayer) => {
          const playerMovs = playerMovements.filter((m) => m.playerId === originalPlayer.id);
          playerMovs.sort((a, b) => a.createdAt - b.createdAt);

          let activePos = { x: originalPlayer.x, y: originalPlayer.y };

          if (playerMovs.length > 0) {
            // If sim hasn't reached the first move yet, stay at start of first move
            if (playerMovs[0].path.length > 0 && currentSimTime < playerMovs[0].path[0].timestamp) {
              activePos = playerMovs[0].path[0];
              stillPlaying = true;
            } else {
              let found = false;
              for (const mov of playerMovs) {
                if (mov.path.length < 1) continue;
                const start = mov.path[0].timestamp;
                const end = mov.path[mov.path.length - 1].timestamp;

                if (currentSimTime >= start && currentSimTime <= end) {
                  for (let i = 0; i < mov.path.length - 1; i++) {
                    if (
                      currentSimTime >= mov.path[i].timestamp &&
                      currentSimTime <= mov.path[i + 1].timestamp
                    ) {
                      const p1 = mov.path[i];
                      const p2 = mov.path[i + 1];
                      const range = p2.timestamp - p1.timestamp;
                      const t = (currentSimTime - p1.timestamp) / (range || 1);
                      activePos = {
                        x: p1.x + (p2.x - p1.x) * t,
                        y: p1.y + (p2.y - p1.y) * t,
                      };
                      break;
                    }
                  }
                  found = true;
                  stillPlaying = true;
                  break;
                }
              }

              if (!found) {
                // If not in a current move, check if we finished one
                const finishedMovs = playerMovs.filter(
                  (m) => m.path.length > 0 && m.path[m.path.length - 1].timestamp < currentSimTime
                );
                if (finishedMovs.length > 0) {
                  const last = finishedMovs[finishedMovs.length - 1];
                  activePos = last.path[last.path.length - 1];
                }

                const futureMovs = playerMovs.filter(
                  (m) => m.path.length > 0 && m.path[0].timestamp > currentSimTime
                );
                if (futureMovs.length > 0) stillPlaying = true;
              }
            }
          }
          return { ...originalPlayer, x: activePos.x, y: activePos.y };
        });
        setAnimatedPlayers(nextPlayers);

        // Auto-Stop Logic (with 2s min buffer)
        const safeEndTime = Math.max(globalEndTime, globalStartTime + 2000);

        if (currentSimTime > safeEndTime + 1000) {
          onFinishPlayback();
        }

        animationFrameId = requestAnimationFrame(render);
      } else {
        // Static Render
        strokes.forEach((s) => {
          if (s.isArrow) {
            drawArrow(s.points, s.color, s.width, true, s.isDashed);
          } else {
            drawPath(s.points, s.color, s.width, true, s.isDashed);
          }
        });
        if (currentStroke) {
          if (currentStroke.isArrow) {
            drawArrow(
              currentStroke.points,
              currentStroke.color,
              currentStroke.width,
              true,
              currentStroke.isDashed
            );
          } else {
            drawPath(
              currentStroke.points,
              currentStroke.color,
              currentStroke.width,
              true,
              currentStroke.isDashed
            );
          }
        }
        setAnimatedPlayers(players); // Reset visual players to static positions
        playbackStartRef = null;
      }
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [strokes, currentStroke, isPlaying, players, playerMovements]);

  const displayPlayers = isPlaying ? animatedPlayers : players;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden rounded-lg select-none border-4 transition-all duration-300"
      style={{
        backgroundImage: courtTheme.background,
        borderColor: courtTheme.border,
        transform: !is3D ? `rotate(${rotation}deg)` : undefined,
        transition:
          'transform 0.5s ease-in-out, background-image 0.3s ease-in-out, border-color 0.3s ease-in-out',
        touchAction: 'none',
      }}
      onPointerDown={(e) => handlePointerDown(e)}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Court Markings - Hide for certain themes */}
      {!courtTheme.hideLines && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-90"
          viewBox={courtType === 'full' ? '0 0 100 50' : '0 0 50 47'}
          preserveAspectRatio="none"
        >
          <g
            transform={
              courtType === 'full'
                ? 'translate(50, 25) scale(0.9) translate(-50, -25)'
                : 'translate(25, 23.5) scale(0.9) translate(-25, -23.5)'
            }
          >
            {courtType === 'full' && (
              <>
                <rect
                  x="0"
                  y="0"
                  width="100"
                  height="50"
                  fill="none"
                  stroke="white"
                  strokeWidth="0.5"
                />
                <line x1="50" y1="0" x2="50" y2="50" stroke="white" strokeWidth="0.5" />
                <circle cx="50" cy="25" r="6" stroke="white" strokeWidth="0.5" fill="transparent" />
                <rect
                  x="0"
                  y="17"
                  width="19"
                  height="16"
                  stroke="white"
                  strokeWidth="0.5"
                  fill="rgba(30, 58, 138, 0.3)"
                />
                <circle cx="19" cy="25" r="6" stroke="white" strokeWidth="0.5" fill="transparent" />
                <path
                  d="M 0 3 L 5.5 3 A 23.75 23.75 0 0 1 5.5 47 L 0 47"
                  stroke="white"
                  strokeWidth="0.5"
                  fill="transparent"
                />
                <path
                  d="M 4 22 A 4 4 0 0 1 4 28"
                  stroke="white"
                  strokeWidth="0.5"
                  fill="transparent"
                />
                <circle
                  cx="5.25"
                  cy="25"
                  r="0.75"
                  stroke="#ea580c"
                  strokeWidth="0.5"
                  fill="transparent"
                />
                <line x1="4" y1="22" x2="4" y2="28" stroke="#ea580c" strokeWidth="0.2" />
                <rect
                  x="81"
                  y="17"
                  width="19"
                  height="16"
                  stroke="white"
                  strokeWidth="0.5"
                  fill="rgba(30, 58, 138, 0.3)"
                />
                <circle cx="81" cy="25" r="6" stroke="white" strokeWidth="0.5" fill="transparent" />
                <path
                  d="M 100 3 L 94.5 3 A 23.75 23.75 0 0 0 94.5 47 L 100 47"
                  stroke="white"
                  strokeWidth="0.5"
                  fill="transparent"
                />
                <path
                  d="M 96 22 A 4 4 0 0 0 96 28"
                  stroke="white"
                  strokeWidth="0.5"
                  fill="transparent"
                />
                <circle
                  cx="94.75"
                  cy="25"
                  r="0.75"
                  stroke="#ea580c"
                  strokeWidth="0.5"
                  fill="transparent"
                />
                <line x1="96" y1="22" x2="96" y2="28" stroke="#ea580c" strokeWidth="0.2" />
              </>
            )}
            {courtType === 'half' && (
              <>
                <rect
                  x="0"
                  y="0"
                  width="50"
                  height="47"
                  stroke="white"
                  strokeWidth="0.5"
                  fill="transparent"
                />
                <rect
                  x="0"
                  y="15.5"
                  width="19"
                  height="16"
                  stroke="white"
                  strokeWidth="0.5"
                  fill="rgba(30, 58, 138, 0.3)"
                />
                <circle
                  cx="19"
                  cy="23.5"
                  r="6"
                  stroke="white"
                  strokeWidth="0.5"
                  fill="transparent"
                />
                <path
                  d="M 19 17.5 A 6 6 0 0 1 19 29.5"
                  stroke="white"
                  strokeWidth="0.5"
                  strokeDasharray="1,1"
                  fill="transparent"
                />
                <path
                  d="M 0 1.5 L 5.5 1.5 A 23.75 23.75 0 0 1 5.5 45.5 L 0 45.5"
                  stroke="white"
                  strokeWidth="0.5"
                  fill="transparent"
                />
                <circle
                  cx="5.25"
                  cy="23.5"
                  r="0.75"
                  stroke="#ea580c"
                  strokeWidth="0.5"
                  fill="transparent"
                />
                <line x1="4" y1="20.5" x2="4" y2="26.5" stroke="#ea580c" strokeWidth="0.2" />
                <line x1="47" y1="0" x2="47" y2="47" stroke="white" strokeWidth="0.5" />
                <circle
                  cx="47"
                  cy="23.5"
                  r="6"
                  stroke="white"
                  strokeWidth="0.5"
                  fill="transparent"
                />
              </>
            )}
          </g>
        </svg>
      )}

      {/* Drawing Canvas */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full touch-none ${
          tool === Tool.PEN && !is3D ? 'cursor-crosshair' : 'cursor-default'
        }`}
        style={{ pointerEvents: 'none' }}
      />

      {/* Players Layer - THEMED with Enhanced 3D */}
      {displayPlayers.map((player) => {
        const theme = player.team === 'A' ? playerTheme.teamA : playerTheme.teamB;
        const textColor =
          playerTheme.name === 'minimal'
            ? player.team === 'A'
              ? 'text-black'
              : 'text-white'
            : 'text-white';

        return (
          <div
            key={player.id}
            className={`
              absolute w-10 h-10 -ml-5 -mt-5 rounded-full flex items-center justify-center
              font-black text-sm cursor-grab active:cursor-grabbing touch-none
              border-[3px] ${textColor}
              ${is3D ? 'transform-preserve-3d' : ''}
              ${activePlayerId === player.id ? 'z-50 scale-110' : 'z-10'}
              transition-all duration-150 ease-out
            `}
            style={{
              left: `${player.x}%`,
              top: `${player.y}%`,
              background: theme.background,
              borderColor: activePlayerId === player.id ? '#ffffff' : theme.border,
              boxShadow:
                activePlayerId === player.id
                  ? `0 0 0 4px rgba(255,255,255,0.5), 0 0 20px rgba(255,255,255,0.8), ${theme.shadow.replace(
                      /_/g,
                      ' '
                    )}, 0 8px 16px rgba(0,0,0,0.4)`
                  : is3D
                  ? `${theme.shadow.replace(
                      /_/g,
                      ' '
                    )}, 0 6px 12px rgba(0,0,0,0.4), inset 0 -2px 4px rgba(0,0,0,0.3)`
                  : `${theme.shadow.replace(
                      /_/g,
                      ' '
                    )}, 0 4px 8px rgba(0,0,0,0.3), inset 0 -1px 3px rgba(0,0,0,0.2)`,
              transform: is3D
                ? 'rotateX(-35deg) translateY(-8px) translateZ(4px)'
                : 'translateZ(2px)',
              transformStyle: 'preserve-3d',
              willChange: 'transform, box-shadow',
            }}
            onPointerDown={(e) => handlePointerDown(e, player.id)}
          >
            {/* Bottom shadow/base */}
            <div
              className="absolute inset-0 rounded-full opacity-40"
              style={{
                background: `radial-gradient(circle at 50% 70%, rgba(0,0,0,0.4) 0%, transparent 70%)`,
                transform: 'translateZ(-1px) scale(1.1)',
                filter: 'blur(2px)',
              }}
            ></div>

            {/* Main sphere with lighting */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4) 0%, transparent 50%)`,
                transform: 'translateZ(1px)',
              }}
            ></div>

            {/* Number label */}
            <span
              className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)] relative z-10 font-extrabold"
              style={{
                textShadow: '0 1px 2px rgba(0,0,0,0.8), 0 0 4px rgba(255,255,255,0.3)',
                transform: 'translateZ(2px)',
              }}
            >
              {player.label}
            </span>

            {/* Top highlight */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 35% 25%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.2) 30%, transparent 60%)',
                transform: 'translateZ(3px)',
              }}
            ></div>

            {/* 3D Thickness/Depth Effect */}
            {is3D && (
              <div
                className="absolute top-full left-0 w-full h-2 rounded-b-full opacity-60"
                style={{
                  background: `linear-gradient(to bottom, ${theme.background}, rgba(0,0,0,0.5))`,
                  transform: 'translateZ(-2px)',
                }}
              ></div>
            )}
          </div>
        );
      })}
    </div>
  );
};
