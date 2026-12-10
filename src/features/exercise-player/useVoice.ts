import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useRef } from 'react';

import { audioFiles } from '@/lib/content';
import { useStore } from '@/lib/store';

/**
 * Plays recorded guidance from assets/audio when the file exists and voice is on.
 * Missing files are skipped silently: every exercise works with text and haptics alone.
 */
export function useVoice() {
  const { settings } = useStore();
  const player = useRef<AudioPlayer | null>(null);

  const stop = useCallback(() => {
    try {
      player.current?.remove();
    } catch {
      // already released
    }
    player.current = null;
  }, []);

  useEffect(() => stop, [stop]);

  const play = useCallback(
    (file?: string) => {
      stop();
      if (!file || !settings.voice) return;
      const source = audioFiles[file];
      if (!source) return;
      try {
        const p = createAudioPlayer(source);
        p.play();
        player.current = p;
      } catch {
        // audio is a nice-to-have; never let it break an exercise
      }
    },
    [settings.voice, stop],
  );

  return { play, stop, has: (file?: string) => !!file && !!audioFiles[file] };
}
