import { useState, useCallback } from 'react';
import { mmkv } from '@/services/storage';

/**
 * Persists favorite channel IDs per device using MMKV.
 * Key format: "fav_channels_{deviceId}"
 */

function storageKey(deviceId: number): string {
  return `fav_channels_${deviceId}`;
}

function loadFavorites(deviceId: number): Set<number> {
  const raw = mmkv.getString(storageKey(deviceId));
  if (!raw) return new Set();
  try {
    const arr: number[] = JSON.parse(raw);
    return new Set(arr);
  } catch {
    return new Set();
  }
}

function saveFavorites(deviceId: number, favorites: Set<number>): void {
  mmkv.set(storageKey(deviceId), JSON.stringify([...favorites]));
}

export function useFavoriteChannels(deviceId: number) {
  const [favorites, setFavorites] = useState<Set<number>>(() =>
    loadFavorites(deviceId),
  );

  const toggleFavorite = useCallback(
    (channelId: number) => {
      setFavorites(prev => {
        const next = new Set(prev);
        if (next.has(channelId)) {
          next.delete(channelId);
        } else {
          next.add(channelId);
        }
        saveFavorites(deviceId, next);
        return next;
      });
    },
    [deviceId],
  );

  const isFavorite = useCallback(
    (channelId: number) => favorites.has(channelId),
    [favorites],
  );

  return { isFavorite, toggleFavorite };
}
