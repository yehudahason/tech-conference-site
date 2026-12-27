import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

export function PrimaryLink({ to, children, light = false }: { to: string; children: ReactNode; light?: boolean }) {
  return <Link to={to} className={`primary-button${light ? ' light' : ''}`}>{children}<span className="arrow-icon" aria-hidden="true" /></Link>;
}
