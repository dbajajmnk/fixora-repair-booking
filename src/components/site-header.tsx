import Link from 'next/link';
import { Wrench, ShieldCheck } from 'lucide-react';

export function SiteHeader({ privateView = false }: { privateView?: boolean }) {
  return (
    <header className="header">
      <Link href="/" className="brand" aria-label="Fixora home">
        <span className="brand-icon"><Wrench size={21} aria-hidden="true" /></span>
        <span className="wordmark">fixora<span>.</span></span>
      </Link>
      <span className="tagline"><ShieldCheck size={17} aria-hidden="true" />{privateView ? 'Private booking' : 'No upfront payment'}</span>
    </header>
  );
}
