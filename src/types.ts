export type UserRole = 'admin' | 'manager' | 'officer' | 'accountant' | 'customer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  branchId?: string;
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  managerName: string;
  totalLoans: number;
  activeLoans: number;
}

export interface LoanProduct {
  id: string;
  name: string;
  description: string;
  minAmount: number;
  maxAmount: number;
  interestRate: number; // Annual interest percentage
  lateFee: number; // Percentage on unpaid amortization
  processingFee: number; // Flat amount
  insuranceFee: number; // Flat amount
  tenureMonths: number;
  gracePeriodDays: number;
  interestType: 'flat' | 'reducing';
  repaymentFrequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  requiredDocs: string[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  nationalId: string;
  address: string;
  occupation: string;
  employer: string;
  monthlySalary: number;
  bankDetails: {
    bankName: string;
    accountNo: string;
    routingNo: string;
  };
  creditScore: number;
  kycStatus: 'pending' | 'verified' | 'rejected';
  kycComments?: string;
  guarantor: {
    name: string;
    phone: string;
    nationalId: string;
  };
}

export interface RepaymentScheduleItem {
  id: string;
  loanId: string;
  installmentNo: number;
  dueDate: string;
  principalDue: number;
  interestDue: number;
  totalDue: number;
  amountPaid: number;
  datePaid?: string;
  status: 'pending' | 'paid' | 'late' | 'partial';
  penaltyAmount: number;
}

export interface LoanApplication {
  id: string;
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
  amount: number;
  tenureMonths: number;
  interestRate: number;
  interestType: 'flat' | 'reducing';
  status: 'draft' | 'submitted' | 'document_verified' | 'credit_assessed' | 'manager_review' | 'approved' | 'disbursed' | 'active' | 'completed' | 'rejected';
  repaymentSchedule: RepaymentScheduleItem[];
  repaymentFrequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  outstandingBalance: number;
  dateApplied: string;
  dateApproved?: string;
  dateDisbursed?: string;
  creditAssessment?: {
    debtToIncomeRatio: number; // %
    affordabilityScore: number; // 0-100
    employmentVerified: boolean;
    incomeVerified: boolean;
    fraudRisk: 'low' | 'medium' | 'high';
    aiRecommendation: string;
    riskScore: number; // 0-100
  };
  kycDocuments: {
    type: string;
    fileName: string;
    fileUrl: string;
    uploadedAt: string;
    verified: boolean;
  }[];
  comments: {
    id: string;
    authorName: string;
    authorRole: string;
    text: string;
    timestamp: string;
  }[];
}

export interface JournalEntry {
  id: string;
  date: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  role: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface SystemAnalytics {
  totalLoansDisbursed: number;
  activeLoansCount: number;
  pendingApprovalsCount: number;
  defaultRatePercent: number;
  portfolioAtRiskPercent: number;
  interestEarned: number;
  totalRepaymentsReceived: number;
}
