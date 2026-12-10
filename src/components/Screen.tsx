import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { copy } from '@/lib/copy';
import { useStyles, useTheme, type Theme } from '@/theme';
import { HelpButton } from './Help';
import { IconButton } from './IconButton';

type Props = {
  children: ReactNode;
  /** show a back arrow (true = router.back) */
  back?: boolean | (() => void);
  /** replaces the back arrow, e.g. the small heart on Home */
  headerLeft?: ReactNode;
  /** content between left and the help button */
  headerCenter?: ReactNode;
  /** "Need help now?" is on every screen; only the crisis sheet itself hides it */
  help?: boolean;
  scroll?: boolean;
  /** pinned under the content: the screen's one primary action */
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  /** let a background drawn behind the screen show through */
  transparent?: boolean;
};

export function Screen({
  children,
  back,
  headerLeft,
  headerCenter,
  help = true,
  scroll = true,
  footer,
  contentStyle,
  transparent,
}: Props) {
  const t = useTheme();
  const s = useStyles(styles);
  const insets = useSafeAreaInsets();

  const onBack = typeof back === 'function' ? back : () => (router.canGoBack() ? router.back() : router.replace('/'));

  const body = <View style={[s.column, contentStyle]}>{children}</View>;

  return (
    <KeyboardAvoidingView
      style={[s.root, transparent && s.clear, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={s.header}>
        <View style={s.headerInner}>
          <View style={s.headerSide}>
            {back ? <IconButton icon={ArrowLeft} label={copy.common.back} onPress={onBack} /> : headerLeft}
          </View>
          <View style={s.headerCenter}>{headerCenter}</View>
          <View style={[s.headerSide, s.headerRight]}>{help ? <HelpButton /> : null}</View>
        </View>
      </View>
      {scroll ? (
        <ScrollView
          style={s.flex}
          contentContainerStyle={s.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {body}
        </ScrollView>
      ) : (
        <View style={[s.flex, s.fixedContent]}>{body}</View>
      )}
      {footer ? (
        <View style={[s.footer, transparent && s.clear, { paddingBottom: insets.bottom + t.spacing.md }]}>
          <View style={s.footerInner}>{footer}</View>
        </View>
      ) : (
        <View style={{ height: insets.bottom }} />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.colors.bg },
    flex: { flex: 1 },
    clear: { backgroundColor: 'transparent' },
    header: { paddingHorizontal: t.spacing.screen - t.spacing.sm, paddingTop: t.spacing.xs },
    headerInner: {
      width: '100%',
      maxWidth: t.maxContentWidth + t.spacing.sm * 2,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: t.hitTarget + t.spacing.xs,
    },
    headerSide: { minWidth: t.hitTarget, flexDirection: 'row', alignItems: 'center' },
    headerCenter: { flex: 1, alignItems: 'center' },
    headerRight: { justifyContent: 'flex-end', paddingRight: t.spacing.sm },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: t.spacing.screen,
      paddingTop: t.spacing.lg,
      paddingBottom: t.spacing.xxl,
    },
    fixedContent: { paddingHorizontal: t.spacing.screen, paddingTop: t.spacing.lg },
    column: { flexGrow: 1, width: '100%', maxWidth: t.maxContentWidth, alignSelf: 'center' },
    footer: {
      paddingHorizontal: t.spacing.screen,
      paddingTop: t.spacing.md,
      backgroundColor: t.colors.bg,
    },
    footerInner: { width: '100%', maxWidth: t.maxContentWidth, alignSelf: 'center' },
  });
