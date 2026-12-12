// Stylised local day, one full cycle every 120 seconds at 1x.
export function solarState(minutes) {
  const angle = (minutes / 720 - 0.5) * Math.PI;
  const height = Math.sin(angle);
  const t = Math.max(0, Math.min(1, (height + 0.15) / 0.42));
  return {
    east: Math.cos(angle),
    height,
    daylight: t * t * (3 - 2 * t),
    twilight: Math.exp(-((height - 0.08) ** 2) / 0.032),
  };
}

export function advance(minutes, seconds, rate) {
  return (minutes + seconds * 12 * rate) % 1440;
}
