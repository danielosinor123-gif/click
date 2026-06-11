import { useCallback, useState } from 'react';

import { addClick, removeClick } from '@/lib/api/clicks';
import type { ClickTargetType } from '@/lib/types';

export function useClickToggle(
  userId: string | undefined,
  initialClicked: Set<string>
) {
  const [clickedIds, setClickedIds] = useState(initialClicked);

  const toggle = useCallback(
    async (targetId: string, targetType: ClickTargetType, currentCount: number, onCountChange: (n: number) => void) => {
      if (!userId) return;

      const isClicked = clickedIds.has(targetId);

      try {
        if (isClicked) {
          await removeClick(userId, targetId, targetType);
          setClickedIds((prev) => {
            const next = new Set(prev);
            next.delete(targetId);
            return next;
          });
          onCountChange(Math.max(currentCount - 1, 0));
        } else {
          await addClick(userId, targetId, targetType);
          setClickedIds((prev) => new Set(prev).add(targetId));
          onCountChange(currentCount + 1);
        }
      } catch {
        // ignore duplicate click errors
      }
    },
    [clickedIds, userId]
  );

  return { clickedIds, setClickedIds, toggle };
}
