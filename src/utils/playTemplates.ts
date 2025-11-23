import { SavedPlay, PlayerToken, PlayerMovement, Stroke } from '../types';

const createPlayer = (
  id: string,
  label: string,
  team: 'A' | 'B',
  x: number,
  y: number
): PlayerToken => ({
  id,
  label,
  team,
  x,
  y,
  color: team === 'A' ? 'red' : 'blue',
});

// Helper to chain movements
const createMovement = (
  playerId: string,
  pathPoints: { x: number; y: number; t: number }[]
): PlayerMovement => {
  return {
    id: crypto.randomUUID(),
    playerId,
    path: pathPoints.map((p) => ({ x: p.x, y: p.y, timestamp: p.t })),
    createdAt: pathPoints[0]?.t || 0,
  };
};

// Helper to create arrows (for passes, screens, etc.)
const createArrow = (
  points: { x: number; y: number; t: number }[],
  color: string = '#eab308',
  width: number = 6,
  curved: boolean = true
): Stroke => {
  // Interpolate points for smooth animation with optional curve
  const interpolatedPoints: { x: number; y: number; timestamp: number }[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    const steps = 10; // More steps for smoother animation

    // Calculate control point for quadratic bezier curve
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;

    // Add perpendicular offset for curve
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const curveAmount = curved ? distance * 0.15 : 0; // 15% curve

    // Perpendicular vector
    const perpX = -dy / (distance || 1);
    const perpY = dx / (distance || 1);

    const controlX = midX + perpX * curveAmount;
    const controlY = midY + perpY * curveAmount;

    for (let j = 0; j <= steps; j++) {
      const t = j / steps;

      // Quadratic Bezier curve formula
      const oneMinusT = 1 - t;
      const x = oneMinusT * oneMinusT * start.x + 2 * oneMinusT * t * controlX + t * t * end.x;
      const y = oneMinusT * oneMinusT * start.y + 2 * oneMinusT * t * controlY + t * t * end.y;

      interpolatedPoints.push({
        x,
        y,
        timestamp: start.t + (end.t - start.t) * t,
      });
    }
  }

  return {
    id: crypto.randomUUID(),
    points: interpolatedPoints,
    color,
    width,
    createdAt: points[0]?.t || 0,
    isArrow: true,
  };
};

