import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      /* ========================================================================
         COLORS — Design System Palette
         ======================================================================== */
      colors: {
        /* Core Neutrals */
        ink: {
          DEFAULT: '#0A0A0B',
          soft: '#1A1A2E',
          muted: '#3F3F46',
        },
        paper: {
          DEFAULT: '#FAFAF9',
          muted: '#F5F5F0',
          alt: '#EEEEE8',
        },
        muted: '#71717A',
        border: 'rgba(10, 10, 11, 0.08)',
        'border-strong': 'rgba(10, 10, 11, 0.14)',

        /* Brand — Bénin Flag + Zekin Warmth */
        orange: {
          DEFAULT: '#F97316',
          deep: '#EA580C',
          light: '#FFB36B',
          glow: 'rgba(249, 115, 22, 0.35)',
          'glow-strong': 'rgba(249, 115, 22, 0.55)',
        },
        green: {
          DEFAULT: '#00966E',
          deep: '#007A5A',
          light: '#4ADE80',
          glow: 'rgba(0, 150, 110, 0.3)',
        },
        yellow: {
          DEFAULT: '#FFD100',
          deep: '#E6B800',
          light: '#FFF3A0',
          glow: 'rgba(255, 209, 0, 0.35)',
        },

        /* Semantic */
        success: {
          DEFAULT: '#16A34A',
          bg: 'rgba(22, 163, 74, 0.12)',
        },
        warning: {
          DEFAULT: '#F59E0B',
          bg: 'rgba(245, 158, 11, 0.12)',
        },
        error: {
          DEFAULT: '#EF4444',
          bg: 'rgba(239, 68, 68, 0.12)',
        },
        info: {
          DEFAULT: '#3B82F6',
          bg: 'rgba(59, 130, 246, 0.12)',
        },

        /* Glassmorphism */
        glass: {
          bg: 'rgba(250, 250, 249, 0.72)',
          'bg-strong': 'rgba(250, 250, 249, 0.88)',
          'bg-dark': 'rgba(10, 10, 11, 0.55)',
          'bg-dark-strong': 'rgba(10, 10, 11, 0.75)',
          border: 'rgba(10, 10, 11, 0.06)',
          'border-dark': 'rgba(250, 250, 249, 0.1)',
        },

        /* Gradients (as background images) */
        gradient: {
          hero: 'var(--gradient-hero)',
          'hero-dark': 'var(--gradient-hero-dark)',
          primary: 'var(--gradient-primary)',
          'primary-hover': 'var(--gradient-primary-hover)',
          secondary: 'var(--gradient-secondary)',
          accent: 'var(--gradient-accent)',
          mesh: 'var(--gradient-mesh)',
          glass: 'var(--gradient-glass)',
          'glass-dark': 'var(--gradient-glass-dark)',
        },
      },

      /* ========================================================================
         TYPOGRAPHY
         ======================================================================== */
      fontFamily: {
        display: ['Syne', 'DM Sans', 'system-ui', 'sans-serif'],
        ui: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'], // default
      },
      fontSize: {
        'xs': ['clamp(0.7rem, 0.65rem + 0.25vw, 0.75rem)', { lineHeight: '1.5', letterSpacing: '0.01em' }],
        'sm': ['clamp(0.8125rem, 0.75rem + 0.3vw, 0.875rem)', { lineHeight: '1.5', letterSpacing: '0.01em' }],
        'base': ['clamp(0.9375rem, 0.875rem + 0.3vw, 1rem)', { lineHeight: '1.6', letterSpacing: '0' }],
        'lg': ['clamp(1.0625rem, 1rem + 0.3vw, 1.125rem)', { lineHeight: '1.6', letterSpacing: '0' }],
        'xl': ['clamp(1.25rem, 1.125rem + 0.6vw, 1.5rem)', { lineHeight: '1.5', letterSpacing: '-0.01em' }],
        '2xl': ['clamp(1.5rem, 1.25rem + 1.2vw, 2rem)', { lineHeight: '1.35', letterSpacing: '-0.01em' }],
        '3xl': ['clamp(1.875rem, 1.5rem + 1.8vw, 2.5rem)', { lineHeight: '1.2', letterSpacing: '-0.02em' }],
        '4xl': ['clamp(2.25rem, 1.75rem + 2.4vw, 3.5rem)', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        '5xl': ['clamp(3rem, 2rem + 4vw, 5rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        '6xl': ['clamp(4rem, 2.5rem + 6vw, 7rem)', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        '7xl': ['clamp(5rem, 3rem + 8vw, 9rem)', { lineHeight: '1', letterSpacing: '-0.03em' }],
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
      },
      lineHeight: {
        none: '1',
        tight: '1.1',
        snug: '1.35',
        normal: '1.6',
        relaxed: '1.75',
        loose: '2',
      },
      letterSpacing: {
        tighter: '-0.03em',
        tight: '-0.02em',
        normal: '0',
        wide: '0.01em',
        wider: '0.02em',
        widest: '0.05em',
      },

      /* ========================================================================
         SPACING
         ======================================================================== */
      spacing: {
        '0': '0',
        '1': '0.25rem',   // 4px
        '2': '0.5rem',    // 8px
        '3': '0.75rem',   // 12px
        '4': '1rem',      // 16px
        '5': '1.25rem',   // 20px
        '6': '1.5rem',    // 24px
        '7': '1.75rem',   // 28px
        '8': '2rem',      // 32px
        '9': '2.25rem',   // 36px
        '10': '2.5rem',   // 40px
        '12': '3rem',     // 48px
        '14': '3.5rem',   // 56px
        '16': '4rem',     // 64px
        '20': '5rem',     // 80px
        '24': '6rem',     // 96px
        '28': '7rem',     // 112px
        '32': '8rem',     // 128px
        '36': '9rem',     // 144px
        '40': '10rem',    // 160px
        '44': '11rem',    // 176px
        '48': '12rem',    // 192px
        '52': '13rem',    // 208px
        '56': '14rem',    // 224px
        '60': '15rem',    // 240px
        '64': '16rem',    // 256px
        '72': '18rem',    // 288px
        '80': '20rem',    // 320px
        '96': '24rem',    // 384px
      },

      /* ========================================================================
         BORDER RADIUS
         ======================================================================== */
      borderRadius: {
        none: '0',
        sm: '6px',
        DEFAULT: '10px',
        md: '10px',
        lg: '14px',
        xl: '20px',
        '2xl': '28px',
        '3xl': '36px',
        full: '9999px',
      },

      /* ========================================================================
         SHADOWS
         ======================================================================== */
      boxShadow: {
        xs: '0 1px 2px rgba(10, 10, 11, 0.03)',
        sm: '0 1px 3px rgba(10, 10, 11, 0.04), 0 1px 2px rgba(10, 10, 11, 0.03)',
        DEFAULT: '0 4px 12px rgba(10, 10, 11, 0.05), 0 2px 4px rgba(10, 10, 11, 0.03)',
        md: '0 4px 12px rgba(10, 10, 11, 0.05), 0 2px 4px rgba(10, 10, 11, 0.03)',
        lg: '0 12px 28px rgba(10, 10, 11, 0.06), 0 4px 12px rgba(10, 10, 11, 0.04)',
        xl: '0 24px 48px rgba(10, 10, 11, 0.08), 0 8px 16px rgba(10, 10, 11, 0.05)',
        '2xl': '0 32px 64px rgba(10, 10, 11, 0.1), 0 12px 24px rgba(10, 10, 11, 0.06)',
        inner: 'inset 0 2px 4px rgba(10, 10, 11, 0.04)',
        glow: '0 0 40px rgba(249, 115, 22, 0.35), 0 8px 32px rgba(249, 115, 22, 0.2)',
        'glow-green': '0 0 40px rgba(0, 150, 110, 0.3), 0 8px 32px rgba(0, 150, 110, 0.15)',
        'glow-yellow': '0 0 40px rgba(255, 209, 0, 0.35), 0 8px 32px rgba(255, 209, 0, 0.2)',
        focus: '0 0 0 3px rgba(249, 115, 22, 0.25)',
        glass: '0 1px 3px rgba(10, 10, 11, 0.04), 0 8px 32px rgba(10, 10, 11, 0.06)',
        'glass-hover': '0 4px 16px rgba(10, 10, 11, 0.06), 0 16px 48px rgba(10, 10, 11, 0.1)',
      },

      /* ========================================================================
         TRANSITIONS & ANIMATIONS
         ======================================================================== */
      transitionDuration: {
        'instant': '75ms',
        'fast': '150ms',
        'normal': '250ms',
        'slow': '400ms',
        'slower': '600ms',
        'slowest': '900ms',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'out-circ': 'cubic-bezier(0.08, 0.82, 0.17, 1)',
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },

      animation: {
        'fade-in': 'fadeIn var(--duration-normal) var(--ease-out-expo) forwards',
        'slide-up': 'slideUp var(--duration-slow) var(--ease-out-expo) forwards',
        'slide-down': 'slideDown var(--duration-slow) var(--ease-out-expo) forwards',
        'scale-in': 'scaleIn var(--duration-normal) var(--ease-spring) forwards',
        'blur-in': 'blurIn var(--duration-slower) var(--ease-out-expo) forwards',
        'marquee': 'marquee 30s linear infinite',
        'marquee-fast': 'marquee 20s linear infinite',
        'marquee-slow': 'marquee 45s linear infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'gradient-shift': 'gradientShift 8s ease infinite',
        'spin-slow': 'spinSlow 20s linear infinite',
        'bounce-subtle': 'bounceSubtle 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        blurIn: {
          '0%': { opacity: '0', filter: 'blur(12px)', transform: 'scale(0.96)' },
          '100%': { opacity: '1', filter: 'blur(0)', transform: 'scale(1)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '33%': { transform: 'translateY(-15px) rotate(2deg)' },
          '66%': { transform: 'translateY(8px) rotate(-1deg)' },
        },
        gradientShift: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        spinSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        bounceSubtle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
      },

      /* ========================================================================
         Z-INDEX
         ======================================================================== */
      zIndex: {
        'below': '-1',
        'base': '0',
        'raised': '10',
        'dropdown': '100',
        'sticky': '200',
        'navbar': '300',
        'modal-backdrop': '400',
        'modal': '500',
        'popover': '600',
        'tooltip': '700',
        'toast': '800',
      },

      /* ========================================================================
         CONTAINER
         ======================================================================== */
      container: {
        center: true,
        padding: {
          DEFAULT: '1.5rem',
          sm: '2rem',
          lg: '2.5rem',
          xl: '2.5rem',
          '2xl': '3rem',
        },
        screens: {
          sm: '640px',
          md: '768px',
          lg: '1024px',
          xl: '1280px',
          '2xl': '1400px',
        },
      },

      /* ========================================================================
         SCREENS (Breakpoints)
         ======================================================================== */
      screens: {
        'xs': '480px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
        '3xl': '1920px',
        'hover': { raw: '(hover: hover)' },
        'touch': { raw: '(hover: none)' },
        'dark': { raw: '(prefers-color-scheme: dark)' },
        'light': { raw: '(prefers-color-scheme: light)' },
        'reduced-motion': { raw: '(prefers-reduced-motion: reduce)' },
      },

      /* ========================================================================
         BACKDROP BLUR
         ======================================================================== */
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
        '3xl': '32px',
      },

      /* ========================================================================
         GRADIENTS (Background Images)
         ======================================================================== */
      backgroundImage: {
        'gradient-hero': 'var(--gradient-hero)',
        'gradient-hero-dark': 'var(--gradient-hero-dark)',
        'gradient-primary': 'var(--gradient-primary)',
        'gradient-primary-hover': 'var(--gradient-primary-hover)',
        'gradient-secondary': 'var(--gradient-secondary)',
        'gradient-accent': 'var(--gradient-accent)',
        'gradient-mesh': 'var(--gradient-mesh)',
        'gradient-glass': 'var(--gradient-glass)',
        'gradient-glass-dark': 'var(--gradient-glass-dark)',
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
      },

      /* ========================================================================
         ASPECT RATIOS
         ======================================================================== */
      aspectRatio: {
        'hero': '16/9',
        'card': '16/10',
        'square': '1/1',
        'video': '16/9',
        'photo': '4/3',
        'portrait': '3/4',
        'ultrawide': '21/9',
      },

      /* ========================================================================
         OPACITY
         ======================================================================== */
      opacity: {
        '0': '0',
        '5': '0.05',
        '10': '0.1',
        '15': '0.15',
        '20': '0.2',
        '25': '0.25',
        '30': '0.3',
        '40': '0.4',
        '50': '0.5',
        '60': '0.6',
        '70': '0.7',
        '75': '0.75',
        '80': '0.8',
        '85': '0.85',
        '90': '0.9',
        '95': '0.95',
        '100': '1',
      },

      /* ========================================================================
         SCALE
         ======================================================================== */
      scale: {
        '90': '0.9',
        '92': '0.92',
        '94': '0.94',
        '96': '0.96',
        '98': '0.98',
        '100': '1',
        '101': '1.01',
        '102': '1.02',
        '105': '1.05',
        '108': '1.08',
        '110': '1.1',
        '115': '1.15',
        '125': '1.25',
      },

      /* ========================================================================
         ROTATE
         ======================================================================== */
      rotate: {
        '-180': '-180deg',
        '-90': '-90deg',
        '-45': '-45deg',
        '-12': '-12deg',
        '-6': '-6deg',
        '-3': '-3deg',
        '-2': '-2deg',
        '-1': '-1deg',
        '0': '0',
        '1': '1deg',
        '2': '2deg',
        '3': '3deg',
        '6': '6deg',
        '12': '12deg',
        '45': '45deg',
        '90': '90deg',
        '180': '180deg',
      },
    },
  },
  plugins: [],
};

export default config;