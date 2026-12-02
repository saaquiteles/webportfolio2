'use client';

import { useEffect } from 'react';
import { takeArrival } from './arrival';

export function ArrivalFocus() {
  useEffect(() => {
    if (!takeArrival()) return;
    const heading = document.querySelector('h1');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus();
  }, []);

  return null;
}
