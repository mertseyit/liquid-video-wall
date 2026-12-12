// DESIGN.md'den üretildi; tokens.css ile aynı değerler (tokens.spec.ts kontrol eder).
// Shader uniform'ları ve canvas2D çizimleri için.

export const colors = {
	bg: '#EEF2F8',
	ink: '#0F2340',
	text: '#3B4B63',
	textMuted: '#5A6A82',
	accentFrom: '#2F5EA8',
	accentTo: '#7AA3DC',
	success: '#22A06B',
	liquid1: '#6F97CF',
	liquid2: '#9AB6DE',
	liquid3: '#C9D8EE',
	white: '#FFFFFF'
} as const;

export const fonts = {
	sans: 'Plus Jakarta Sans Variable',
	mono: 'JetBrains Mono'
} as const;
