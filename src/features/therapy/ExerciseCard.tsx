import { router } from 'expo-router';
import { Bookmark, BookmarkCheck } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { PressableScale } from '@/components/PressableScale';
import { DraftTag, Tag } from '@/components/Tag';
import { Text } from '@/components/Text';
import type { Exercise } from '@/lib/content-schema';
import { copy, fill, minutes } from '@/lib/copy';
import { useStore } from '@/lib/store';
import { useStyles, type Theme } from '@/theme';
import { ExercisePreview } from './ExercisePreview';

export function ExerciseCard({ exercise }: { exercise: Exercise }) {
  const s = useStyles(styles);
  const { favorites, toggleFavorite } = useStore();
  const [pressed, setPressed] = useState(false);
  const fav = favorites.includes(exercise.id);
  const type = copy.therapy.types[exercise.type];

  return (
    <View style={s.wrap}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={fill(copy.therapy.cardA11y, {
          title: exercise.title,
          type,
          duration: minutes(exercise.durationMin),
        })}
        accessibilityHint={exercise.summary}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        onHoverIn={() => setPressed(true)}
        onHoverOut={() => setPressed(false)}
        onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } })}
        style={s.card}
      >
        <View style={s.top}>
          <ExercisePreview exercise={exercise} active={pressed} />
          <View style={s.text}>
            <Text variant="heading">{exercise.title}</Text>
            <Text variant="small" color="textSoft">
              {exercise.summary}
            </Text>
          </View>
        </View>
        <View style={s.tags}>
          <Tag label={type} />
          <Tag label={minutes(exercise.durationMin)} tone="outline" />
          {exercise.approach ? <Tag label={exercise.approach} tone="outline" /> : null}
          <DraftTag status={exercise.reviewStatus} />
        </View>
      </PressableScale>
      <IconButton
        icon={fav ? BookmarkCheck : Bookmark}
        label={fav ? copy.therapy.unfavorite : copy.therapy.favorite}
        selected={fav}
        onPress={() => toggleFavorite(exercise.id)}
        style={s.fav}
      />
    </View>
  );
}

const styles = (t: Theme) =>
  StyleSheet.create({
    wrap: { position: 'relative' },
    card: {
      gap: t.spacing.md,
      padding: t.spacing.lg,
      borderRadius: t.radii.card,
      borderWidth: t.borderWidth.hairline,
      borderColor: t.colors.line,
      backgroundColor: t.colors.surface,
    },
    top: { flexDirection: 'row', alignItems: 'flex-start', gap: t.spacing.md, paddingRight: t.spacing.xl },
    text: { flex: 1, gap: t.spacing.xxs },
    tags: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.xs },
    fav: { position: 'absolute', top: t.spacing.sm, right: t.spacing.sm },
  });
