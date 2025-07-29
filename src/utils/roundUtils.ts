export const roundUpToNearest = (
  value: number,
  step: number = 1000
): number => {
  return Math.ceil(value / step) * step;
};
