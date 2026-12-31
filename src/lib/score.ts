export function score(target: string, value: string, ms: number) {
  const correct = Array.from(value).filter((ch, i) => target[i] === ch).length;
  return {
    wpm: ms >= 1000 ? Math.round((correct * 12000) / ms) : 0,
    accuracy: value.length ? Math.round((100 * correct) / value.length) : 100,
  };
}
