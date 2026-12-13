// Keep the shareable URL in step with the open view, preserving a spot beneath it.
export function setMode(mode, site, view) {
  const url = new URL(location.href);
  if (mode) url.searchParams.set('mode', mode);
  else url.searchParams.delete('mode');
  if (site) url.searchParams.set('site', site);
  else url.searchParams.delete('site');
  if (site && view) url.searchParams.set('view', view);
  else url.searchParams.delete('view');
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}
