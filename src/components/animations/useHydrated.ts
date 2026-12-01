import { useSyncExternalStore } from 'react';

const subscribeNever = () => () => {};

// A button that needs JavaScript is in the static HTML as hidden, so a visitor without JavaScript never sees a dead control.
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribeNever, () => true, () => false);
}
