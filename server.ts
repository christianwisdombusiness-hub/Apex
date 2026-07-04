import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  Customer, 
  LoanProduct, 
  LoanApplication, 
  RepaymentScheduleItem, 
  JournalEntry, 
  AuditLog, 
  Branch 
} from "./src/types";
import { generateRepaymentSchedule, calculateCreditAssessment } from "./src/loanUtils";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "server_db.json");

app.use(express.json());

// Initialize Gemini SDK if API Key is available
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    })
  : null;

// Ensure database file exists with initial seeded data
function initializeDatabase() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      JSON.parse(data);
      return;
    } catch (e) {
      console.error("Failed to parse database, re-initializing:", e);
    }
  }

  // Seed Data
  const initialBranches: Branch[] = [
    { id: "b1", name: "Main Headquarters", code: "HQ-01", managerName: "Sarah Connor", totalLoans: 25, activeLoans: 14 },
    { id: "b2", name: "Metro Central Branch", code: "MC-02", managerName: "Michael Scott", totalLoans: 18, activeLoans: 9 },
    { id: "b3", name: "East District Hub", code: "ED-03", managerName: "Elizabeth Bennet", totalLoans: 12, activeLoans: 4 }
  ];

  const initialProducts: LoanProduct[] = [
    {
      id: "p1",
      name: "Personal Flexi-Loan",
      description: "Quick personal cash assistance with minimal documentation requirements. Ideal for medical or shopping bills.",
      minAmount: 1000,
      maxAmount: 15000,
      interestRate: 12, // 12% Annual
      lateFee: 5, // 5% flat of instalment
      processingFee: 150,
      insuranceFee: 50,
      tenureMonths: 12,
      gracePeriodDays: 3,
      interestType: "flat",
      repaymentFrequency: "monthly",
      requiredDocs: ["National ID", "3-Month Pay Slip"]
    },
    {
      id: "p2",
      name: "Small Business Growth",
      description: "Fuel your enterprise expansion, inventory acquisition, or payroll liquidity.",
      minAmount: 15000,
      maxAmount: 150000,
      interestRate: 9.5, // 9.5% reducing
      lateFee: 3,
      processingFee: 500,
      insuranceFee: 200,
      tenureMonths: 36,
      gracePeriodDays: 5,
      interestType: "reducing",
      repaymentFrequency: "monthly",
      requiredDocs: ["Business Registration", "6-Month Bank Statement", "Tax Clearance"]
    },
    {
      id: "p3",
      name: "Mortgage Refinance & Home",
      description: "Get keys to your dream home or refinance existing high-rate real estate properties.",
      minAmount: 100000,
      maxAmount: 1000000,
      interestRate: 5.5, // 5.5% Reducing balance
      lateFee: 1.5,
      processingFee: 1200,
      insuranceFee: 450,
      tenureMonths: 120,
      gracePeriodDays: 10,
      interestType: "reducing",
      repaymentFrequency: "monthly",
      requiredDocs: ["Title Deed", "Income Affidavit", "Valuation Report"]
    },
    {
      id: "p4",
      name: "Agricultural Agro-Advance",
      description: "Tailored for farmers preparing for the crop cycle. Special quarterly payment schedule.",
      minAmount: 5000,
      maxAmount: 45000,
      interestRate: 7.2,
      lateFee: 2.5,
      processingFee: 100,
      insuranceFee: 80,
      tenureMonths: 18,
      gracePeriodDays: 7,
      interestType: "flat",
      repaymentFrequency: "quarterly",
      requiredDocs: ["Land Title or Lease Agreement", "Agro-Association ID"]
    }
  ];

  const initialCustomers: Customer[] = [
    {
      id: "c1",
      name: "John Doe",
      email: "john.doe@gmail.com",
      phone: "+1-555-0199",
      nationalId: "US-9831772",
      address: "123 Maple Street, Springfield",
      occupation: "Senior Software Engineer",
      employer: "TechCorp Industries LLC",
      monthlySalary: 8500,
      bankDetails: { bankName: "Chase Bank", accountNo: "9988112233", routingNo: "021000021" },
      creditScore: 780,
      kycStatus: "verified",
      guarantor: { name: "Robert Doe", phone: "+1-555-0100", nationalId: "US-8726115" }
    },
    {
      id: "c2",
      name: "Sarah Jenkins",
      email: "sarah.jenkins@gmail.com",
      phone: "+1-555-0144",
      nationalId: "US-1122334",
      address: "456 Oak Avenue, Metropolis",
      occupation: "Boutique Owner",
      employer: "Self-Employed (Sartorial Bloom)",
      monthlySalary: 4200,
      bankDetails: { bankName: "Wells Fargo", accountNo: "5544332211", routingNo: "121000248" },
      creditScore: 640,
      kycStatus: "verified",
      guarantor: { name: "Clara Jenkins", phone: "+1-555-0121", nationalId: "US-9900881" }
    },
    {
      id: "c3",
      name: "David Miller",
      email: "david.miller@yahoo.com",
      phone: "+1-555-0182",
      nationalId: "US-5544332",
      address: "789 Pine Road, Fairview",
      occupation: "Delivery Driver",
      employer: "LogiTrans Logistics",
      monthlySalary: 2300,
      bankDetails: { bankName: "Bank of America", accountNo: "1234567890", routingNo: "021000018" },
      creditScore: 510,
      kycStatus: "pending",
      guarantor: { name: "Mark Miller", phone: "+1-555-0177", nationalId: "US-6438210" }
    }
  ];

  // Helper to create date strings
  const daysAgo = (num: number) => {
    const d = new Date();
    d.setDate(d.getDate() - num);
    return d.toISOString().split("T")[0];
  };

  const initialLoans: LoanApplication[] = [
    {
      id: "l1",
      customerId: "c1",
      customerName: "John Doe",
      productId: "p1",
      productName: "Personal Flexi-Loan",
      amount: 5000,
      tenureMonths: 12,
      interestRate: 12,
      interestType: "flat",
      status: "active",
      repaymentFrequency: "monthly",
      outstandingBalance: 3750,
      dateApplied: daysAgo(60),
      dateApproved: daysAgo(58),
      dateDisbursed: daysAgo(57),
      creditAssessment: {
        debtToIncomeRatio: 22,
        affordabilityScore: 88,
        employmentVerified: true,
        incomeVerified: true,
        fraudRisk: "low",
        aiRecommendation: "Highly recommended for auto-approval. Income DTI is perfect and credit score is top-tier.",
        riskScore: 12
      },
      kycDocuments: [
        { type: "National ID", fileName: "id_john_doe.pdf", fileUrl: "https://example.com/id.pdf", uploadedAt: daysAgo(60), verified: true },
        { type: "3-Month Pay Slip", fileName: "payslip_john.pdf", fileUrl: "https://example.com/slip.pdf", uploadedAt: daysAgo(60), verified: true }
      ],
      repaymentSchedule: [], // populated below
      comments: [
        { id: "com-1", authorName: "Alice LoanOfficer", authorRole: "officer", text: "Verified employment. Everything matches pay slip.", timestamp: daysAgo(60) },
        { id: "com-2", authorName: "Sarah BranchManager", authorRole: "manager", text: "Approved. Disbursement scheduled.", timestamp: daysAgo(58) }
      ]
    },
    {
      id: "l2",
      customerId: "c2",
      customerName: "Sarah Jenkins",
      productId: "p2",
      productName: "Small Business Growth",
      amount: 30000,
      tenureMonths: 24,
      interestRate: 9.5,
      interestType: "reducing",
      status: "active",
      repaymentFrequency: "monthly",
      outstandingBalance: 30000,
      dateApplied: daysAgo(10),
      dateApproved: daysAgo(8),
      dateDisbursed: daysAgo(7),
      creditAssessment: {
        debtToIncomeRatio: 38,
        affordabilityScore: 65,
        employmentVerified: true,
        incomeVerified: true,
        fraudRisk: "low",
        aiRecommendation: "Moderate risk. Solid bank statements backing boutique sales. Proceed with manager approval.",
        riskScore: 32
      },
      kycDocuments: [
        { type: "Business Registration", fileName: "sartorial_reg.pdf", fileUrl: "https://example.com/reg.pdf", uploadedAt: daysAgo(10), verified: true },
        { type: "6-Month Bank Statement", fileName: "bank_stmt_6m.pdf", fileUrl: "https://example.com/stmt.pdf", uploadedAt: daysAgo(10), verified: true }
      ],
      repaymentSchedule: [], // populated below
      comments: [
        { id: "com-3", authorName: "Alice LoanOfficer", authorRole: "officer", text: "KYC verified. Business lease looks sound.", timestamp: daysAgo(10) }
      ]
    },
    {
      id: "l3",
      customerId: "c3",
      customerName: "David Miller",
      productId: "p1",
      productName: "Personal Flexi-Loan",
      amount: 2000,
      tenureMonths: 6,
      interestRate: 12,
      interestType: "flat",
      status: "submitted",
      repaymentFrequency: "monthly",
      outstandingBalance: 2000,
      dateApplied: daysAgo(2),
      kycDocuments: [
        { type: "National ID", fileName: "david_id_scan.png", fileUrl: "https://example.com/id.png", uploadedAt: daysAgo(2), verified: false }
      ],
      repaymentSchedule: [], // populated below
      comments: []
    }
  ];

  // Populate schedules with dummy active history
  initialLoans.forEach(loan => {
    const fullSchedule = generateRepaymentSchedule(
      loan.id,
      loan.amount,
      loan.interestRate,
      loan.tenureMonths,
      loan.interestType,
      loan.repaymentFrequency
    );

    // Apply some payments for l1 to represent past paid installments
    if (loan.id === "l1") {
      // First 3 paid
      for (let i = 0; i < 3; i++) {
        fullSchedule[i].amountPaid = fullSchedule[i].totalDue;
        fullSchedule[i].datePaid = daysAgo(60 - (i + 1) * 30);
        fullSchedule[i].status = "paid";
      }
      loan.outstandingBalance = fullSchedule.slice(3).reduce((sum, item) => sum + item.totalDue, 0);
    }
    loan.repaymentSchedule = fullSchedule;
  });

  const initialJournal: JournalEntry[] = [
    { id: "j1", date: daysAgo(61), description: "SuperAdmin capital seed injection to treasury", debitAccount: "Cash at Bank", creditAccount: "Equity Reserve", amount: 500000 },
    { id: "j2", date: daysAgo(57), description: "Disbursed Loan L1 (John Doe - Personal)", debitAccount: "Loan Receivables Asset", creditAccount: "Cash at Bank", amount: 5000 },
    { id: "j3", date: daysAgo(7), description: "Disbursed Loan L2 (Sarah Jenkins - Business)", debitAccount: "Loan Receivables Asset", creditAccount: "Cash at Bank", amount: 30000 }
  ];

  const initialAudit: AuditLog[] = [
    { id: "a1", userId: "u-admin", userName: "SuperAdmin System", role: "admin", action: "SYSTEM_INITIALIZE", details: "Loan Management System core storage initialized and seeded.", timestamp: new Date().toISOString() },
    { id: "a2", userId: "u-officer", userName: "Alice LoanOfficer", role: "officer", action: "CUSTOMER_REGISTER", details: "Registered John Doe, Sarah Jenkins, David Miller", timestamp: daysAgo(60) }
  ];

  const initialData = {
    branches: initialBranches,
    products: initialProducts,
    customers: initialCustomers,
    loans: initialLoans,
    journal: initialJournal,
    audit: initialAudit
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
  console.log("Database initialized and seeded successfully!");
}

