'use client';

import { useDisclosure } from '@mantine/hooks';
import { type PropsWithChildren } from 'react';
import { DisclosureContext } from './disclosure-context';

export default function DisclosureWrapper({
  children,
  open = false,
}: PropsWithChildren<{ open?: boolean }>) {
  const [opened, { toggle }] = useDisclosure(open);

  return (
    <DisclosureContext.Provider value={{ opened, toggle }}>
      {children}
    </DisclosureContext.Provider>
  );
}
