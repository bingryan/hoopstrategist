// Court and Player Theme Configurations

export const courtThemes = {
  classic: {
    name: 'Classic Wood',
    background: `
      linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 50%, rgba(0,0,0,0.1) 100%),
      repeating-linear-gradient(90deg,
        #d9a362 0px, #d9a362 100px,
        #c69050 100px, #c69050 102px,
        #d4a574 102px, #d4a574 200px,
        #c69050 200px, #c69050 202px
      )
    `,
    border: '#8b5e34',
  },
  maple: {
    name: 'Maple Wood',
    background: `
      linear-gradient(180deg, rgba(255,255,255,0.15) 0%, transparent 40%, rgba(0,0,0,0.08) 100%),
      repeating-linear-gradient(90deg,
        #f5ddb8 0px, #f5ddb8 90px,
        #e8c4a0 90px, #e8c4a0 92px,
        #f0d4a8 92px, #f0d4a8 180px,
        #e8c4a0 180px, #e8c4a0 182px
      ),
      linear-gradient(90deg, #f5ddb8 0%, #e8c4a0 100%)
    `,
    border: '#c9a66b',
  },
  oak: {
    name: 'Oak Wood',
    background: `
      linear-gradient(180deg, rgba(255,255,255,0.08) 0%, transparent 50%, rgba(0,0,0,0.15) 100%),
      repeating-linear-gradient(90deg,
        #a67c52 0px, #a67c52 85px,
        #8b6239 85px, #8b6239 87px,
        #9d6b53 87px, #9d6b53 170px,
        #8b6239 170px, #8b6239 172px
      ),
      linear-gradient(90deg, #a67c52 0%, #8b6239 100%)
    `,
    border: '#6d4c2f',
  },
  parquet: {
    name: 'Parquet',
    background: `
      linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 50%, rgba(0,0,0,0.1) 100%),
      repeating-conic-gradient(from 0deg at 50% 50%,
        #d9a362 0deg, #d9a362 90deg,
        #c69050 90deg, #c69050 180deg,
        #d4a574 180deg, #d4a574 270deg,
        #c69050 270deg, #c69050 360deg
      )
    `,
    border: '#8b5e34',
  },
  bamboo: {
    name: 'Bamboo',
    background: `
      linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 50%, rgba(0,0,0,0.12) 100%),
      repeating-linear-gradient(90deg,
        #c8b88a 0px, #c8b88a 60px,
        #a89968 60px, #a89968 62px,
        #b8a878 62px, #b8a878 120px,
        #a89968 120px, #a89968 122px
      )
    `,
    border: '#8a7a4a',
  },
  walnut: {
    name: 'Walnut',
    background: `
      linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 50%, rgba(0,0,0,0.2) 100%),
      repeating-linear-gradient(90deg,
        #5d4037 0px, #5d4037 95px,
        #4e342e 95px, #4e342e 97px,
        #6d4c41 97px, #6d4c41 190px,
        #4e342e 190px, #4e342e 192px
      )
    `,
    border: '#3e2723',
  },
  // Pure Color Courts (First 5)
  beige: {
    name: 'Pure Beige',
    background: `
      radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.15) 0%, transparent 60%),
      linear-gradient(135deg, #d4a574 0%, #c69050 100%)
    `,
    border: '#a67c52',
  },
  teal: {
    name: 'Pure Teal',
    background: `
      radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.15) 0%, transparent 60%),
      linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)
    `,
    border: '#0f766e',
  },
  lime: {
    name: 'Pure Lime',
    background: `
      radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.15) 0%, transparent 60%),
      linear-gradient(135deg, #84cc16 0%, #65a30d 100%)
    `,
    border: '#4d7c0f',
  },
  blue: {
    name: 'Pure Blue',
    background: `
      radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.15) 0%, transparent 60%),
      linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)
    `,
    border: '#1e40af',
  },
  green: {
    name: 'Pure Green',
    background: `
      radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.15) 0%, transparent 60%),
      linear-gradient(135deg, #10b981 0%, #059669 100%)
    `,
    border: '#047857',
  },
  red: {
    name: 'Pure Red',
    background: `
      radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.15) 0%, transparent 60%),
      linear-gradient(135deg, #ef4444 0%, #dc2626 100%)
    `,
    border: '#991b1b',
  },
  // NBA Team Themes
  lakers: {
    name: 'Lakers',
    background: `
      linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 50%, rgba(0,0,0,0.15) 100%),
      repeating-linear-gradient(90deg,
        #fdb927 0px, #fdb927 100px,
        #552583 100px, #552583 200px
      )
    `,
    border: '#552583',
  },
  rockets: {
    name: 'Rockets',
    background: `
      radial-gradient(ellipse at 50% 50%, rgba(253, 185, 39, 0.25) 0%, transparent 60%),
      linear-gradient(180deg, rgba(255,255,255,0.08) 0%, transparent 50%, rgba(0,0,0,0.15) 100%),
      linear-gradient(135deg, #ce1141 0%, #8b0a2e 40%, #ce1141 60%, #fdb927 100%)
    `,
    border: '#ce1141',
  },
  warriors: {
    name: 'Warriors',
    background: `
      radial-gradient(circle at 30% 30%, rgba(255, 199, 44, 0.3) 0%, transparent 50%),
      linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 50%, rgba(0,0,0,0.12) 100%),
      linear-gradient(135deg, #1d428a 0%, #ffc72c 30%, #1d428a 70%, #ffc72c 100%)
    `,
    border: '#1d428a',
  },
  celtics: {
    name: 'Celtics',
    background: `
      radial-gradient(ellipse at 40% 40%, rgba(186, 150, 83, 0.2) 0%, transparent 60%),
      linear-gradient(180deg, rgba(255,255,255,0.08) 0%, transparent 50%, rgba(0,0,0,0.15) 100%),
      repeating-linear-gradient(45deg,
        #007a33 0px, #007a33 80px,
        #ba9653 80px, #ba9653 85px,
        #007a33 85px, #007a33 165px,
        #ba9653 165px, #ba9653 170px
      )
    `,
    border: '#007a33',
  },
};

