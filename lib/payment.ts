export const calculatePayment = (
  price: number,
  additionalFees: number,
  downPayment: number,
  annualInterestRate: number,
  termMonths: number,
  paymentsPerYear: number
): number | null => {
  const loanAmount = price + additionalFees - downPayment;

  if (
    !Number.isFinite(price) ||
    !Number.isFinite(additionalFees) ||
    !Number.isFinite(downPayment) ||
    !Number.isFinite(loanAmount) ||
    !Number.isFinite(annualInterestRate) ||
    !Number.isFinite(termMonths) ||
    !Number.isFinite(paymentsPerYear) ||
    loanAmount <= 0 ||
    price <= 0 ||
    additionalFees < 0 ||
    downPayment < 0 ||
    downPayment > price ||
    annualInterestRate < 0 ||
    termMonths <= 0 ||
    paymentsPerYear <= 0
  ) {
    return null;
  }

  const numberOfPayments = (termMonths / 12) * paymentsPerYear;
  const periodicRate = annualInterestRate / 100 / paymentsPerYear;

  let payment: number;

  if (periodicRate === 0) {
    payment = loanAmount / numberOfPayments;
  } else {
    const rateFactor = Math.pow(1 + periodicRate, numberOfPayments);
    payment =
      (loanAmount * periodicRate * rateFactor) /
      (rateFactor - 1);
  }

  return Number.isFinite(payment) && payment > 0 ? payment : null;
};
