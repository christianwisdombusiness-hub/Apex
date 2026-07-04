import { LoanProduct, RepaymentScheduleItem } from './types';

/**
 * Calculates a complete repayment schedule based on loan inputs and product specifications.
 */
export function generateRepaymentSchedule(
  loanId: string,
  principal: number,
  interestRateAnnual: number,
  tenureMonths: number,
  interestType: 'flat' | 'reducing',
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' = 'monthly'
): RepaymentScheduleItem[] {
  const schedule: RepaymentScheduleItem[] = [];
  const ratePerYear = interestRateAnnual / 100;
  
  // Calculate payments based on frequency
  let periods = tenureMonths;
  let intervalDays = 30;
  let ratePerPeriod = ratePerYear / 12;

  if (frequency === 'daily') {
    periods = tenureMonths * 30;
    intervalDays = 1;
    ratePerPeriod = ratePerYear / 360;
  } else if (frequency === 'weekly') {
    periods = tenureMonths * 4;
    intervalDays = 7;
    ratePerPeriod = ratePerYear / 52;
  } else if (frequency === 'quarterly') {
    periods = Math.ceil(tenureMonths / 3);
    intervalDays = 90;
    ratePerPeriod = ratePerYear / 4;
  }

  let remainingPrincipal = principal;
  const startDate = new Date();

  if (interestType === 'flat') {
    // Flat Rate Interest Formula
    const totalInterest = principal * ratePerYear * (tenureMonths / 12);
    const periodicInterest = totalInterest / periods;
    const periodicPrincipal = principal / periods;
    const periodicTotal = periodicPrincipal + periodicInterest;

    for (let i = 1; i <= periods; i++) {
      const dueDate = new Date(startDate);
      dueDate.setDate(startDate.getDate() + i * intervalDays);

      schedule.push({
        id: `${loanId}-rep-${i}`,
        loanId,
        installmentNo: i,
        dueDate: dueDate.toISOString().split('T')[0],
        principalDue: Math.round(periodicPrincipal * 100) / 100,
        interestDue: Math.round(periodicInterest * 100) / 100,
        totalDue: Math.round(periodicTotal * 100) / 100,
        amountPaid: 0,
        status: 'pending',
        penaltyAmount: 0,
      });
    }
  } else {
    // Reducing Balance (Equated Periodic Installments) Formula
    // PMT = P * [r(1+r)^n] / [(1+r)^n - 1]
    const r = ratePerPeriod;
    const n = periods;
    let periodicPayment = 0;

    if (r === 0) {
      periodicPayment = principal / n;
    } else {
      periodicPayment = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    }

    for (let i = 1; i <= periods; i++) {
      const interestDue = remainingPrincipal * r;
      let principalDue = periodicPayment - interestDue;

      // Handle floating point precision on last payment
      if (i === periods || principalDue > remainingPrincipal) {
        principalDue = remainingPrincipal;
      }

      remainingPrincipal -= principalDue;

      const dueDate = new Date(startDate);
      dueDate.setDate(startDate.getDate() + i * intervalDays);

      schedule.push({
        id: `${loanId}-rep-${i}`,
        loanId,
        installmentNo: i,
        dueDate: dueDate.toISOString().split('T')[0],
        principalDue: Math.round(principalDue * 100) / 100,
        interestDue: Math.round(interestDue * 100) / 100,
        totalDue: Math.round((principalDue + interestDue) * 100) / 100,
        amountPaid: 0,
        status: 'pending',
        penaltyAmount: 0,
      });
    }
  }

  return schedule;
}

/**
 * Performs a rule-based credit assessment.
 */
export function calculateCreditAssessment(
  monthlyIncome: number,
  monthlyExpenses: number,
  loanAmount: number,
  tenureMonths: number,
  interestRateAnnual: number,
  creditScore: number,
  interestType: 'flat' | 'reducing'
) {
  // 1. Calculate Monthly Debt Installment
  const ratePerYear = interestRateAnnual / 100;
  let monthlyInstallment = 0;

  if (interestType === 'flat') {
    const totalInterest = loanAmount * ratePerYear * (tenureMonths / 12);
    monthlyInstallment = (loanAmount + totalInterest) / tenureMonths;
  } else {
    const r = ratePerYear / 12;
    const n = tenureMonths;
    if (r === 0) {
      monthlyInstallment = loanAmount / n;
    } else {
      monthlyInstallment = (loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    }
  }

  // 2. Debt-to-Income (DTI) Ratio
  const totalDebts = monthlyExpenses + monthlyInstallment;
  const dtiRatio = Math.round((totalDebts / monthlyIncome) * 100);

  // 3. Affordability Score (0 - 100)
  // Higher income relative to debts = higher affordability
  const netIncome = monthlyIncome - monthlyExpenses;
  const freeCashflowRatio = netIncome > 0 ? (monthlyInstallment / netIncome) : 2; // > 1 is bad
  let affordabilityScore = 100 - Math.min(100, Math.round(freeCashflowRatio * 100));
  if (netIncome <= 0) affordabilityScore = 5;

  // 4. Verification simulation
  const employmentVerified = monthlyIncome > 1000;
  const incomeVerified = monthlyIncome > 0;

  // 5. Fraud and Risk Scoring
  let riskScore = 0;
  // Weightings: Credit Score (40%), DTI (40%), Affordability (20%)
  const creditScorePoints = Math.max(0, Math.min(100, ((creditScore - 300) / 550) * 100)); // normalized 300-850 to 0-100
  const dtiPoints = Math.max(0, 100 - dtiRatio);
  const affordabilityPoints = affordabilityScore;

  // Weighted score (high score = better/safer)
  const healthScore = Math.round(creditScorePoints * 0.4 + dtiPoints * 0.4 + affordabilityPoints * 0.2);
  riskScore = 100 - healthScore;

  let fraudRisk: 'low' | 'medium' | 'high' = 'low';
  if (riskScore > 65) fraudRisk = 'high';
  else if (riskScore > 35) fraudRisk = 'medium';

  // 6. Automatic recommendation
  let aiRecommendation = 'Approved: The customer meets all credit criteria with robust debt service capacity.';
  if (riskScore > 60) {
    aiRecommendation = 'Rejected: Highly elevated risk profile. Debt-to-Income is excessive and Credit Score is inadequate.';
  } else if (riskScore > 35) {
    aiRecommendation = 'Refer to Manager: Marginal affordability. Requires co-signer or higher collateral pledging.';
  } else if (dtiRatio > 50) {
    aiRecommendation = 'Refer to Manager: High Debt-to-Income ratio (exceeds 50%). Verify secondary income sources.';
  }

  return {
    debtToIncomeRatio: dtiRatio,
    affordabilityScore,
    employmentVerified,
    incomeVerified,
    fraudRisk,
    aiRecommendation,
    riskScore,
  };
}
