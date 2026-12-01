/** The legs alternate their planted pose every half-cycle at the body's lowest point. */
export const gaitRate = 4.8;
export const initialGait = -Math.PI / 5;
export function plantedFoot(previous: number, next: number) {
  return Math.floor(previous / Math.PI) !== Math.floor(next / Math.PI);
}
