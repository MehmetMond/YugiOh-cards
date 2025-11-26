import React, { useRef, useCallback, useState } from 'react';
import { YugiohCardData, HoloConfig } from '../types';

interface HoloCardProps {
  card: YugiohCardData;
  onClick?: () => void;
  isActive: boolean;
  customConfig?: HoloConfig;
}

// High-resolution noise texture for realistic grain
const NOISE_URI = `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAyBAMAAADsEZWCAAAAGFBMVEUAAAA5OTkAAAAAAAAAAABMTExERERmZmZnBHz0AAAACHRSTlMAMwA3Q0aHj8O1TvQAAAAJcEhZcwAADsQAAA7EAZUrDhsAAAAwSURBVDjLY2AYBaNgKLHgAAg7BCoAMY6A8MKHgRDIzwCCjHwIwk95EAQjIEwsGAWjAAAU7wD1c2edXgAAAABJRU5ErkJggg==`;

export const HoloCard: React.FC<HoloCardProps> = ({ card, onClick, isActive, customConfig }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [styles, setStyles] = useState<{ [key: string]: string }>({
    '--rx': '0deg',
    '--ry': '0deg',
    '--mx': '50%',
    '--my': '50%',
    '--hypot': '0',
    '--opacity': '0',
    '--posx': '50%',
    '--posy': '50%',
  });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Coordinates 0 to 1
    const px = x / rect.width;
    const py = y / rect.height;

    // Coordinates -1 to 1 (for rotation)
    const dx = px - 0.5;
    const dy = py - 0.5;

    // Hypot is distance from center (0 to ~0.7)
    const hypot = Math.sqrt(dx * dx + dy * dy);

    // Rotation (Max 30deg)
    const rotateY = dx * 40; 
    const rotateX = -dy * 40;

    // Background positions (moving opposite to mouse for depth)
    const posx = 50 + (dx * 60);
    const posy = 50 + (dy * 60);

    setStyles({
      '--rx': `${rotateX.toFixed(2)}deg`,
      '--ry': `${rotateY.toFixed(2)}deg`,
      '--mx': `${(px * 100).toFixed(2)}%`,
      '--my': `${(py * 100).toFixed(2)}%`,
      '--hypot': hypot.toFixed(2),
      '--opacity': '1',
      '--posx': `${posx.toFixed(2)}%`,
      '--posy': `${posy.toFixed(2)}%`,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setStyles({
      '--rx': '0deg',
      '--ry': '0deg',
      '--mx': '50%',
      '--my': '50%',
      '--hypot': '0',
      '--opacity': '0',
      '--posx': '50%',
      '--posy': '50%',
    });
  }, []);

  // --- Configuration Logic ---
  const getConfig = () => {
    if (customConfig) {
      return {
        ...customConfig,
        isSecret: customConfig.maskPattern === 'secret-rare',
        isMasked: customConfig.isMasked ?? false
      };
    }
    
    // Default Rarity Presets based on simeydotme aesthetics
    switch(card.rarity) {
      case 'Ghost Rare':
        return {
          foilOpacity: 0.7, glareOpacity: 1.0, blendMode: 'color-dodge',
          brightness: 1.1, contrast: 1.0, maskPattern: 'radial', isSecret: false, isMasked: true
        };
      case 'Secret Rare':
        return {
          foilOpacity: 0.8, glareOpacity: 0.8, blendMode: 'color-dodge',
          brightness: 1.2, contrast: 1.2, maskPattern: 'secret-rare', isSecret: true, isMasked: true
        };
      case 'Ultra Rare':
        return {
          foilOpacity: 0.6, glareOpacity: 1.0, blendMode: 'hard-light',
          brightness: 1.0, contrast: 1.1, maskPattern: 'diagonal', isSecret: false, isMasked: true
        };
      default: // Common
        return {
          foilOpacity: 0, glareOpacity: 0.6, blendMode: 'overlay',
          brightness: 1.0, contrast: 1.0, maskPattern: 'diagonal', isSecret: false, isMasked: false
        };
    }
  };

  const config = getConfig();

  // --- Shader Generators ---

  // 1. The Holo Gradient (The Rainbow)
  // Simey's technique uses specific color stops for different rarities.
  const getHoloGradient = () => {
    if (config.maskPattern === 'secret-rare') {
      // Prismatic Starlight/Secret style
      // Tighter bands, more repetition
      return `
        linear-gradient(115deg, 
          transparent 20%, 
          #ff0000 25%, #ff9900 30%, #ffff00 35%, #00ff00 40%, #00ffff 45%, #0000ff 50%, #9900ff 55%, #ff00ff 60%, 
          transparent 80%
        )
      `;
    }
    if (config.maskPattern === 'radial') {
      return `radial-gradient(farthest-corner circle at var(--mx) var(--my), rgba(255,255,255,0.8) 0%, rgba(200,200,255,0.5) 30%, rgba(255,100,200,0.4) 60%, transparent 80%)`;
    }
    if (config.maskPattern === 'vertical') {
       return `linear-gradient(90deg, transparent 20%, rgba(255,255,255,0.5) 45%, rgba(255,255,255,0) 50%, rgba(255,255,255,0.5) 55%, transparent 80%)`;
    }
    // Default / Diagonal
    return `linear-gradient(105deg, transparent 20%, rgba(255,100,100,0.5) 30%, rgba(100,255,200,0.5) 45%, rgba(100,100,255,0.5) 60%, transparent 80%)`;
  };

  // 2. The Texture/Sparkle Pattern (The Glitter)
  // This is what makes the "Secret Rare" look like a grid of sparkles
  const getFoilTexture = () => {
    if (config.isSecret) {
      // The "Grid" effect + Sparkles
      return `
        repeating-linear-gradient(0deg, transparent 0%, rgba(150,150,150, 0.4) 1px, transparent 2px, transparent 5px),
        repeating-linear-gradient(90deg, transparent 0%, rgba(150,150,150, 0.4) 1px, transparent 2px, transparent 5px),
        radial-gradient(circle at 50% 50%, white 1%, transparent 2.5%),
        radial-gradient(circle at 20% 20%, white 1%, transparent 2.5%)
      `;
    }
    return `url(${NOISE_URI})`;
  };

  // 3. The Glare (The White Light)
  const getGlareGradient = () => {
    // A soft white light that follows the mouse
    return `
      radial-gradient(
        farthest-corner circle at var(--mx) var(--my),
        rgba(255, 255, 255, 0.9) 10%, 
        rgba(255, 255, 255, 0.6) 20%, 
        rgba(0, 0, 0, 0.5) 90%
      )
    `;
  };

  return (
    <div 
      className={`relative w-[280px] h-[408px] perspective-1000 z-10 ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{ perspective: '1000px' }}
    >
      <div 
        ref={cardRef}
        className={`
          w-full h-full relative transition-all duration-200 ease-out preserve-3d rounded-[14px]
          ${isActive ? 'ring-4 ring-yellow-400 shadow-[0_0_50px_rgba(255,215,0,0.4)]' : 'shadow-2xl'}
        `}
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${styles['--rx']}) rotateY(${styles['--ry']}) scale3d(1.02, 1.02, 1.02)`,
          '--mx': styles['--mx'],
          '--my': styles['--my'],
          '--posx': styles['--posx'],
          '--posy': styles['--posy'],
          '--hypot': styles['--hypot'],
          '--opacity': styles['--opacity'],
        } as React.CSSProperties}
      >
        {/* === LAYER 1: BASE IMAGE === */}
        <img 
          src={card.imageUrl} 
          alt={card.name}
          className="absolute inset-0 w-full h-full object-cover rounded-[14px] pointer-events-none"
          loading="lazy"
        />

        {/* === LAYER 2: FOIL/HOLO (Color Dodge) === 
            This layer handles the rainbow colors and the texture/grid. 
            Color-dodge makes the black ink of the card stay black, while lighting up the rest.
        */}
        <div 
          className="absolute inset-0 rounded-[14px] pointer-events-none transition-opacity duration-300"
          style={{
            opacity: styles['--opacity'] === '1' ? config.foilOpacity : 0,
            // Mask to art box if enabled (Top 20.8%, Left/Right 11.5%, Bottom 44.5% approx for YGO)
            clipPath: config.isMasked ? 'inset(20.8% 11.5% 44.5% 11.5%)' : 'none',
            // We combine the gradient AND the texture in one background declaration for better blending
            backgroundImage: `
              ${getHoloGradient()},
              ${getFoilTexture()}
            `,
            backgroundSize: config.isSecret ? '250% 250%, 6px 6px, 15% 15%, 20% 20%' : '200% 200%, auto',
            backgroundPosition: config.isSecret 
               ? `var(--posx) var(--posy), 0 0, var(--posx) var(--posy), var(--posy) var(--posx)` 
               : `var(--posx) var(--posy), 0 0`,
            backgroundBlendMode: config.isSecret ? 'soft-light, overlay, screen, screen' : 'overlay, soft-light',
            mixBlendMode: config.blendMode as any, // Usually color-dodge
            filter: `brightness(${config.brightness}) contrast(${config.contrast}) saturate(1.2)`
          }}
        />

        {/* === LAYER 3: GLARE (Hard Light/Overlay) === 
            This simulates the actual light source reflecting off the plastic surface.
            It sits ON TOP of the foil.
        */}
        <div 
          className="absolute inset-0 rounded-[14px] pointer-events-none transition-opacity duration-300"
          style={{
            opacity: styles['--opacity'] === '1' ? config.glareOpacity : 0,
            backgroundImage: getGlareGradient(),
            mixBlendMode: 'overlay', // or hard-light for stronger glare
            filter: 'brightness(1.1) contrast(1.1)'
          }}
        />

        {/* === LAYER 4: PHYSICAL SHEEN/BORDER === */}
        <div 
          className="absolute inset-0 rounded-[14px] pointer-events-none border border-white/20"
          style={{
            boxShadow: `inset 0 0 2px rgba(255,255,255,0.3), inset 0 0 20px rgba(0,0,0,0.2)`
          }}
        />
        
      </div>
      
      {/* 3D Drop Shadow */}
      <div 
        className="absolute top-8 left-0 w-full h-full rounded-[14px] bg-black/40 blur-xl -z-10 transition-transform duration-300 pointer-events-none"
        style={{
          transform: `translateZ(-60px) translateX(${parseFloat(styles['--ry']) * -0.8}px) translateY(${parseFloat(styles['--rx']) * -0.8}px) scale(0.95)`,
          opacity: styles['--opacity'] === '1' ? 0.6 : 0
        }}
      />
    </div>
  );
};