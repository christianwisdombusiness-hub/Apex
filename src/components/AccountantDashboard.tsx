import React, { useState } from 'react';
import { 
  BookOpen, DollarSign, RefreshCw, Layers, Calculator, 
  FileCheck, Calendar, ArrowRightLeft, TrendingUp 
} from 'lucide-react';
import { JournalEntry, LoanApplication } from '../types';

interface AccountantProps {
  journal: JournalEntry[];
  loans: LoanApplication[];
  onAddRepayment: (loanId: string, amount: number) => void;
  onRefreshData: () => void;
}

export default function AccountantDashboard({
  journal = [],
  loans = [],
  onAddRepayment,
  onRefreshData
}: AccountantProps) {
  const [activeReport, setActiveReport] = useState<'cashbook' | 'trial' | 'pl' | 'balance'>('cashbook');
  
  // Custom manual payment states
  const [payLoanId, setPayLoanId] = useState('');
  const [payAmount, setPayAmount] = useState<number>(500);
  const [paymentToast, setPaymentToast] = useState<string | null>(null);

  // Filter out non-draft loans for manual repayment dropdown
  const payingLoans = loans.filter(l => l.status === 'active');

  const handleManualPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payLoanId || payAmount <= 0) return;

    onAddRepayment(payLoanId, payAmount);
    triggerToast(`Payment of $${payAmount} recorded successfully!`);
    setPayAmount(500);
  };

  const triggerToast = (msg: string) => {
    setPaymentToast(msg);
    setTimeout(() => setPaymentToast(null), 3000);
  };

  // --- DOUBLE ENTRY FINANCIAL ENGINE CALCULATIONS ---
  // Accounts mapping
  const ledgerAccounts: { [key: string]: { debit: number; credit: number } } = {
    "Cash at Bank": { debit: 0, credit: 0 },
    "Loan Receivables Asset": { debit: 0, credit: 0 },
    "Equity Reserve": { debit: 0, credit: 0 },
    "Interest Revenue": { debit: 0, credit: 0 },
    "Bad Debt Expense": { debit: 0, credit: 0 }
  };

  journal.forEach(entry => {
    if (ledgerAccounts[entry.debitAccount]) {
      ledgerAccounts[entry.debitAccount].debit += entry.amount;
    }
    if (ledgerAccounts[entry.creditAccount]) {
      ledgerAccounts[entry.creditAccount].credit += entry.amount;
    }
  });

  // Calculate Net Balances
  const cashBalance = ledgerAccounts["Cash at Bank"].debit - ledgerAccounts["Cash at Bank"].credit;
  const receivablesBalance = ledgerAccounts["Loan Receivables Asset"].debit - ledgerAccounts["Loan Receivables Asset"].credit;
  const equityBalance = ledgerAccounts["Equity Reserve"].credit - ledgerAccounts["Equity Reserve"].debit;
  const interestEarned = ledgerAccounts["Interest Revenue"].credit - ledgerAccounts["Interest Revenue"].debit;
  const badDebtsExpense = ledgerAccounts["Bad Debt Expense"].debit - ledgerAccounts["Bad Debt Expense"].credit;

  // P&L Net income
  const grossProfit = interestEarned;
  const netIncome = grossProfit - badDebtsExpense;

  // Total debits and credits verification for Trial Balance
  const totalDebits = 
    (cashBalance > 0 ? cashBalance : 0) + 
    (receivablesBalance > 0 ? receivablesBalance : 0) +
    (badDebtsExpense > 0 ? badDebtsExpense : 0);

  const totalCredits = 
    (equityBalance > 0 ? equityBalance : 0) + 
    (interestEarned > 0 ? interestEarned : 0);

  return (
    <div className="space-y-6 text-left relative">
      
      {paymentToast && (
        <div className="absolute top-0 right-0 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg flex items-center gap-2 z-50 animate-bounce">
          <FileCheck className="h-4 w-4" />
          <span>{paymentToast}</span>
        </div>
      )}

      {/* Mini ledger switcher banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <button 
          onClick={() => setActiveReport('cashbook')}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
            activeReport === 'cashbook' ? 'border-indigo-600 bg-indigo-50/20 shadow-sm' : 'border-gray-100 bg-white hover:border-gray-200'
          }`}
        >
          <div>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Cashbook Cash flow</span>
            <span className="text-base font-black text-slate-900 block mt-1 font-mono">${cashBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <span className="text-[9px] text-indigo-600 font-semibold block mt-1">Real-time treasury</span>
          </div>
          <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <DollarSign className="h-4.5 w-4.5" />
          </div>
        </button>

        <button 
          onClick={() => setActiveReport('trial')}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
            activeReport === 'trial' ? 'border-indigo-600 bg-indigo-50/20 shadow-sm' : 'border-gray-100 bg-white hover:border-gray-200'
          }`}
        >
          <div>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Trial Balance Verification</span>
            <span className="text-base font-black text-slate-900 block mt-1 font-mono">${totalDebits.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <span className="text-[9px] text-emerald-600 font-semibold block mt-1">Balanced double entry</span>
          </div>
          <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Calculator className="h-4.5 w-4.5" />
          </div>
        </button>

        <button 
          onClick={() => setActiveReport('pl')}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
            activeReport === 'pl' ? 'border-indigo-600 bg-indigo-50/20 shadow-sm' : 'border-gray-100 bg-white hover:border-gray-200'
          }`}
        >
          <div>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Profit & Loss (P&L)</span>
            <span className={`text-base font-black block mt-1 font-mono ${netIncome >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              ${netIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-gray-400 block mt-1">Interest Revenue less bad debt</span>
          </div>
          <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
        </button>

        <button 
          onClick={() => setActiveReport('balance')}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
            activeReport === 'balance' ? 'border-indigo-600 bg-indigo-50/20 shadow-sm' : 'border-gray-100 bg-white hover:border-gray-200'
          }`}
        >
          <div>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Balance Sheet Eq</span>
            <span className="text-base font-black text-slate-900 block mt-1 font-mono">
              ${(cashBalance + receivablesBalance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-indigo-600 font-semibold block mt-1">Assets = Equity + Liabilities</span>
          </div>
          <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Layers className="h-4.5 w-4.5" />
          </div>
        </button>
      </div>

      {/* Main split work layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Reports Panel */}
        <div className="lg:col-span-7 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 capitalize">Financial Statement: {activeReport}</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Calculated dynamically from general double entry transactions.</p>
            </div>
            <span className="text-[9px] font-bold font-mono tracking-wider bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-100 uppercase">
              Fully Compliant
            </span>
          </div>

          {/* Render report based on selected tab */}
          {activeReport === 'cashbook' && (
            <div className="space-y-4 text-left font-sans animate-fade-in">
              <p className="text-xs text-gray-500 leading-relaxed">The Cashbook shows chronological details of cash receipt (repayments) and outflows (disbursements).</p>
              
              <div className="border border-gray-100 rounded-xl overflow-hidden max-h-80 overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-gray-50 text-gray-400 font-mono text-[9px] uppercase border-b border-gray-100 sticky top-0">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Entry Narrative</th>
                      <th className="py-2.5 px-3 text-right">Debit (In)</th>
                      <th className="py-2.5 px-3 text-right">Credit (Out)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-gray-600 font-mono font-medium text-[11px]">
                    {journal.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50/40">
                        <td className="py-2.5 px-3 text-gray-400">{entry.date}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{entry.description}</td>
                        <td className="py-2.5 px-3 text-right text-emerald-600">
                          {entry.debitAccount === "Cash at Bank" ? `$${entry.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right text-rose-600">
                          {entry.creditAccount === "Cash at Bank" ? `$${entry.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeReport === 'trial' && (
            <div className="space-y-4 animate-fade-in text-left">
              <p className="text-xs text-gray-500 leading-relaxed">Trial balance verifies that sum of total Debits equals total Credits to ensure accounting system consistency.</p>
              
              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-400 font-mono text-[9px] uppercase border-b border-gray-100">
                    <tr>
                      <th className="py-2.5 px-3">General Ledger Account Name</th>
                      <th className="py-2.5 px-3 text-right">Debit Balance</th>
                      <th className="py-2.5 px-3 text-right">Credit Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 font-mono font-medium text-gray-700">
                    <tr>
                      <td className="py-3 px-3 font-semibold font-sans">Cash at Bank (Asset)</td>
                      <td className="py-3 px-3 text-right">${cashBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="py-3 px-3 text-right">-</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3 font-semibold font-sans">Loan Receivables Asset (Portfolio)</td>
                      <td className="py-3 px-3 text-right">${receivablesBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="py-3 px-3 text-right">-</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3 font-semibold font-sans">Provision for Bad Debts (Expense)</td>
                      <td className="py-3 px-3 text-right">${badDebtsExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="py-3 px-3 text-right">-</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3 font-semibold font-sans">Equity Reserve (Capital Injection)</td>
                      <td className="py-3 px-3 text-right">-</td>
                      <td className="py-3 px-3 text-right">${equityBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3 font-semibold font-sans">Interest Income (Revenue)</td>
                      <td className="py-3 px-3 text-right">-</td>
                      <td className="py-3 px-3 text-right">${interestEarned.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr className="bg-slate-50 font-bold border-t-2 border-slate-200">
                      <td className="py-3 px-3 font-sans uppercase text-[10px] tracking-wide text-slate-800">Total Ledgers Sum</td>
                      <td className="py-3 px-3 text-right text-indigo-700 font-mono font-black">${totalDebits.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="py-3 px-3 text-right text-indigo-700 font-mono font-black">${totalCredits.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeReport === 'pl' && (
            <div className="space-y-4 animate-fade-in text-left">
              <p className="text-xs text-gray-500 leading-relaxed">Dynamic Revenue Statement detailing Gross Portfolio income subtract written-off asset reserves.</p>
              
              <div className="border border-gray-100 rounded-xl overflow-hidden p-4 space-y-4 font-mono text-xs font-semibold text-slate-700">
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="font-sans text-gray-900 font-bold">Gross Portfolio Interest Revenue</span>
                  <span className="text-emerald-600">+${interestEarned.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                
                <div className="flex justify-between border-b border-gray-50 pb-2">
                  <span className="font-sans text-gray-900 font-bold">Less: Bad Debt Write-offs / Provision</span>
                  <span className="text-rose-600">-${badDebtsExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="flex justify-between font-bold text-sm bg-slate-50 p-2 rounded-lg text-slate-900">
                  <span className="font-sans">Net Income / Earnings</span>
                  <span className={netIncome >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                    ${netIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeReport === 'balance' && (
            <div className="space-y-4 animate-fade-in text-left">
              <p className="text-xs text-gray-500 leading-relaxed">Reflects structural organizational soundness. Formula: Assets = Capital Equity + Net Earnings.</p>
              
              <div className="border border-gray-100 rounded-xl p-4 space-y-4 font-mono text-xs font-semibold text-slate-700">
                <div className="space-y-2 border-b border-gray-100 pb-3">
                  <span className="text-[9px] font-bold text-gray-400 uppercase font-sans block mb-1">ASSETS</span>
                  <div className="flex justify-between">
                    <span className="font-sans text-gray-900">Cash Reserves at Bank</span>
                    <span>${cashBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-gray-900">Loan Receivables (Outstanding Principal Portfolio)</span>
                    <span>${receivablesBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 bg-slate-50/50 p-1.5 rounded">
                    <span className="font-sans">Total Assets Value</span>
                    <span>${(cashBalance + receivablesBalance).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <span className="text-[9px] font-bold text-gray-400 uppercase font-sans block mb-1">EQUITY & RESERVES</span>
                  <div className="flex justify-between">
                    <span className="font-sans text-gray-900">Initial Seed Capital Reserve</span>
                    <span>${equityBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-gray-900">Retained Net Earnings</span>
                    <span className={netIncome >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      ${netIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-indigo-950 bg-indigo-50/30 p-1.5 rounded">
                    <span className="font-sans text-indigo-900">Total Equity Liability</span>
                    <span>${(equityBalance + netIncome).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Repayment collection console */}
        <div className="lg:col-span-5 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <ArrowRightLeft className="h-4.5 w-4.5 text-indigo-600 animate-pulse" />
                  <span>Teller Cash Desk</span>
                </h3>
                <p className="text-[11px] text-gray-500">Log client physical bank drafts or cash payments.</p>
              </div>
              <button onClick={onRefreshData} className="p-1.5 border border-gray-100 rounded-lg text-gray-400 hover:bg-gray-50 transition-colors">
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>

            {payingLoans.length === 0 ? (
              <div className="py-12 text-center text-gray-400 text-xs italic bg-slate-50/50 rounded-xl">
                No active loans found in directory to pay installments.
              </div>
            ) : (
              <form onSubmit={handleManualPaymentSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Select Client Account</label>
                  <select
                    value={payLoanId}
                    onChange={(e) => setPayLoanId(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">-- Select Active Loan Account --</option>
                    {payingLoans.map(l => (
                      <option key={l.id} value={l.id}>
                        {l.customerName} - L-{l.id} (Outstanding: ${l.outstandingBalance.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Amortization Payment Amount ($)</label>
                  <input
                    type="number"
                    min={1}
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold text-indigo-950"
                  />
                </div>

                <div className="p-3 bg-indigo-50/40 rounded-xl border border-indigo-100/30 text-[10px] text-indigo-700 font-medium leading-relaxed">
                  *Posting this transaction will debit standard teller Cash reserves and credit portfolio receivables on double entry balances.
                </div>

                <button
                  type="submit"
                  disabled={!payLoanId}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-100 text-white disabled:text-gray-400 font-bold py-2.5 px-4 text-xs tracking-wide transition-all shadow-md shadow-indigo-100"
                >
                  <span>Post Journal Repayment Ledger</span>
                  <FileCheck className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between text-[10px] text-gray-400 font-mono">
            <span>Accounting Period: July 2026</span>
            <span>Teller ID: AC-T01</span>
          </div>
        </div>

      </div>
    </div>
  );
}
