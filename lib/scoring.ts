export function calculateStars(steps: number, parSteps?: number[]) {
  if (!parSteps || parSteps.length < 3) {
    return 3;
  }

  const [three, two, one] = parSteps;
  if (steps <= three) return 3;
  if (steps <= two) return 2;
  if (steps <= one) return 1;
  return 0;
}
