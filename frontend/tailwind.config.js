import typography from '@tailwindcss/typography';
import containerQueries from '@tailwindcss/container-queries';
import animate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ['class'],
    content: ['index.html', 'src/**/*.{js,ts,jsx,tsx,html,css}'],
    theme: {
        container: {
            center: true,
            padding: '2rem',
            screens: {
                '2xl': '1400px'
            }
        },
        extend: {
            colors: {
                border: 'oklch(var(--border))',
                input: 'oklch(var(--input))',
                ring: 'oklch(var(--ring) / <alpha-value>)',
                background: 'oklch(var(--background))',
                foreground: 'oklch(var(--foreground))',
                primary: {
                    DEFAULT: 'oklch(var(--primary) / <alpha-value>)',
                    foreground: 'oklch(var(--primary-foreground))'
                },
                secondary: {
                    DEFAULT: 'oklch(var(--secondary) / <alpha-value>)',
                    foreground: 'oklch(var(--secondary-foreground))'
                },
                destructive: {
                    DEFAULT: 'oklch(var(--destructive) / <alpha-value>)',
                    foreground: 'oklch(var(--destructive-foreground))'
                },
                muted: {
                    DEFAULT: 'oklch(var(--muted) / <alpha-value>)',
                    foreground: 'oklch(var(--muted-foreground) / <alpha-value>)'
                },
                accent: {
                    DEFAULT: 'oklch(var(--accent) / <alpha-value>)',
                    foreground: 'oklch(var(--accent-foreground))'
                },
                popover: {
                    DEFAULT: 'oklch(var(--popover))',
                    foreground: 'oklch(var(--popover-foreground))'
                },
                card: {
                    DEFAULT: 'oklch(var(--card))',
                    foreground: 'oklch(var(--card-foreground))'
                },
                chart: {
                    1: 'oklch(var(--chart-1))',
                    2: 'oklch(var(--chart-2))',
                    3: 'oklch(var(--chart-3))',
                    4: 'oklch(var(--chart-4))',
                    5: 'oklch(var(--chart-5))'
                },
                sidebar: {
                    DEFAULT: 'oklch(var(--sidebar))',
                    foreground: 'oklch(var(--sidebar-foreground))',
                    primary: 'oklch(var(--sidebar-primary))',
                    'primary-foreground': 'oklch(var(--sidebar-primary-foreground))',
                    accent: 'oklch(var(--sidebar-accent))',
                    'accent-foreground': 'oklch(var(--sidebar-accent-foreground))',
                    border: 'oklch(var(--sidebar-border))',
                    ring: 'oklch(var(--sidebar-ring))'
                },
                studio: {
                    bg: 'oklch(0.12 0.005 260)',
                    panel: 'oklch(0.14 0.007 260)',
                    surface: 'oklch(0.18 0.01 260)',
                    border: 'oklch(0.28 0.01 260)',
                    amber: 'oklch(0.78 0.19 55)',
                    'amber-glow': 'oklch(0.85 0.22 55)',
                    teal: 'oklch(0.72 0.17 195)',
                    'teal-glow': 'oklch(0.78 0.19 195)',
                    green: 'oklch(0.72 0.2 145)',
                    muted: 'oklch(0.45 0.01 260)',
                    dim: 'oklch(0.35 0.01 260)'
                }
            },
            fontFamily: {
                mono: ['"Share Tech Mono"', 'Courier New', 'monospace'],
                display: ['"Orbitron"', 'monospace'],
                ui: ['"Rajdhani"', 'sans-serif']
            },
            borderRadius: {
                lg: 'var(--radius)',
                md: 'calc(var(--radius) - 2px)',
                sm: 'calc(var(--radius) - 4px)'
            },
            boxShadow: {
                xs: '0 1px 2px 0 rgba(0,0,0,0.05)',
                'neon-amber': '0 0 12px oklch(0.78 0.19 55 / 0.6)',
                'neon-teal': '0 0 12px oklch(0.72 0.17 195 / 0.6)',
                'neon-green': '0 0 12px oklch(0.72 0.2 145 / 0.6)',
                'panel': '0 4px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)'
            },
            keyframes: {
                'accordion-down': {
                    from: { height: '0' },
                    to: { height: 'var(--radix-accordion-content-height)' }
                },
                'accordion-up': {
                    from: { height: 'var(--radix-accordion-content-height)' },
                    to: { height: '0' }
                },
                'pulse-amber': {
                    '0%, 100%': { boxShadow: '0 0 8px oklch(0.78 0.19 55 / 0.4)' },
                    '50%': { boxShadow: '0 0 20px oklch(0.85 0.22 55 / 0.9)' }
                },
                'led-blink': {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0.3' }
                }
            },
            animation: {
                'accordion-down': 'accordion-down 0.2s ease-out',
                'accordion-up': 'accordion-up 0.2s ease-out',
                'pulse-amber': 'pulse-amber 1s ease-in-out infinite',
                'led-blink': 'led-blink 1s ease-in-out infinite'
            }
        }
    },
    plugins: [typography, containerQueries, animate]
};
