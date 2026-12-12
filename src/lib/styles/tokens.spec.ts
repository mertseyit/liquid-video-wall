import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { colors } from './tokens';

const css = readFileSync('src/lib/styles/tokens.css', 'utf8');
const cssVar = (name: string) =>
	css
		.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]
		.trim()
		.toLowerCase();

test('tokens.ts colors mirror tokens.css', () => {
	expect(cssVar('color-bg')).toBe(colors.bg.toLowerCase());
	expect(cssVar('color-ink')).toBe(colors.ink.toLowerCase());
	expect(cssVar('color-accent-from')).toBe(colors.accentFrom.toLowerCase());
	expect(cssVar('color-accent-to')).toBe(colors.accentTo.toLowerCase());
	expect(colors.bg).toBe('#EEF2F8');
	expect(colors.ink).toBe('#0F2340');
});
