'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { BookOpen, FlaskConical, ChartNoAxesCombined, RotateCcw, Search, Info, ArrowUpRight, Layers3 } from 'lucide-react';
import copy from '@/data/lab-ui.vi.json';
import { LabDialog } from './lab-dialog';

export function Brand() {
  return <div className="brand"><div className="brand-icon"><Layers3 size={23} aria-hidden="true" /></div><div className="brand-name">{copy.brand}<br /><span>{copy.brandSub}</span></div></div>;
}

export function LabShell({ children, previewHref }: { children: React.ReactNode; previewHref: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [about, setAbout] = useState(false);
  const [query, setQuery] = useState('');
  const navigation = [
    { label: copy.nav.roadmap, href: '/', icon: BookOpen },
    { label: copy.nav.lab, href: previewHref, icon: FlaskConical },
    { label: copy.nav.review, href: '/review', icon: RotateCcw },
    { label: copy.nav.progress, href: '/settings', icon: ChartNoAxesCombined },
  ];
  function navItems(mobile: boolean) {
    return navigation.map(item => {
      const Icon = item.icon;
      const active = item.href === '/' ? pathname === '/' : pathname === item.href;
      return item.href ? <Link key={item.label} href={item.href} className={`${mobile ? '' : 'nav-item'} ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined} aria-label={item.label}><Icon className="svg-icon" aria-hidden="true" /><span>{item.label}</span></Link> :
        <button type="button" key={item.label} disabled className={mobile ? '' : 'nav-item'} aria-label={`${item.label} · ${copy.nav.soon}`}><Icon className="svg-icon" aria-hidden="true" /><span>{item.label}<small className="nav-soon">{copy.nav.soon}</small></span></button>;
    });
  }
  return <div className="app">
    <aside className="sidebar"><Link href="/" className="brand-link" aria-label={copy.brand}><Brand /></Link><nav className="sidebar-nav" aria-label={copy.a11y.navigation}>{navItems(false)}</nav><div className="sidebar-bottom"><strong>{copy.brand} {copy.brandSub}</strong><p>{copy.tagline}</p><ArrowUpRight size={17} aria-hidden="true" /></div></aside>
    <div className="app-main"><header className="topbar">
      <form className="header-search" role="search" onSubmit={event => { event.preventDefault(); router.push(`/?q=${encodeURIComponent(query)}`); }}><Search size={17} aria-hidden="true" /><input aria-label={copy.search} placeholder={copy.search} value={query} onChange={event => setQuery(event.target.value)} /><button type="submit" className="search-submit" aria-label={copy.a11y.search}><ArrowUpRight size={17} /></button></form>
      <div className="user-row"><span className="header-tagline">{copy.tagline}</span><button className="icon-button" aria-label={copy.drawer.about} onClick={() => setAbout(true)}><Info size={19} /></button><span className="avatar" aria-hidden="true">✦</span></div>
      <div className="mobile-header"><Link href="/" className="brand-link"><Brand /></Link><button className="icon-button" aria-label={copy.drawer.about} onClick={() => setAbout(true)}><Info size={20} /></button></div>
    </header><main className="main-width" id="main-content" tabIndex={-1}>{children}</main></div>
    <nav className="mobile-nav" aria-label={copy.a11y.mobileNavigation}>{navItems(true)}</nav>
    <LabDialog open={about} title={copy.drawer.about} onClose={() => setAbout(false)}><div className="drawer-note">{copy.drawer.aboutBody}</div><p>{copy.tagline}</p></LabDialog>
  </div>;
}