initializeDatabase();

// Database load and save helpers
function loadData() {
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to read database, returning empty structure", e);
    return { branches: [], products: [], customers: [], loans: [], journal: [], audit: [] };
  }
}

function saveData(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write to database", e);
  }
}

// Add audit log helper
function logAction(userId: string, userName: string, role: string, action: string, details: string) {
  const db = loadData();
  const log: AuditLog = {
    id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId,
    userName,
    role,
    action,
    details,
    timestamp: new Date().toISOString()
  };
  db.audit.unshift(log);
  saveData(db);
}

// ==========================================
// API ROUTES
// ==========================================

// Get all data at once (useful for rich UI state syncing)
app.get("/api/db", (req, res) => {
  const db = loadData();
  res.json(db);
});

// Products
app.get("/api/products", (req, res) => {
  const db = loadData();
  res.json(db.products);
});

app.post("/api/products", (req, res) => {
  const db = loadData();
  const product = req.body as LoanProduct;
  
  if (!product.id) {
    product.id = `prod-${Date.now()}`;
    db.products.push(product);
    logAction("u-admin", "Super Admin", "admin", "PRODUCT_CREATE", `Created loan product: ${product.name}`);
  } else {
    const idx = db.products.findIndex((p: any) => p.id === product.id);
    if (idx !== -1) {
      db.products[idx] = product;
      logAction("u-admin", "Super Admin", "admin", "PRODUCT_UPDATE", `Updated loan product: ${product.name}`);
    } else {
      db.products.push(product);
    }
  }
  
  saveData(db);
  res.json({ success: true, product });
});

