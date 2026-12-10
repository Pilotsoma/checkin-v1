import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { copy } from '@/lib/copy';
import { useHaptics } from '@/lib/haptics';
import { useStyles, type Theme } from '@/theme';
import { CrisisResources } from './CrisisResources';
import { PressableScale } from './PressableScale';
import { Sheet } from './Sheet';
import { Text } from './Text';

type HelpContext = { openHelp: () => void };
const Ctx = createContext<HelpContext>({ openHelp: () => {} });

/** Hosts the one crisis sheet for the whole app. */
export function HelpProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openHelp = useCallback(() => setOpen(true), []);
  const value = useMemo(() => ({ openHelp }), [openHelp]);
  const s = useStyles(styles);

  return (
    <Ctx.Provider value={value}>
      {children}
      <Sheet visible={open} onClose={() => setOpen(false)} accessibilityLabel={copy.help.sheetTitle}>
        <View style={s.sheet}>
          <View style={s.intro}>
            <Text variant="heading" accessibilityRole="header">
              {copy.help.sheetTitle}
            </Text>
            <Text color="textSoft">{copy.help.sheetBody}</Text>
          </View>
          <CrisisResources />
        </View>
      </Sheet>
    </Ctx.Provider>
  );
}

export const useHelp = () => useContext(Ctx);

/** "Need help now?": small, calm, and on every screen. */
export function HelpButton() {
  const { openHelp } = useHelp();
  const haptics = useHaptics();
  const s = useStyles(styles);
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={copy.help.buttonA11y}
      hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
      onPress={() => {
        haptics.tap();
        openHelp();
      }}
      style={s.button}
    >
      <View style={s.dot} />
      <Text variant="label">{copy.help.button}</Text>
    </PressableScale>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    sheet: { gap: t.spacing.xl, paddingRight: t.spacing.xl },
    intro: { gap: t.spacing.xs, paddingRight: t.spacing.lg },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.xs,
      minHeight: t.hitTarget - t.spacing.xs,
      paddingHorizontal: t.spacing.md,
      borderRadius: t.radii.pill,
      borderWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
      backgroundColor: t.colors.surface,
    },
    dot: {
      width: t.spacing.xs,
      height: t.spacing.xs,
      borderRadius: t.radii.pill,
      backgroundColor: t.colors.accent,
    },
  });
