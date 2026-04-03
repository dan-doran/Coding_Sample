'use client';

import { createContext } from 'react';

export const DisclosureContext = createContext<{
  opened: boolean;
  toggle: () => void;
}>({
  opened: false,
  toggle: () => {},
});
