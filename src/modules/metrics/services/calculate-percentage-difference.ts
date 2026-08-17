interface CalculatePercentageDifference {
  currentValue: number;
  lastValue: number;
}

export function calculatePercentageDifference({
  currentValue,
  lastValue,
}: CalculatePercentageDifference) {
  const diffFromLastValue = currentValue - lastValue;

  const percentageDifference =
    diffFromLastValue !== 0 ? (diffFromLastValue / lastValue) * 100 : 0;

  return Number(percentageDifference.toFixed(2));
}
