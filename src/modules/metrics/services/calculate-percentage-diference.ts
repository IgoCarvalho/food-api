interface CalculatePercentageDiference {
  currentValue: number;
  lastValue: number;
}

export function calculatePercentageDiference({
  currentValue,
  lastValue,
}: CalculatePercentageDiference) {
  const diffFromLastValue = currentValue - lastValue;

  const percentageDifference =
    diffFromLastValue !== 0 ? (diffFromLastValue / lastValue) * 100 : 0;

  return Number(percentageDifference.toFixed(2));
}