// Customers
app.get("/api/customers", (req, res) => {
  const db = loadData();
  res.json(db.customers);
});

app.post("/api/customers", (req, res) => {
  const db = loadData();
  const customer = req.body as Customer;
  
  if (!customer.id) {
    customer.id = `cust-${Date.now()}`;
    db.customers.push(customer);
    logAction("u-officer", "Alice LoanOfficer", "officer", "CUSTOMER_REGISTER", `Registered new customer: ${customer.name}`);
  } else {
    const idx = db.customers.findIndex((c: any) => c.id === customer.id);
    if (idx !== -1) {
      db.customers[idx] = customer;
      logAction("u-officer", "Alice LoanOfficer", "officer", "CUSTOMER_UPDATE", `Updated customer profile: ${customer.name}`);
    }
  }
  
  saveData(db);
  res.json({ success: true, customer });
});

// Loans Applications
app.get("/api/loans", (req, res) => {
  const db = loadData();
  res.json(db.loans);
});

app.post("/api/loans", (req, res) => {
  const db = loadData();
  const loanInput = req.body;
  
  const customer = db.customers.find((c: any) => c.id === loanInput.customerId);
  const product = db.products.find((p: any) => p.id === loanInput.productId);

  if (!customer || !product) {
    res.status(400).json({ error: "Customer or Product not found" });
    return;
  }

  // Create a brand new loan application
  const loanId = `loan-${Date.now()}`;
  
  // Dynamic schedule creation
  const schedule = generateRepaymentSchedule(
    loanId,
    loanInput.amount,
    product.interestRate,
    loanInput.tenureMonths || product.tenureMonths,
    product.interestType,
    product.repaymentFrequency
  );

  // Initial rule-based risk scoring
  const ruleAssess = calculateCreditAssessment(
    customer.monthlySalary,
    loanInput.monthlyExpenses || 500,
    loanInput.amount,
    loanInput.tenureMonths || product.tenureMonths,
    product.interestRate,
    customer.creditScore,
    product.interestType
  );

  const newLoan: LoanApplication = {
    id: loanId,
    customerId: customer.id,
    customerName: customer.name,
    productId: product.id,
    productName: product.name,
    amount: loanInput.amount,
    tenureMonths: loanInput.tenureMonths || product.tenureMonths,
    interestRate: product.interestRate,
    interestType: product.interestType,
    status: "submitted",
    repaymentSchedule: schedule,
    repaymentFrequency: product.repaymentFrequency,
    outstandingBalance: loanInput.amount,
    dateApplied: new Date().toISOString().split("T")[0],
    creditAssessment: ruleAssess,
    kycDocuments: [
      {
        type: "National ID",
        fileName: loanInput.nationalIdFile || "national_id.pdf",
        fileUrl: "https://example.com/docs/national_id.pdf",
        uploadedAt: new Date().toISOString(),
        verified: false
      },
      {
        type: "Salary Slip",
        fileName: loanInput.paySlipFile || "pay_slip.pdf",
        fileUrl: "https://example.com/docs/pay_slip.pdf",
        uploadedAt: new Date().toISOString(),
        verified: false
      }
    ],
    comments: [
      {
        id: `com-${Date.now()}`,
        authorName: loanInput.authorName || "Customer Self",
        authorRole: loanInput.authorRole || "customer",
        text: "Initial loan application submitted successfully.",
        timestamp: new Date().toISOString()
      }
    ]
  };

  db.loans.push(newLoan);
  logAction(
    loanInput.authorId || "customer-1", 
    loanInput.authorName || customer.name, 
    loanInput.authorRole || "customer", 
    "LOAN_APPLY", 
    `Applied for a ${newLoan.amount} USD ${product.name} loan.`
  );

  saveData(db);
  res.json({ success: true, loan: newLoan });
});

