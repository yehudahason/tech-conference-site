export function normalizePathname(pathname: string) {
  return pathname.replace(/\/+$/, '') || '/';
}

export function getPageTitle(pathname: string) {
  const path = normalizePathname(pathname);
  const page = path === '/schedule' ? 'Schedule' : path === '/speakers' ? 'Speakers' : '';
  return `${page ? `${page} | ` : ''}DevHorizon 2026`;
}

export function getNavigationEffects(
  previousPath: string,
  location: { pathname: string; hash: string; state?: { scrollToMain?: boolean } | null },
  navigationType: 'PUSH' | 'REPLACE' | 'POP',
) {
  // Let native anchor navigation handle scrolling and focus, including on reload.
  if (location.hash) return { scrollToTop: false, focusMain: false };

  const changedPage = normalizePathname(previousPath) !== normalizePathname(location.pathname);
  // A link to the current URL replaces history rather than pushing it. Footer
  // links explicitly mark that intent, unlike in-place filter and modal changes.
  const scrollToTop = navigationType === 'PUSH' || (navigationType === 'REPLACE' && location.state?.scrollToMain === true);
  return { scrollToTop, focusMain: changedPage || scrollToTop };
}
