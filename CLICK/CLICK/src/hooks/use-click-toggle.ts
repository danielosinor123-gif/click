import { useCallback, useRef, useState } from 'react';

import { addClick, removeClick } from '@/lib/api/clicks';
import { isDuplicateKeyError } from '@/lib/api/errors';
import type { ClickTargetType } from '@/lib/types';

export function useClickToggle(
  userId: string | undefined,
  initialClicked: Set<string>,
  onError?: (message: string) => void
) {
  const [clickedIds, setClickedIds] = useState(initialClicked);
  const pendingRef = useRef(new Set<string>());

  const toggle = useCallback(
    async (
      targetId: string,
      targetType: ClickTargetType,
      currentCount: number,
      onCountChange: (n: number) => void
    ) => {
      if (!userId) return;
      if (pendingRef.current.has(targetId)) return;

      pendingRef.current.add(targetId);

      let isClicked = false;
      setClickedIds((prev) => {
        isClicked = prev.has(targetId);
        return prev;
      });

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
      } catch (err) {
        if (isDuplicateKeyError(err)) {
          setClickedIds((prev) => new Set(prev).add(targetId));
          return;
        }

        const message =
          err instanceof Error ? err.message : 'Could not update click. Please try again.';
        onError?.(message);
      } finally {
        pendingRef.current.delete(targetId);
      }
    },
    [userId, onError]
  );

  return { clickedIds, setClickedIds, toggle };
}