// Update Loan Workflow State (Verification, Assessment, Approval, Disbursement, Reject)
app.post("/api/loans/:id/status", (req, res) => {
  const { id } = req.params;
  const { status, comment, userRole, userName, userId } = req.body;

  const db = loadData();
  const loan = db.loans.find((l: any) => l.id === id);

  if (!loan) {
    res.status(404).json({ error: "Loan not found" });
    return;
  }

  const previousStatus = loan.status;
  loan.status = status;

  // Timestamps when milestones happen
  if (status === "approved") {
    loan.dateApproved = new Date().toISOString().split("T")[0];
  } else if (status === "disbursed" || status === "active") {
    loan.dateDisbursed = new Date().toISOString().split("T")[0];
    loan.status = "active"; // Ensure active

    // Double Entry Ledger Accounting Logging
    // Debit: Loan Receivables (Asset), Credit: Cash at Bank (Asset)
    const entry: JournalEntry = {
      id: `j-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      description: `Disbursed Loan ${loan.id} to ${loan.customerName}`,
      debitAccount: "Loan Receivables Asset",
      creditAccount: "Cash at Bank",
      amount: loan.amount
    };
    db.journal.unshift(entry);
  }

  // Add Workflow Comment
  if (comment) {
    loan.comments.push({
      id: `com-${Date.now()}`,
      authorName: userName,
      authorRole: userRole,
      text: comment,
      timestamp: new Date().toISOString()
    });
  }

  logAction(
    userId || "u-staff",
    userName || "Staff Agent",
    userRole || "officer",
    "LOAN_STATUS_CHANGE",
    `Transitioned loan ${id} from '${previousStatus}' to '${status}'`
  );

  saveData(db);
  res.json({ success: true, loan });
});

// Repayment Engine (Online or Manual Payment Logging)
app.post("/api/loans/:id/pay", (req, res) => {
  const { id } = req.params;
  const { amount, installmentId, userRole, userName, userId } = req.body;

  const db = loadData();
  const loan = db.loans.find((l: any) => l.id === id);

  if (!loan) {
    res.status(404).json({ error: "Loan not found" });
    return;
  }

  let paymentAmount = Number(amount);
  let totalInterestAllocation = 0;
  let totalPrincipalAllocation = 0;

  // 1. Allocate payment to specific installment or auto-allocate
  if (installmentId) {
    const inst = loan.repaymentSchedule.find((r: any) => r.id === installmentId);
    if (inst) {
      const needed = inst.totalDue - inst.amountPaid;
      const allocated = Math.min(paymentAmount, needed);
      inst.amountPaid += allocated;
      
      // Calculate how much interest and principal this payment covered
      // Proportional allocation
      const interestRatio = inst.interestDue / inst.totalDue;
      totalInterestAllocation += allocated * interestRatio;
      totalPrincipalAllocation += allocated * (1 - interestRatio);

      if (inst.amountPaid >= inst.totalDue) {
        inst.status = "paid";
      } else {
        inst.status = "partial";
      }
      inst.datePaid = new Date().toISOString().split("T")[0];
      paymentAmount -= allocated;
    }
  } else {
    // Auto-allocate cascading payments
    for (const inst of loan.repaymentSchedule) {
      if (paymentAmount <= 0) break;
      const needed = inst.totalDue - inst.amountPaid;
      if (needed > 0) {
        const allocated = Math.min(paymentAmount, needed);
        inst.amountPaid += allocated;
        
        const interestRatio = inst.interestDue / inst.totalDue;
        totalInterestAllocation += allocated * interestRatio;
        totalPrincipalAllocation += allocated * (1 - interestRatio);

        if (inst.amountPaid >= inst.totalDue) {
          inst.status = "paid";
        } else {
          inst.status = "partial";
        }
        inst.datePaid = new Date().toISOString().split("T")[0];
        paymentAmount -= allocated;
      }
    }
  }

  // Recalculate loan outstanding balance
  const remainingDue = loan.repaymentSchedule.reduce((sum: number, r: any) => {
    return sum + (r.status === "paid" ? 0 : (r.totalDue - r.amountPaid));
  }, 0);

  loan.outstandingBalance = Math.round(remainingDue * 100) / 100;

  if (loan.outstandingBalance <= 0) {
    loan.status = "completed";
  }

  // 2. Journal Entry ledger logging
  // Debit: Cash at Bank (Asset), Credit: Loan Receivables (Asset) [Principal part] & Interest Income (Revenue) [Interest part]
  const paidPrincipal = Math.round(totalPrincipalAllocation * 100) / 100;
  const paidInterest = Math.round(totalInterestAllocation * 100) / 100;
  
  if (paidPrincipal > 0) {
    db.journal.unshift({
      id: `j-p-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      description: `Principal Payment Loan L-${loan.id}`,
      debitAccount: "Cash at Bank",
      creditAccount: "Loan Receivables Asset",
      amount: paidPrincipal
    });
  }

  if (paidInterest > 0) {
    db.journal.unshift({
      id: `j-i-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      description: `Interest Earned Loan L-${loan.id}`,
      debitAccount: "Cash at Bank",
      creditAccount: "Interest Revenue",
      amount: paidInterest
    });
  }

  logAction(
    userId || "u-accountant",
    userName || "Accountant Clerk",
    userRole || "accountant",
    "REPAYMENT_RECORD",
    `Recorded payment of ${amount} USD on Loan ${id}. New outstanding: ${loan.outstandingBalance} USD.`
  );

  saveData(db);
  res.json({ success: true, loan });
});

// Loan Restructuring (Extensions / Write-offs)
app.post("/api/loans/:id/restructure", (req, res) => {
  const { id } = req.params;
  const { newTenureMonths, newRate, action, comment, userName, userRole } = req.body;

  const db = loadData();
  const loan = db.loans.find((l: any) => l.id === id);

  if (!loan) {
    res.status(404).json({ error: "Loan not found" });
    return;
  }

  if (action === "write_off") {
    loan.status = "completed";
    const oldBalance = loan.outstandingBalance;
    loan.outstandingBalance = 0;
    
    // Debit: Provision for Bad Debts Expense, Credit: Loan Receivables
    db.journal.unshift({
      id: `j-w-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      description: `Write-off Loan ${loan.id} - Bad Debt Provision`,
      debitAccount: "Bad Debt Expense",
      creditAccount: "Loan Receivables Asset",
      amount: oldBalance
    });

    loan.comments.push({
      id: `com-${Date.now()}`,
      authorName: userName || "SuperAdmin",
      authorRole: userRole || "admin",
      text: `Loan written off: ${comment}`,
      timestamp: new Date().toISOString()
    });

    logAction("u-admin", userName || "Super Admin", "admin", "LOAN_WRITE_OFF", `Wrote off loan ${id} with remaining balance of ${oldBalance} USD`);
  } else if (action === "restructure") {
    // Generate a fresh extended schedule for outstanding balance
    const outstanding = loan.outstandingBalance;
    const currentRate = newRate || loan.interestRate;
    const currentTenure = newTenureMonths || loan.tenureMonths;

    const newSchedule = generateRepaymentSchedule(
      loan.id,
      outstanding,
      currentRate,
      currentTenure,
      loan.interestType,
      loan.repaymentFrequency
    );

    // Filter out unpaid previous schedules and append new ones
    const paidSchedules = loan.repaymentSchedule.filter((r: any) => r.status === "paid");
    let baseNo = paidSchedules.length;
    
    newSchedule.forEach((item, idx) => {
      item.installmentNo = baseNo + idx + 1;
      item.id = `${loan.id}-restruct-${item.installmentNo}`;
    });

    loan.repaymentSchedule = [...paidSchedules, ...newSchedule];
    loan.interestRate = currentRate;
    loan.tenureMonths = baseNo + currentTenure;
    
    loan.comments.push({
      id: `com-${Date.now()}`,
      authorName: userName || "BranchManager",
      authorRole: userRole || "manager",
      text: `Loan structured extended by ${currentTenure} months at ${currentRate}% interest. Reason: ${comment}`,
      timestamp: new Date().toISOString()
    });

    logAction("u-manager", userName || "Branch Manager", "manager", "LOAN_RESTRUCTURE", `Restructured loan ${id} schedule`);
  }

  saveData(db);
  res.json({ success: true, loan });
});

