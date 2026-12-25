// A time in ms the way cubers write it: 9.87, 1:05.30. Hundredths are cut off, not rounded
export const timeText = ms => {
  const hundredths = Math.floor(ms / 10), minutes = Math.floor(hundredths / 6000), rest = hundredths % 6000;
  const seconds = `${Math.floor(rest / 100)}.${String(rest % 100).padStart(2, '0')}`;
  return minutes ? `${minutes}:${seconds.padStart(5, '0')}` : seconds;
};
