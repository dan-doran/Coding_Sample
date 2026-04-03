import type { PropsWithChildren } from 'react';
import classes from './page.module.css';

export default function Layout({ children }: Readonly<PropsWithChildren>) {
  return <article className={classes.section}>{children}</article>;
}