// Audit Logs retrieval
app.get("/api/audit-logs", (req, res) => {
  const db = loadData();
  res.json(db.audit);
});

// Financial Journal entries
app.get("/api/journal", (req, res) => {
  const db = loadData();
  res.json(db.journal);
});

// Live calculated financial reports
app.get("/api/analytics", (req, res) => {
  const db = loadData();
  const loans = db.loans;
  const journal = db.journal;

  const totalLoansDisbursed = loans.reduce((sum: number, l: any) => sum + (l.status !== "draft" && l.status !== "rejected" ? l.amount : 0), 0);
  const activeLoansCount = loans.filter((l: any) => l.status === "active").length;
  const pendingApprovalsCount = loans.filter((l: any) => l.status === "submitted" || l.status === "manager_review").length;

  // Calculate unpaid schedules that are past their due dates
  const todayStr = new Date().toISOString().split("T")[0];
  let totalOverdue = 0;
  let totalRepaymentsReceived = 0;
  let portfolioAtRiskAmount = 0;

  loans.forEach((loan: any) => {
    if (loan.status === "active") {
      let isOverdueLoan = false;
      loan.repaymentSchedule.forEach((rep: any) => {
        if (rep.status !== "paid") {
          totalOverdue += (rep.totalDue - rep.amountPaid);
          if (rep.dueDate < todayStr) {
            isOverdueLoan = true;
          }
        } else {
          totalRepaymentsReceived += rep.amountPaid;
        }
      });
      if (isOverdueLoan) {
        portfolioAtRiskAmount += loan.outstandingBalance;
      }
    } else if (loan.status === "completed") {
      loan.repaymentSchedule.forEach((rep: any) => {
        totalRepaymentsReceived += rep.amountPaid;
      });
    }
  });

  const defaultRatePercent = totalLoansDisbursed > 0 ? Math.round((totalOverdue / totalLoansDisbursed) * 100) : 0;
  const portfolioAtRiskPercent = totalLoansDisbursed > 0 ? Math.round((portfolioAtRiskAmount / totalLoansDisbursed) * 100) : 0;

  // Extract from ledger
  const interestEarned = journal
    .filter((j: any) => j.creditAccount === "Interest Revenue")
    .reduce((sum: number, j: any) => sum + j.amount, 0);

  res.json({
    totalLoansDisbursed,
    activeLoansCount,
    pendingApprovalsCount,
    defaultRatePercent,
    portfolioAtRiskPercent,
    interestEarned,
    totalRepaymentsReceived
  });
});

