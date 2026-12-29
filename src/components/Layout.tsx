import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { conference, dates, image, publicTracks, trackLink } from '../conference';
import { getNavigationEffects, getPageTitle, normalizePathname } from '../navigation';

const links = [{ to: '/', text: 'Home' }, { to: '/schedule', text: 'Schedule' }, { to: '/speakers', text: 'Speakers' }];
const footerNavigationState = { scrollToMain: true };

function Header() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  useEffect(() => { setOpen(false); }, [location]);
  return <header className="site-header" id="top" tabIndex={-1} onBlur={event => {
    if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} onKeyDown={event => {
    if (event.key === 'Escape' && open) { setOpen(false); menuButton.current?.focus(); }
  }}>
    <Link className="brand" to="/" aria-label={`${conference.name} home`}><img src={image('logo.svg')} width="192" height="31" alt="DevHorizon_26" /></Link>
    <button ref={menuButton} className="menu-button square-button" type="button" aria-expanded={open} aria-controls="primary-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
      <img src={image(open ? 'icon-cross.svg' : 'icon-menu.svg')} alt="" width="20" height="20" />
    </button>
    <nav id="primary-nav" aria-label="Primary navigation" className={`primary-nav${open ? ' is-open' : ''}`}>
      {links.map(link => <NavLink key={link.to} end={link.to === '/'} to={link.to} onClick={() => {
        if (open && normalizePathname(location.pathname) === link.to) menuButton.current?.focus();
      }}>{link.text}</NavLink>)}
    </nav>
  </header>;
}

function Footer() {
  return <footer className="site-footer">
    <div className="footer-content">
      <div className="footer-info"><Link to="/" state={footerNavigationState} className="brand" aria-label={`${conference.name} home`}><img src={image('logo.svg')} width="192" height="31" alt="DevHorizon_26" /></Link>
        <p>A three-day conference for engineers who build the interfaces humans use every day.</p>
      </div>
      <div className="footer-columns">
        <nav aria-label="Footer navigation"><h2>// Navigate</h2><ul>{links.map(link => <li key={link.to}><Link to={link.to} state={footerNavigationState}>{link.text}</Link></li>)}</ul></nav>
        <nav aria-label="Conference tracks"><h2>// Tracks</h2><ul>{publicTracks.map(track => <li key={track.id}><Link to={trackLink(track)} state={footerNavigationState}>{track.name}</Link></li>)}</ul></nav>
        <section><h2>// Venue</h2><p>{conference.location.venue}<br />{conference.location.city}, {conference.location.state}<br />{dates}</p></section>
      </div>
    </div>
    <div className="footer-bottom">
      <p>© 2026 DevHorizon. All rights reserved.</p>
      <p className="footer-credit">Coded by <a href="https://github.com/yehudahason">Yehuda Hason</a></p>
      <a href="#top">Back to top ↑</a>
    </div>
  </footer>;
}

export function Layout() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(location.pathname);
  const pathname = normalizePathname(location.pathname);
  useEffect(() => {
    document.title = getPageTitle(pathname);
  }, [pathname]);
  useEffect(() => {
    const { scrollToTop, focusMain } = getNavigationEffects(previousPath.current, location, navigationType);
    previousPath.current = location.pathname;
    if (scrollToTop) window.scrollTo(0, 0);
    if (focusMain && !document.querySelector('dialog[open]')) document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [location, navigationType]);
  return <div className="site-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Header /><Outlet /><Footer />
  </div>;
}
