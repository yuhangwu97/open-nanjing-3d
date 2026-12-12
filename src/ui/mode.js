// Keep the shareable URL in step with the open view, preserving a spot beneath it.
export function setMode(mode) {
  const url = new URL(location.href);
  if (mode) url.searchParams.set('mode', mode);
  else url.searchParams.delete('mode');
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}
