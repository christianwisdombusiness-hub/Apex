import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Landmark, DollarSign, Calculator, FileCheck, 
  RefreshCw, Layers, TrendingUp, Sparkles, Sliders, LayoutDashboard 
} from 'lucide-react';
import { 
  UserRole, Customer, LoanProduct, LoanApplication, 
  JournalEntry, AuditLog, Branch 
} from './types';
import Navbar from './components/Navbar';
import LoanCalculatorComponent from './components/LoanCalculatorComponent';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import BranchManagerDashboard from './components/BranchManagerDashboard';
import LoanOfficerDashboard from './components/LoanOfficerDashboard';
import AccountantDashboard from './components/AccountantDashboard';
import CustomerDashboard from './components/CustomerDashboard';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('admin');
  const [activeMenu, setActiveMenu] = useState<'dashboard' | 'calculator'>('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Core LMS states synchronized from full-stack JSON DB
  const [products, setProducts] = useState<LoanProduct[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loans, setLoans] = useState<LoanApplication[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);

  // Fetch complete database state
  const fetchDatabaseState = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/db');
      if (!res.ok) throw new Error('Failed to load full-stack database state.');
      const data = await res.json();
      
      setProducts(data.products || []);
      setCustomers(data.customers || []);
      setLoans(data.loans || []);
      setJournal(data.journal || []);
      setAuditLogs(data.audit || []);
      setBranches(data.branches || []);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError('Failed to reach backend LMS server. Reconnecting...');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatabaseState();
  }, []);

  // Super Admin action: Add loan product
  const handleAddProduct = async (newProduct: LoanProduct) => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      });
      if (!res.ok) throw new Error('Product creation failed.');
      fetchDatabaseState();
    } catch (err) {
      console.error(err);
    }
  };

  // Loan Officer action: Onboard customer
  const handleAddCustomer = async (newCustomer: Customer) => {
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomer)
      });
      if (!res.ok) throw new Error('Customer creation failed.');
      fetchDatabaseState();
    } catch (err) {
      console.error(err);
    }
  };

  // Loan Officer action: Submit loan application
  const handleApplyLoan = async (loanInput: any) => {
    try {
      const res = await fetch('/api/loans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loanInput)
      });
      if (!res.ok) throw new Error('Loan application failed.');
      fetchDatabaseState();
    } catch (err) {
      console.error(err);
    }
  };

  // Branch Manager action: Approve/Reject/Verify loan Status
  const handleUpdateLoanStatus = async (loanId: string, status: string, comment: string) => {
    try {
      const res = await fetch(`/api/loans/${loanId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          comment,
          userRole: currentRole,
          userName: currentRole === 'admin' ? 'Super Admin' : 'Sarah BranchManager',
          userId: currentRole === 'admin' ? 'u-admin' : 'u-manager'
        })
      });
      if (!res.ok) throw new Error('Workflow status transition failed.');
      fetchDatabaseState();
    } catch (err) {
      console.error(err);
    }
  };

  // Accountant & Customer action: Pay an installment
  const handleRecordRepayment = async (loanId: string, amount: number, installmentId?: string) => {
    try {
      const res = await fetch(`/api/loans/${loanId}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          installmentId,
          userRole: currentRole,
          userName: currentRole === 'customer' ? 'John Doe' : 'Alice Accountant',
          userId: currentRole === 'customer' ? 'c1' : 'u-accountant'
        })
      });
      if (!res.ok) throw new Error('Repayment booking failed.');
      fetchDatabaseState();
    } catch (err) {
      console.error(err);
    }
  };

  // --- ANALYTICAL CALCULATIONS ---
  const totalDisbursed = loans.reduce((sum, l) => sum + (l.status !== 'draft' && l.status !== 'rejected' ? l.amount : 0), 0);
  const activeCount = loans.filter(l => l.status === 'active').length;
  const pendingCount = loans.filter(l => l.status === 'submitted' || l.status === 'manager_review').length;

  // Overdue calculations
  const todayStr = new Date().toISOString().split('T')[0];
  let overdueAmount = 0;
  loans.forEach(l => {
    if (l.status === 'active') {
      l.repaymentSchedule.forEach(r => {
        if (r.status !== 'paid' && r.dueDate < todayStr) {
          overdueAmount += (r.totalDue - r.amountPaid);
        }
      });
    }
  });

  const defaultRatio = totalDisbursed > 0 ? Math.round((overdueAmount / totalDisbursed) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50/50 text-gray-800 font-sans flex flex-col justify-between">
      {/* Navbar with Role Switcher */}
      <Navbar 
        currentRole={currentRole} 
        onChangeRole={(role) => {
          setCurrentRole(role);
          setActiveMenu('dashboard');
        }} 
        systemTime={new Date().toISOString()} 
      />

      {/* Main Container */}
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Connection Failure Error Panel */}
        {error && (
          <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex items-center gap-3 text-amber-900 text-xs font-semibold shadow-sm animate-pulse text-left">
            <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0" />
            <div>
              <span>{error}</span>
              <span className="block text-[10px] text-amber-500 font-medium mt-0.5">Retrying local SQLite/JSON database file links...</span>
            </div>
          </div>
        )}

        {/* Global Executive KPIs Row (Super Admin & Staff) */}
        {currentRole !== 'customer' && (
          <div className="bg-white border border-gray-100 p-5 rounded-3xl shadow-sm text-left grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Aggregate Disbursements</span>
              <span className="text-xl font-black text-slate-900 font-mono block mt-1">${totalDisbursed.toLocaleString()}</span>
              <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium mt-1">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600"></span>
                <span>Active operational loan capital</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Active Accounts</span>
              <span className="text-xl font-black text-slate-900 font-mono block mt-1">{activeCount} Loans</span>
              <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 font-bold mt-1">
                <TrendingUp className="h-3 w-3" />
                <span>Yielding interest revenue</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Pending Approvals</span>
              <span className="text-xl font-black text-slate-900 font-mono block mt-1">{pendingCount} Applications</span>
              <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium mt-1">
                <span className="h-1.5 w-1.5 bg-amber-500 rounded-full"></span>
                <span>Awaiting underwriting checks</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Portfolio Default Rate</span>
              <span className="text-xl font-black text-rose-600 font-mono block mt-1">{defaultRatio}% Ratio</span>
              <div className="flex items-center gap-1.5 text-[10px] text-rose-500 font-bold mt-1">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Overdue amortization triggers</span>
              </div>
            </div>
          </div>
        )}

        {/* Action Tabs Menu */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-1">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveMenu('dashboard')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                activeMenu === 'dashboard' 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' 
                  : 'bg-white border border-gray-100 text-gray-500 hover:text-gray-800'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Workspace Dashboard</span>
            </button>
            <button
              onClick={() => setActiveMenu('calculator')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                activeMenu === 'calculator' 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' 
                  : 'bg-white border border-gray-100 text-gray-500 hover:text-gray-800'
              }`}
            >
              <Sliders className="h-4 w-4" />
              <span>Loan Amortization Calculator</span>
            </button>
          </div>

          <button
            onClick={fetchDatabaseState}
            disabled={loading}
            className="flex items-center gap-1.5 bg-white hover:bg-gray-50 border border-gray-100 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-600 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-indigo-600 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Sync Database</span>
          </button>
        </div>

        {/* Content Render sandbox */}
        {loading && products.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center justify-center gap-3">
            <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
            <span className="text-xs font-semibold text-gray-500">Querying fully compliant ledger databases...</span>
          </div>
        ) : (
          <div className="animate-fade-in">
            {activeMenu === 'calculator' ? (
              <LoanCalculatorComponent 
                products={products} 
                onApplyQuick={(amount, productId) => {
                  if (currentRole === 'customer') {
                    handleApplyLoan({
                      customerId: 'c1',
                      productId,
                      amount,
                      tenureMonths: products.find(p => p.id === productId)?.tenureMonths || 12,
                      monthlyExpenses: 800,
                      nationalIdFile: 'quick_id.pdf',
                      paySlipFile: 'quick_slip.pdf',
                      authorName: 'John Doe',
                      authorRole: 'customer'
                    });
                    setActiveMenu('dashboard');
                  } else {
                    // Staff alert
                    alert('As a staff officer, please draft the loan under the "Draft Application" tab in the workspace dashboard.');
                  }
                }}
              />
            ) : (
              /* Roles dashboard rendering block */
              <>
                {currentRole === 'admin' && (
                  <SuperAdminDashboard
                    products={products}
                    branches={branches}
                    auditLogs={auditLogs}
                    journal={journal}
                    onAddProduct={handleAddProduct}
                    onRefreshData={fetchDatabaseState}
                  />
                )}

                {currentRole === 'manager' && (
                  <BranchManagerDashboard
                    loans={loans}
                    customers={customers}
                    onUpdateStatus={handleUpdateLoanStatus}
                    onRefreshData={fetchDatabaseState}
                  />
                )}

                {currentRole === 'officer' && (
                  <LoanOfficerDashboard
                    customers={customers}
                    products={products}
                    loans={loans}
                    onAddCustomer={handleAddCustomer}
                    onSubmitLoan={handleApplyLoan}
                    onRefreshData={fetchDatabaseState}
                  />
                )}

                {currentRole === 'accountant' && (
                  <AccountantDashboard
                    journal={journal}
                    loans={loans}
                    onAddRepayment={handleRecordRepayment}
                    onRefreshData={fetchDatabaseState}
                  />
                )}

                {currentRole === 'customer' && (
                  <CustomerDashboard
                    loans={loans}
                    customer={customers.find(c => c.id === 'c1') || customers[0]}
                    onPayOnline={(loanId, installmentId, amount) => {
                      handleRecordRepayment(loanId, amount, installmentId);
                    }}
                    onRefreshData={fetchDatabaseState}
                  />
                )}
              </>
            )}
          </div>
        )}
      </main>

      {/* Footer copyright */}
      <footer className="border-t border-gray-100 bg-white py-6 mt-12 text-center text-xs text-gray-400 font-mono">
        <p>© 2026 Apex Ledger LMS Core Engine. Fully compliant with double-entry banking standards.</p>
      </footer>
    </div>
  );
}
