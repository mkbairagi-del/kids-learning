export const color = {
  accent: '#0E7490', onAccent: '#FFFFFF', surface: '#FFFFFF', surfaceAlt: '#FFF8EC',
  text: '#17324D', textMuted: '#52667A', border: '#D4DEE8', focus: '#F59E0B',
};
export const space = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48] as const;
export const radius = { sm: 8, md: 12, lg: 18 } as const;
export const size = { border: 2, ring: 4, choiceMin: 84, touchPrimary: 64, icon: 44, glyph: 64, glyphLg: 72 } as const;
export const type = {
  base: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const },
  lg: { fontSize: 20, lineHeight: 28, fontWeight: '700' as const },
  xl: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const },
};
export const shadow = {
  card: { shadowColor: '#17324D', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  buttonPressed: { shadowOpacity: 0.02, elevation: 0 },
};