// Gemini AI Credit Assessment / Advisor (Model: gemini-3.5-flash)
app.post("/api/credit-assess", async (req, res) => {
  const { customerId, amount, tenureMonths, productInterest, productType, monthlyExpenses } = req.body;

  const db = loadData();
  const customer = db.customers.find((c: any) => c.id === customerId);

  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }

  // Calculate local rule-based score first as structural parameters
  const ruleAssess = calculateCreditAssessment(
    customer.monthlySalary,
    monthlyExpenses || 500,
    amount,
    tenureMonths || 12,
    productInterest || 10,
    customer.creditScore,
    productType || "flat"
  );

  if (!ai) {
    // Degrading gracefully to rule-based evaluation if Gemini is not setup
    res.json(ruleAssess);
    return;
  }

  try {
    const prompt = `Perform an advanced, expert-level credit assessment and underwriting recommendation for a loan application.
    Here is the applicant profile:
    - Name: ${customer.name}
    - Monthly Net Income: $${customer.monthlySalary}
    - Estimated Monthly Expenses: $${monthlyExpenses || 500}
    - Equifax/Experian Credit Score: ${customer.creditScore} (KYC status: ${customer.kycStatus})
    - Employment: ${customer.occupation} at ${customer.employer}
    
    Loan specifications:
    - Requested Amount: $${amount}
    - Tenure: ${tenureMonths || 12} Months
    - Annual Interest Rate: ${productInterest || 10}%
    - Interest Amortization Method: ${productType || "flat"}
    
    Baseline Rule-Based Assessment outputs to include:
    - Debt-to-Income Ratio: ${ruleAssess.debtToIncomeRatio}%
    - Affordability Score: ${ruleAssess.affordabilityScore}/100
    - Portfolio Risk Level: ${ruleAssess.fraudRisk} (Risk Score: ${ruleAssess.riskScore}/100)

    Write a summary recommendation of 3-4 professional sentences. State whether you endorse approving, rejecting, or referring this request to manual branch manager override. Address the structural ratios directly and provide an explanation of how their income and credit score support your recommendation. Keep the output formal.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const aiText = response.text || ruleAssess.aiRecommendation;

    res.json({
      ...ruleAssess,
      aiRecommendation: aiText
    });
  } catch (error) {
    console.error("Gemini AI API Call failed, falling back to rule-based engine:", error);
    res.json(ruleAssess);
  }
});

// Chat AI / Intelligent Agent Advisor (Model: gemini-3.5-flash)
app.post("/api/chat-ai", async (req, res) => {
  const { message, customerId } = req.body;

  const db = loadData();
  const customer = db.customers.find((c: any) => c.id === customerId) || db.customers[0];
  const activeLoans = db.loans.filter((l: any) => l.customerId === customer.id);

  const loanContext = activeLoans.map((l: any) => {
    return `- Loan L-${l.id} (${l.productName}): Approved for $${l.amount} at ${l.interestRate}% ${l.interestType}. Status: ${l.status}. Outstanding: $${l.outstandingBalance}. Repayment frequency: ${l.repaymentFrequency}.`;
  }).join("\n");

  const fallbackMsg = `Hello ${customer.name}! I am your automated Loan Assistant.
  Your credit profile is rated highly with a score of ${customer.creditScore}.
  You currently have ${activeLoans.length} active application(s).
  How can I assist you with interest calculators, loan restructuring, or repayment timelines today?`;

  if (!ai) {
    res.json({ reply: fallbackMsg });
    return;
  }

  try {
    const prompt = `You are a professional, helpful, and friendly virtual fintech consultant and banking assistant inside a Loan Management System.
    The customer you are speaking with is:
    - Name: ${customer.name}
    - Credit Score: ${customer.creditScore} (KYC: ${customer.kycStatus})
    - Occupation: ${customer.occupation}
    
    Here is their active loan records with our bank:
    ${loanContext || "No active loan balances currently recorded."}

    The customer says: "${message}"

    Respond to them directly in a supportive, professional, and friendly tone. Give clear answers. Do not make up balance details that are not in the record, but feel free to calculate amortizations or describe interest structures (Flat vs Reducing) to educate them. Limit your response to 3-4 professional, helpful sentences.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ reply: response.text || fallbackMsg });
  } catch (err) {
    console.error("Chat AI error:", err);
    res.json({ reply: fallbackMsg });
  }
});

// ==========================================
// VITE OR STATIC FRONTEND SERVING
// ==========================================

// Server-side environment check
if (process.env.NODE_ENV !== "production") {
  const startDevServer = async () => {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Development Server running on port ${PORT}`);
    });
  };
  startDevServer();
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
  
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Production Server running on port ${PORT}`);
  });
}