export const playerThemes = {
  gradient: {
    name: 'Gradient',
    teamA: {
      background: 'linear-gradient(135deg, #f87171 0%, #ef4444 50%, #dc2626 100%)',
      border: '#ffffff',
      shadow: '0_4px_8px_rgba(0,0,0,0.3),inset_0_-4px_4px_rgba(0,0,0,0.2)',
    },
    teamB: {
      background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 50%, #2563eb 100%)',
      border: '#ffffff',
      shadow: '0_4px_8px_rgba(0,0,0,0.3),inset_0_-4px_4px_rgba(0,0,0,0.2)',
    },
  },
  flat: {
    name: 'Flat',
    teamA: {
      background: '#ef4444',
      border: '#ffffff',
      shadow: '0_2px_4px_rgba(0,0,0,0.2)',
    },
    teamB: {
      background: '#3b82f6',
      border: '#ffffff',
      shadow: '0_2px_4px_rgba(0,0,0,0.2)',
    },
  },
  neon: {
    name: 'Neon',
    teamA: {
      background: 'radial-gradient(circle, #ff0080 0%, #cc0066 100%)',
      border: '#ff00ff',
      shadow: '0_0_20px_rgba(255,0,128,0.8),0_0_40px_rgba(255,0,128,0.4)',
    },
    teamB: {
      background: 'radial-gradient(circle, #00ffff 0%, #00cccc 100%)',
      border: '#0080ff',
      shadow: '0_0_20px_rgba(0,255,255,0.8),0_0_40px_rgba(0,255,255,0.4)',
    },
  },
  minimal: {
    name: 'Minimal',
    teamA: {
      background: '#ffffff',
      border: '#000000',
      shadow: '0_1px_3px_rgba(0,0,0,0.1)',
    },
    teamB: {
      background: '#000000',
      border: '#ffffff',
      shadow: '0_1px_3px_rgba(0,0,0,0.3)',
    },
  },
  metallic: {
    name: 'Metallic',
    teamA: {
      background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 30%, #d97706 60%, #b45309 100%)',
      border: '#78350f',
      shadow: '0_6px_12px_rgba(0,0,0,0.4),inset_0_2px_4px_rgba(255,255,255,0.3)',
    },
    teamB: {
      background: 'linear-gradient(135deg, #e5e7eb 0%, #9ca3af 30%, #6b7280 60%, #4b5563 100%)',
      border: '#1f2937',
      shadow: '0_6px_12px_rgba(0,0,0,0.4),inset_0_2px_4px_rgba(255,255,255,0.3)',
    },
  },
  glass: {
    name: 'Glass',
    teamA: {
      background: 'linear-gradient(135deg, rgba(239,68,68,0.8) 0%, rgba(220,38,38,0.9) 100%)',
      border: 'rgba(255,255,255,0.5)',
      shadow: '0_8px_32px_rgba(239,68,68,0.4),inset_0_1px_2px_rgba(255,255,255,0.5)',
    },
    teamB: {
      background: 'linear-gradient(135deg, rgba(59,130,246,0.8) 0%, rgba(37,99,235,0.9) 100%)',
      border: 'rgba(255,255,255,0.5)',
      shadow: '0_8px_32px_rgba(59,130,246,0.4),inset_0_1px_2px_rgba(255,255,255,0.5)',
    },
  },
  retro: {
    name: 'Retro',
    teamA: {
      background: 'linear-gradient(to bottom, #fbbf24 0%, #f59e0b 50%, #d97706 100%)',
      border: '#92400e',
      shadow: '0_4px_0_#b45309,0_8px_8px_rgba(0,0,0,0.3)',
    },
    teamB: {
      background: 'linear-gradient(to bottom, #34d399 0%, #10b981 50%, #059669 100%)',
      border: '#064e3b',
      shadow: '0_4px_0_#047857,0_8px_8px_rgba(0,0,0,0.3)',
    },
  },
  cartoon: {
    name: 'Cartoon',
    teamA: {
      background: '#ef4444',
      border: '#000000',
      shadow: '0_0_0_4px_#000000,0_6px_0_#000000,0_6px_8px_rgba(0,0,0,0.5)',
    },
    teamB: {
      background: '#3b82f6',
      border: '#000000',
      shadow: '0_0_0_4px_#000000,0_6px_0_#000000,0_6px_8px_rgba(0,0,0,0.5)',
    },
  },
};