export const getClassicPlays = (): SavedPlay[] => {
  const now = Date.now();

  // Helper to generate plays easily
  const generatePlay = (
    id: string,
    name: string,
    type: 'half' | 'full',
    players: PlayerToken[],
    movements: PlayerMovement[],
    strokes: Stroke[] = []
  ): SavedPlay => ({
    id,
    name,
    type: 'classic',
    courtType: type,
    players,
    strokes,
    playerMovements: movements,
    ballPasses: [],
    createdAt: now,
  });

  const plays: SavedPlay[] = [];

  // 1. High Pick & Roll (Half)
  plays.push(
    generatePlay(
      'pnr-high',
      'High Pick & Roll / 高位挡拆',
      'half',
      [
        createPlayer('a1', '1', 'A', 55, 50), // Top
        createPlayer('a5', '5', 'A', 20, 80), // Low Block
        createPlayer('a2', '2', 'A', 20, 10), // Corner
        createPlayer('a3', '3', 'A', 20, 90), // Corner
        createPlayer('a4', '4', 'A', 40, 10), // Wing
        createPlayer('b1', '1', 'B', 45, 50), // Defending Ball
      ],
      [
        createMovement('a5', [
          { x: 20, y: 80, t: 0 },
          { x: 48, y: 55, t: 1500 },
        ]), // Set Screen
        createMovement('a1', [
          { x: 55, y: 50, t: 1500 },
          { x: 35, y: 45, t: 2500 },
          { x: 15, y: 50, t: 3500 },
        ]), // Drive
        createMovement('a5', [
          { x: 48, y: 55, t: 2500 },
          { x: 15, y: 60, t: 3500 },
        ]), // Roll
      ],
      [
        createArrow(
          [
            { x: 20, y: 80, t: 0 },
            { x: 48, y: 55, t: 1500 },
          ],
          '#22c55e',
          4
        ), // Screen movement
        createArrow(
          [
            { x: 15, y: 50, t: 3500 },
            { x: 15, y: 60, t: 4000 },
          ],
          '#eab308',
          3
        ), // Pass option to roller
      ]
    )
  );

  // 2. Horns Set (Half)
  plays.push(
    generatePlay(
      'horns',
      'Horns Set / 牛角战术',
      'half',
      [
        createPlayer('a1', '1', 'A', 60, 50),
        createPlayer('a4', '4', 'A', 45, 35), // High Post
        createPlayer('a5', '5', 'A', 45, 65), // High Post
        createPlayer('a2', '2', 'A', 5, 5), // Corner
        createPlayer('a3', '3', 'A', 5, 95), // Corner
      ],
      [
        createMovement('a1', [
          { x: 60, y: 50, t: 0 },
          { x: 45, y: 50, t: 1000 },
        ]), // Dribble to center
        createMovement('a4', [
          { x: 45, y: 35, t: 1000 },
          { x: 48, y: 45, t: 1500 },
        ]), // Screen
        createMovement('a5', [
          { x: 45, y: 65, t: 1000 },
          { x: 48, y: 55, t: 1500 },
        ]), // Screen
      ],
      [
        createArrow(
          [
            { x: 45, y: 35, t: 1000 },
            { x: 48, y: 45, t: 1500 },
          ],
          '#22c55e',
          4
        ), // Screen 4 movement
        createArrow(
          [
            { x: 45, y: 65, t: 1000 },
            { x: 48, y: 55, t: 1500 },
          ],
          '#22c55e',
          4
        ), // Screen 5 movement
      ]
    )
  );

  // 3. Spain PnR (Half)
  plays.push(
    generatePlay(
      'spain',
      'Spain PnR / 西班牙挡拆',
      'half',
      [
        createPlayer('a1', '1', 'A', 55, 50),
        createPlayer('a5', '5', 'A', 45, 50), // Screener
        createPlayer('a2', '2', 'A', 20, 50), // Back Screener starts low
      ],
      [
        createMovement('a5', [
          { x: 45, y: 50, t: 0 },
          { x: 50, y: 50, t: 500 },
        ]), // Sets PnR
        createMovement('a1', [
          { x: 55, y: 50, t: 500 },
          { x: 30, y: 40, t: 2000 },
        ]), // Drives
        createMovement('a5', [
          { x: 50, y: 50, t: 1000 },
          { x: 20, y: 50, t: 2500 },
        ]), // Rolls
        createMovement('a2', [
          { x: 20, y: 50, t: 1000 },
          { x: 35, y: 50, t: 1500 },
        ]), // Sets Back Screen for 5's defender
      ],
      [
        createArrow(
          [
            { x: 50, y: 50, t: 400 },
            { x: 50, y: 50, t: 500 },
          ],
          '#22c55e',
          4
        ), // Ball screen
        createArrow(
          [
            { x: 35, y: 50, t: 1400 },
            { x: 35, y: 50, t: 1500 },
          ],
          '#06b6d4',
          4
        ), // Back screen
        createArrow(
          [
            { x: 30, y: 40, t: 2000 },
            { x: 20, y: 50, t: 2300 },
          ],
          '#eab308',
          3
        ), // Pass to roller
      ]
    )
  );

  // 4. 5-Out Motion (Half)
  plays.push(
    generatePlay(
      '5out',
      '5-Out Motion / 五外动态进攻',
      'half',
      [
        createPlayer('a1', '1', 'A', 55, 50),
        createPlayer('a2', '2', 'A', 40, 15),
        createPlayer('a3', '3', 'A', 40, 85),
        createPlayer('a4', '4', 'A', 10, 10),
        createPlayer('a5', '5', 'A', 10, 90),
      ],
      [
        // Pass 1 to 2, Cut
        createMovement('a1', [
          { x: 55, y: 50, t: 0 },
          { x: 55, y: 50, t: 500 },
          { x: 10, y: 50, t: 2000 },
        ]), // Cut to basket
        createMovement('a2', [
          { x: 40, y: 15, t: 0 },
          { x: 45, y: 30, t: 1000 },
        ]), // Receive Pass
      ],
      [
        createArrow(
          [
            { x: 55, y: 50, t: 0 },
            { x: 40, y: 15, t: 500 },
          ],
          '#eab308',
          3
        ), // Pass
        createArrow(
          [
            { x: 10, y: 50, t: 2000 },
            { x: 8, y: 50, t: 2100 },
          ],
          '#22c55e',
          3
        ), // Pass to cutter
      ]
    )
  );

  // 5. 2-3 Zone Defense (Half)
  plays.push(
    generatePlay(
      '2-3-zone',
      '2-3 Zone / 2-3联防',
      'half',
      [
        createPlayer('b1', '1', 'B', 40, 35), // Guard
        createPlayer('b2', '2', 'B', 40, 65), // Guard
        createPlayer('b3', '3', 'B', 15, 15), // Forward
        createPlayer('b4', '4', 'B', 15, 85), // Forward
        createPlayer('b5', '5', 'B', 15, 50), // Center
        createPlayer('a1', '1', 'A', 60, 20), // Ball Handler
      ],
      [
        // Shift on pass
        createMovement('a1', [
          { x: 60, y: 20, t: 0 },
          { x: 60, y: 80, t: 2000 },
        ]), // Pass across
        createMovement('b1', [
          { x: 40, y: 35, t: 0 },
          { x: 40, y: 50, t: 2000 },
        ]), // Shift
        createMovement('b2', [
          { x: 40, y: 65, t: 0 },
          { x: 45, y: 75, t: 2000 },
        ]), // Close out
        createMovement('b5', [
          { x: 15, y: 50, t: 0 },
          { x: 15, y: 70, t: 2000 },
        ]), // Shift lane
      ],
      [
        createArrow(
          [
            { x: 60, y: 20, t: 0 },
            { x: 60, y: 80, t: 1000 },
          ],
          '#eab308',
          3
        ), // Pass across
      ]
    )
  );

  // 6. Box Set Inbound (Half - Under Basket)
  plays.push(
    generatePlay(
      'blob-box',
      'Box BLOB / 箱式底线球',
      'half',
      [
        createPlayer('a3', '3', 'A', -2, 50), // Inbounder
        createPlayer('a4', '4', 'A', 15, 40), // Low Block
        createPlayer('a5', '5', 'A', 15, 60), // Low Block
        createPlayer('a1', '1', 'A', 30, 40), // Elbow
        createPlayer('a2', '2', 'A', 30, 60), // Elbow
      ],
      [
        createMovement('a4', [
          { x: 15, y: 40, t: 500 },
          { x: 40, y: 10, t: 1500 },
        ]), // Screen/Cut
        createMovement('a5', [
          { x: 15, y: 60, t: 500 },
          { x: 15, y: 40, t: 1000 },
        ]), // Seal
        createMovement('a1', [
          { x: 30, y: 40, t: 500 },
          { x: 15, y: 40, t: 1500 },
        ]), // Dive
      ],
      [
        createArrow(
          [
            { x: 15, y: 40, t: 900 },
            { x: 15, y: 40, t: 1000 },
          ],
          '#22c55e',
          4
        ), // Screen
        createArrow(
          [
            { x: -2, y: 50, t: 1500 },
            { x: 40, y: 10, t: 1700 },
          ],
          '#eab308',
          3
        ), // Inbound pass
      ]
    )
  );

  // 7. UCLA Cut (Half)
  plays.push(
    generatePlay(
      'ucla',
      'UCLA Cut / UCLA切入',
      'half',
      [
        createPlayer('a1', '1', 'A', 55, 50),
        createPlayer('a2', '2', 'A', 40, 80), // Wing
        createPlayer('a5', '5', 'A', 35, 60), // High Post
      ],
      [
        createMovement('a1', [
          { x: 55, y: 50, t: 0 },
          { x: 55, y: 50, t: 500 },
          { x: 15, y: 55, t: 2000 },
        ]), // Pass then Cut
        createMovement('a5', [
          { x: 35, y: 60, t: 500 },
          { x: 38, y: 55, t: 1000 },
        ]), // Set UCLA Screen
      ],
      [
        createArrow(
          [
            { x: 55, y: 50, t: 0 },
            { x: 40, y: 80, t: 500 },
          ],
          '#eab308',
          3
        ), // Pass to wing
        createArrow(
          [
            { x: 35, y: 60, t: 500 },
            { x: 38, y: 55, t: 1000 },
          ],
          '#06b6d4',
          4
        ), // Screen indicator
        createArrow(
          [
            { x: 40, y: 80, t: 2000 },
            { x: 15, y: 55, t: 2500 },
          ],
          '#22c55e',
          3
        ), // Pass to cutter
      ]
    )
  );

  // 8. Iverson Cut (Half)
  plays.push(
    generatePlay(
      'iverson',
      'Iverson Cut / 艾弗森切入',
      'half',
      [
        createPlayer('a1', '1', 'A', 55, 50),
        createPlayer('a2', '2', 'A', 40, 10), // Starting Wing
        createPlayer('a4', '4', 'A', 45, 30), // Elbow
        createPlayer('a5', '5', 'A', 45, 70), // Elbow
      ],
      [
        createMovement('a2', [
          { x: 40, y: 10, t: 0 },
          { x: 45, y: 30, t: 500 },
          { x: 45, y: 70, t: 1500 },
          { x: 30, y: 90, t: 2000 },
        ]), // Cut across both screens
      ],
      [
        createArrow(
          [
            { x: 45, y: 30, t: 400 },
            { x: 45, y: 30, t: 500 },
          ],
          '#22c55e',
          4
        ), // Screen 1
        createArrow(
          [
            { x: 45, y: 70, t: 1400 },
            { x: 45, y: 70, t: 1500 },
          ],
          '#22c55e',
          4
        ), // Screen 2
        createArrow(
          [
            { x: 55, y: 50, t: 2000 },
            { x: 30, y: 90, t: 2200 },
          ],
          '#eab308',
          3
        ), // Pass
      ]
    )
  );

  // 9. Elevator Doors (Half)
  plays.push(
    generatePlay(
      'elevator',
      'Elevator / 电梯门战术',
      'half',
      [
        createPlayer('a1', '1', 'A', 55, 50),
        createPlayer('a2', '2', 'A', 10, 50), // Under basket
        createPlayer('a4', '4', 'A', 45, 45), // Elbow
        createPlayer('a5', '5', 'A', 45, 55), // Elbow
      ],
      [
        createMovement('a2', [
          { x: 10, y: 50, t: 0 },
          { x: 45, y: 50, t: 1000 },
          { x: 55, y: 50, t: 1500 },
        ]), // Runs through
        createMovement('a4', [
          { x: 45, y: 45, t: 1000 },
          { x: 45, y: 48, t: 1200 },
        ]), // Close door
        createMovement('a5', [
          { x: 45, y: 55, t: 1000 },
          { x: 45, y: 52, t: 1200 },
        ]), // Close door
      ],
      [
        createArrow(
          [
            { x: 45, y: 48, t: 1100 },
            { x: 45, y: 48, t: 1200 },
          ],
          '#22c55e',
          4
        ), // Door 1
        createArrow(
          [
            { x: 45, y: 52, t: 1100 },
            { x: 45, y: 52, t: 1200 },
          ],
          '#22c55e',
          4
        ), // Door 2
        createArrow(
          [
            { x: 55, y: 50, t: 1500 },
            { x: 58, y: 50, t: 1600 },
          ],
          '#eab308',
          3
        ), // Pass for shot
      ]
    )
  );

  // 10. Diamond Press (Full)
  plays.push(
    generatePlay(
      'diamond',
      '1-2-1-1 Press / 菱形全场紧逼',
      'full',
      [
        createPlayer('b1', '1', 'B', 85, 50), // On ball
        createPlayer('b2', '2', 'B', 75, 25), // Trap wing
        createPlayer('b3', '3', 'B', 75, 75), // Trap wing
        createPlayer('b4', '4', 'B', 60, 50), // Center field
        createPlayer('b5', '5', 'B', 30, 50), // Safety
        createPlayer('a1', '1', 'A', 95, 50), // Inbounder
      ],
      [
        createMovement('a1', [
          { x: 95, y: 50, t: 0 },
          { x: 85, y: 50, t: 1000 },
        ]), // Inbound
        createMovement('b1', [
          { x: 85, y: 50, t: 1000 },
          { x: 82, y: 50, t: 1500 },
        ]), // Press
        createMovement('b2', [
          { x: 75, y: 25, t: 1000 },
          { x: 80, y: 40, t: 1500 },
        ]), // Trap
      ],
      [
        createArrow(
          [
            { x: 95, y: 50, t: 0 },
            { x: 85, y: 50, t: 500 },
          ],
          '#eab308',
          3
        ), // Inbound pass
      ]
    )
  );

  // 11. Flex Offense (Half)
  plays.push(
    generatePlay(
      'flex',
      'Flex Offense / Flex进攻',
      'half',
      [
        createPlayer('a1', '1', 'A', 55, 50),
        createPlayer('a2', '2', 'A', 15, 90), // Corner
        createPlayer('a3', '3', 'A', 15, 10), // Corner
        createPlayer('a4', '4', 'A', 20, 80), // Post
        createPlayer('a5', '5', 'A', 20, 20), // Post
      ],
      [
        // Flex Cut
        createMovement('a3', [
          { x: 15, y: 10, t: 500 },
          { x: 15, y: 80, t: 2000 },
        ]), // Cut baseline off 4 screen
        createMovement('a5', [
          { x: 20, y: 20, t: 1000 },
          { x: 40, y: 20, t: 2500 },
        ]), // Down screen for 1
      ],
      [
        createArrow(
          [
            { x: 20, y: 80, t: 1900 },
            { x: 20, y: 80, t: 2000 },
          ],
          '#22c55e',
          4
        ), // Flex screen
        createArrow(
          [
            { x: 40, y: 20, t: 2400 },
            { x: 40, y: 20, t: 2500 },
          ],
          '#22c55e',
          4
        ), // Down screen
        createArrow(
          [
            { x: 55, y: 50, t: 2000 },
            { x: 15, y: 80, t: 2200 },
          ],
          '#eab308',
          3
        ), // Pass to cutter
      ]
    )
  );

  // 12. Pistol Action (Half)
  plays.push(
    generatePlay(
      'pistol',
      'Pistol (21) / 手枪战术',
      'half',
      [
        createPlayer('a1', '1', 'A', 45, 20), // Wing
        createPlayer('a2', '2', 'A', 55, 30), // Slot
        createPlayer('a5', '5', 'A', 45, 50), // Trailing
      ],
      [
        createMovement('a1', [
          { x: 45, y: 20, t: 0 },
          { x: 50, y: 25, t: 1000 },
        ]), // Dribble at 2
        createMovement('a2', [
          { x: 55, y: 30, t: 0 },
          { x: 45, y: 20, t: 1000 },
        ]), // Handoff
        createMovement('a5', [
          { x: 45, y: 50, t: 1000 },
          { x: 45, y: 30, t: 2000 },
        ]), // Set ball screen
      ],
      [
        createArrow(
          [
            { x: 48, y: 23, t: 900 },
            { x: 48, y: 23, t: 1000 },
          ],
          '#06b6d4',
          3
        ), // DHO
        createArrow(
          [
            { x: 45, y: 30, t: 1900 },
            { x: 45, y: 30, t: 2000 },
          ],
          '#22c55e',
          4
        ), // Ball screen
      ]
    )
  );

  // 13. 1-3-1 Zone Trap (Half)
  plays.push(
    generatePlay(
      '131',
      '1-3-1 Zone Trap / 1-3-1陷阱',
      'half',
      [
        createPlayer('b1', '1', 'B', 45, 50), // Point
        createPlayer('b2', '2', 'B', 35, 20), // Wing
        createPlayer('b3', '3', 'B', 35, 80), // Wing
        createPlayer('b4', '4', 'B', 25, 50), // Middle
        createPlayer('b5', '5', 'B', 10, 50), // Warrior/Baseline
      ],
      [
        createMovement('b1', [
          { x: 45, y: 50, t: 0 },
          { x: 50, y: 80, t: 1500 },
        ]), // Trap Corner
        createMovement('b3', [
          { x: 35, y: 80, t: 0 },
          { x: 45, y: 85, t: 1500 },
        ]), // Trap Corner
      ],
      [
        createArrow(
          [
            { x: 47, y: 82, t: 1400 },
            { x: 47, y: 82, t: 1500 },
          ],
          '#ef4444',
          4
        ), // Trap indicator
      ]
    )
  );

  // 14. Princeton Backdoor (Half)
  plays.push(
    generatePlay(
      'princeton',
      'Princeton Backdoor / 普林斯顿后门',
      'half',
      [
        createPlayer('a1', '1', 'A', 55, 50),
        createPlayer('a2', '2', 'A', 40, 20), // Wing
        createPlayer('a5', '5', 'A', 40, 50), // High Post
      ],
      [
        createMovement('a2', [
          { x: 40, y: 20, t: 0 },
          { x: 45, y: 30, t: 1000 },
          { x: 15, y: 10, t: 2000 },
        ]), // Fake handoff then Backdoor
        createMovement('a5', [
          { x: 40, y: 50, t: 1000 },
          { x: 35, y: 25, t: 1500 },
        ]), // Bounce Pass
      ],
      [
        createArrow(
          [
            { x: 55, y: 50, t: 0 },
            { x: 40, y: 50, t: 500 },
          ],
          '#eab308',
          3
        ), // Pass to post
        createArrow(
          [
            { x: 35, y: 25, t: 1500 },
            { x: 15, y: 10, t: 1800 },
          ],
          '#22c55e',
          3
        ), // Backdoor pass
      ]
    )
  );

  // 15. Hammer Action (Half)
  plays.push(
    generatePlay(
      'hammer',
      'Hammer Set / 锤子战术',
      'half',
      [
        createPlayer('a1', '1', 'A', 50, 80), // Wing drive
        createPlayer('a2', '2', 'A', 40, 20), // Weakside wing
        createPlayer('a5', '5', 'A', 20, 20), // Weakside post
      ],
      [
        createMovement('a1', [
          { x: 50, y: 80, t: 0 },
          { x: 15, y: 80, t: 2000 },
        ]), // Baseline Drive
        createMovement('a5', [
          { x: 20, y: 20, t: 1000 },
          { x: 25, y: 10, t: 1500 },
        ]), // Set Hammer Screen
        createMovement('a2', [
          { x: 40, y: 20, t: 1000 },
          { x: 10, y: 5, t: 2000 },
        ]), // Drift to corner
      ],
      [
        createArrow(
          [
            { x: 25, y: 10, t: 1400 },
            { x: 25, y: 10, t: 1500 },
          ],
          '#22c55e',
          4
        ), // Screen indicator
        createArrow(
          [
            { x: 15, y: 80, t: 2000 },
            { x: 10, y: 5, t: 2200 },
          ],
          '#eab308',
          3
        ), // Hammer pass
      ]
    )
  );

  // 16. Transition Drag (Full)
  plays.push(
    generatePlay(
      'drag',
      'Transition Drag / 转换进攻拖后掩护',
      'full',
      [
        createPlayer('a1', '1', 'A', 60, 50), // Dribbling up
        createPlayer('a5', '5', 'A', 50, 60), // Trailing
      ],
      [
        createMovement('a1', [
          { x: 60, y: 50, t: 0 },
          { x: 25, y: 40, t: 3000 },
        ]), // Fast break
        createMovement('a5', [
          { x: 50, y: 60, t: 0 },
          { x: 30, y: 45, t: 2500 },
        ]), // Run into screen
      ],
      [
        createArrow(
          [
            { x: 30, y: 45, t: 2400 },
            { x: 30, y: 45, t: 2500 },
          ],
          '#22c55e',
          4
        ), // Drag screen
      ]
    )
  );

  // 17. Zipper Cut (Half)
  plays.push(
    generatePlay(
      'zipper',
      'Zipper Action / 拉链切入',
      'half',
      [
        createPlayer('a1', '1', 'A', 50, 80), // Dribbler
        createPlayer('a2', '2', 'A', 10, 20), // Low block
        createPlayer('a5', '5', 'A', 20, 20), // Low post
      ],
      [
        createMovement('a5', [
          { x: 20, y: 20, t: 0 },
          { x: 35, y: 20, t: 1000 },
        ]), // Down Screen
        createMovement('a2', [
          { x: 10, y: 20, t: 0 },
          { x: 50, y: 20, t: 2000 },
        ]), // Zipper cut up lane
      ],
      [
        createArrow(
          [
            { x: 35, y: 20, t: 900 },
            { x: 35, y: 20, t: 1000 },
          ],
          '#22c55e',
          4
        ), // Screen
        createArrow(
          [
            { x: 50, y: 80, t: 2000 },
            { x: 50, y: 20, t: 2200 },
          ],
          '#eab308',
          3
        ), // Pass
      ]
    )
  );

  // 18. Stack Inbound (SLOB) (Half)
  plays.push(
    generatePlay(
      'stack',
      'Stack SLOB / 堆叠边线球',
      'half',
      [
        createPlayer('a3', '3', 'A', 50, 0), // Inbounder Sideline
        createPlayer('a1', '1', 'A', 40, 50),
        createPlayer('a4', '4', 'A', 45, 50),
      ],
      [
        createMovement('a1', [
          { x: 40, y: 50, t: 500 },
          { x: 20, y: 50, t: 1500 },
        ]), // Break one way
        createMovement('a4', [
          { x: 45, y: 50, t: 500 },
          { x: 50, y: 30, t: 1500 },
        ]), // Break to ball
      ],
      [
        createArrow(
          [
            { x: 50, y: 0, t: 1500 },
            { x: 50, y: 30, t: 1700 },
          ],
          '#eab308',
          3
        ), // Inbound pass
      ]
    )
  );

  // 19. Weave / DHO (Half)
  plays.push(
    generatePlay(
      'weave',
      'Weave DHO / 手递手配合',
      'half',
      [
        createPlayer('a1', '1', 'A', 55, 50),
        createPlayer('a2', '2', 'A', 45, 20),
        createPlayer('a3', '3', 'A', 45, 80),
      ],
      [
        createMovement('a1', [
          { x: 55, y: 50, t: 0 },
          { x: 45, y: 25, t: 1500 },
        ]), // Dribble at 2
        createMovement('a2', [
          { x: 45, y: 20, t: 0 },
          { x: 50, y: 40, t: 1500 },
        ]), // Receive DHO
        createMovement('a2', [
          { x: 50, y: 40, t: 1500 },
          { x: 45, y: 75, t: 3000 },
        ]), // Dribble at 3
      ],
      [
        createArrow(
          [
            { x: 47, y: 30, t: 1400 },
            { x: 47, y: 30, t: 1500 },
          ],
          '#06b6d4',
          3
        ), // DHO 1
        createArrow(
          [
            { x: 47, y: 57, t: 2900 },
            { x: 47, y: 57, t: 3000 },
          ],
          '#06b6d4',
          3
        ), // DHO 2
      ]
    )
  );

  // 20. Iso Clearout (Half)
  plays.push(
    generatePlay(
      'iso',
      'Iso Clearout / 拉开单打',
      'half',
      [
        createPlayer('a1', '1', 'A', 55, 50), // Ball
        createPlayer('a2', '2', 'A', 40, 20),
        createPlayer('a3', '3', 'A', 40, 80),
        createPlayer('a4', '4', 'A', 10, 10),
        createPlayer('a5', '5', 'A', 10, 90),
      ],
      [
        createMovement('a2', [
          { x: 40, y: 20, t: 0 },
          { x: 10, y: 20, t: 1000 },
        ]), // Clear
        createMovement('a3', [
          { x: 40, y: 80, t: 0 },
          { x: 10, y: 80, t: 1000 },
        ]), // Clear
        createMovement('a1', [
          { x: 55, y: 50, t: 1000 },
          { x: 30, y: 30, t: 2000 },
          { x: 10, y: 50, t: 3000 },
        ]), // Iso moves
      ],
      [
        createArrow(
          [
            { x: 40, y: 20, t: 0 },
            { x: 10, y: 20, t: 500 },
          ],
          '#ffffff',
          2
        ), // Clear arrow
        createArrow(
          [
            { x: 40, y: 80, t: 0 },
            { x: 10, y: 80, t: 500 },
          ],
          '#ffffff',
          2
        ), // Clear arrow
      ]
    )
  );

  return plays;
};
