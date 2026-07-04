import React, { useState } from 'react';
import { 
  CreditCard, Calendar, FileText, CheckCircle, Upload, 
  HelpCircle, Bot, DollarSign, Download, ArrowRight, ArrowLeft, RefreshCw 
} from 'lucide-react';
import { LoanApplication, Customer } from '../types';
import AiAdvisor from './AiAdvisor';

interface CustomerDashboardProps {
  loans: LoanApplication[];
  customer: Customer;
  onPayOnline: (loanId: string, installmentId: string, amount: number) => void;
  onRefreshData: () => void;
}

export default function CustomerDashboard({
  loans = [],
  customer,
  onPayOnline,
  onRefreshData
}: CustomerDashboardProps) {
  const [selectedInstId, setSelectedInstId] = useState<string | null>(null);
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);
  const [paymentLoader, setPaymentLoader] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showAdvisor, setShowAdvisor] = useState(false);

  // Credit Card Form State
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('***');

  // Customer loans filtered to current active sessions (simulate John Doe c1 by default)
  const myLoans = loans.filter(l => l.customerId === customer.id);
  const activeLoan = myLoans.find(l => l.status === 'active');
  const pendingLoan = myLoans.find(l => l.status === 'submitted' || l.status === 'draft' || l.status === 'manager_review');

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLoanId || !selectedInstId) return;

    setPaymentLoader(true);
    // Simulate payment processing time
    setTimeout(() => {
      const inst = activeLoan?.repaymentSchedule.find(r => r.id === selectedInstId);
      if (inst) {
        onPayOnline(selectedLoanId, selectedInstId, inst.totalDue - inst.amountPaid);
      }
      setPaymentLoader(false);
      setShowCheckoutModal(false);
      setSelectedInstId(null);
      setSelectedLoanId(null);
    }, 1500);
  };

  const handlePayTrigger = (loanId: string, installmentId: string) => {
    setSelectedLoanId(loanId);
    setSelectedInstId(installmentId);
    setShowCheckoutModal(true);
  };

  // Progress Bar percentage
  const totalPrincipal = activeLoan?.amount || 1;
  const outstanding = activeLoan?.outstandingBalance || 0;
  const paidRatio = Math.max(0, Math.min(100, Math.round(((totalPrincipal - outstanding) / totalPrincipal) * 100)));

  return (
    <div className="space-y-6 text-left relative">
      
      {/* Checkout Modal overlay */}
      {showCheckoutModal && selectedInstId && activeLoan && (
        <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-3xl border border-gray-100 p-6 max-w-md w-full shadow-2xl relative text-left space-y-4">
            <div className="flex items-center justify-between border-b border-gray-50 pb-3">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">Apex Secure Payment Gateway</h4>
                <p className="text-[10px] text-gray-400 font-mono">Simulating Stripe Integration Sandbox</p>
              </div>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">PCI-DSS Compliant</span>
            </div>

            <div className="p-3.5 bg-indigo-50/40 rounded-xl border border-indigo-100/30 flex items-center justify-between font-mono">
              <span className="text-xs text-indigo-900 font-semibold">Installment #{activeLoan.repaymentSchedule.find(r => r.id === selectedInstId)?.installmentNo}</span>
              <span className="text-base font-black text-indigo-950">${(activeLoan.repaymentSchedule.find(r => r.id === selectedInstId)!.totalDue - activeLoan.repaymentSchedule.find(r => r.id === selectedInstId)!.amountPaid).toFixed(2)}</span>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs font-semibold text-gray-700">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Credit Card Number</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={cardNumber} 
                    onChange={e => setCardNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 pl-10 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800"
                  />
                  <CreditCard className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Card Expiry</label>
                  <input 
                    type="text" 
                    value={cardExpiry} 
                    onChange={e => setCardExpiry(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Security CVV</label>
                  <input 
                    type="password" 
                    value={cardCvv} 
                    onChange={e => setCardCvv(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg py-2 px-3 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800 animate-pulse"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-50">
                <button
                  type="button"
                  onClick={() => setShowCheckoutModal(false)}
                  className="bg-white border border-gray-200 text-gray-600 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paymentLoader}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs tracking-wide shadow-md shadow-indigo-100 flex items-center justify-center gap-1.5 min-w-[120px]"
                >
                  {paymentLoader ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                  <span>{paymentLoader ? 'Processing...' : 'Authorize Card'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main container split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Loan balances and scheduling portal */}
        <div className="lg:col-span-7 space-y-6">
          {showAdvisor ? (
            <div className="space-y-3">
              <button
                onClick={() => setShowAdvisor(false)}
                className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Return to Loan Schedule Dashboard</span>
              </button>
              <AiAdvisor customerId={customer.id} customerName={customer.name} />
            </div>
          ) : (
            <>
              {/* Active Loan Progress Card */}
              {activeLoan ? (
                <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold tracking-widest text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full uppercase">Active Redemption Plan</span>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-1">{activeLoan.productName}</h3>
                    </div>
                    <button 
                      onClick={() => setShowAdvisor(true)}
                      className="flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-3.5 py-1.5 rounded-xl text-xs tracking-wide transition-colors"
                    >
                      <Bot className="h-4 w-4" />
                      <span>Financial AI Advisor</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-4 border-t border-b border-gray-50 py-4 font-mono">
                    <div>
                      <span className="text-[9px] text-gray-400 block font-sans">Active Principal Balance</span>
                      <span className="text-base font-extrabold block mt-0.5 text-indigo-950">${activeLoan.amount.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-400 block font-sans">Remaining Amortization</span>
                      <span className="text-base font-extrabold block mt-0.5 text-gray-800">${activeLoan.outstandingBalance.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-400 block font-sans">Next Payment Installment</span>
                      <span className="text-base font-extrabold block mt-0.5 text-gray-800">
                        ${(activeLoan.repaymentSchedule.find(r => r.status === 'pending') ? activeLoan.repaymentSchedule.find(r => r.status === 'pending')!.totalDue : 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-gray-400 uppercase tracking-wide">Redemption Progress</span>
                      <span className="text-indigo-600">{paidRatio}% Redempted</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-600 transition-all duration-500 rounded-full" style={{ width: `${paidRatio}%` }}></div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm text-center py-12 flex flex-col items-center justify-center gap-3">
                  <HelpCircle className="h-10 w-10 text-gray-300" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">No active operational loan balances</h3>
                    <p className="text-xs text-gray-500 max-w-[280px] mx-auto mt-1">If you have submitted a draft application, wait for your loan officer and branch manager to review and disburse.</p>
                  </div>
                  {pendingLoan && (
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-100/50 text-[11px] text-amber-800 font-semibold mt-2 max-w-sm">
                      🔍 Current Pending: {pendingLoan.productName} (${pendingLoan.amount.toLocaleString()} USD) - Status: <span className="uppercase">{pendingLoan.status}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Installment Ledger Calendar */}
              {activeLoan && (
                <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span>Loan Repayment Amortization Schedule</span>
                      </h4>
                      <p className="text-[10px] text-gray-400">View upcoming installment details and pay online via credit card.</p>
                    </div>
                    <button
                      onClick={onRefreshData}
                      className="p-1.5 border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-colors"
                    >
                      <RefreshCw className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="border border-gray-100 rounded-2xl overflow-hidden max-h-72 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-400 font-mono text-[9px] uppercase border-b border-gray-100 sticky top-0">
                        <tr>
                          <th className="py-2.5 px-3">Inst</th>
                          <th className="py-2.5 px-3">Due Date</th>
                          <th className="py-2.5 px-3 text-right">Principal</th>
                          <th className="py-2.5 px-3 text-right">Interest</th>
                          <th className="py-2.5 px-3 text-right">Total Installment</th>
                          <th className="py-2.5 px-3 text-right">Amortization Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 font-mono font-medium text-gray-600">
                        {activeLoan.repaymentSchedule.map(item => (
                          <tr key={item.id} className="hover:bg-slate-50/40">
                            <td className="py-2.5 px-3 font-semibold text-gray-900">#{item.installmentNo}</td>
                            <td className="py-2.5 px-3 text-[10px]">{item.dueDate}</td>
                            <td className="py-2.5 px-3 text-right text-gray-400">${item.principalDue.toFixed(2)}</td>
                            <td className="py-2.5 px-3 text-right text-gray-400">${item.interestDue.toFixed(2)}</td>
                            <td className="py-2.5 px-3 text-right font-bold text-indigo-950">${item.totalDue.toFixed(2)}</td>
                            <td className="py-2.5 px-3 text-right">
                              {item.status === 'paid' ? (
                                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block">Settled</span>
                              ) : (
                                <button
                                  onClick={() => handlePayTrigger(activeLoan.id, item.id)}
                                  className="text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition-colors border border-indigo-100 inline-block"
                                >
                                  Pay Online
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Self-serve sandbox and Document cabinet */}
        <div className="lg:col-span-5 bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="border-b border-gray-50 pb-3 mb-4 text-left">
              <h3 className="text-sm font-extrabold text-slate-900">Self-Serve Customer Tools</h3>
              <p className="text-[11px] text-gray-500">Fast tracking compliance updates and receipts.</p>
            </div>

            {/* Document cabinets */}
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase block tracking-wider mb-2">Compliance Document Cabinets</span>
                <div className="space-y-2 text-xs">
                  <div className="border border-gray-100 rounded-2xl p-3 bg-slate-50/50 flex items-center justify-between">
                    <div className="flex items-center gap-2 max-w-[150px] truncate">
                      <FileText className="h-4.5 w-4.5 text-indigo-600" />
                      <div>
                        <span className="font-bold block text-gray-800">National ID Scan</span>
                        <span className="text-[9px] text-gray-400 block font-mono">Verified • US-9831772.pdf</span>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-100">Verified</span>
                  </div>

                  <div className="border border-gray-100 rounded-2xl p-3 bg-slate-50/50 flex items-center justify-between">
                    <div className="flex items-center gap-2 max-w-[150px] truncate">
                      <FileText className="h-4.5 w-4.5 text-indigo-600" />
                      <div>
                        <span className="font-bold block text-gray-800">Net Salary Pay Stub</span>
                        <span className="text-[9px] text-gray-400 block font-mono">Verified • TechCorp_slip.pdf</span>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-100">Verified</span>
                  </div>
                </div>
              </div>

              {/* Upload compliance files drag-drop simulation */}
              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-5 text-center bg-gray-50/40 hover:bg-gray-50 transition-colors cursor-pointer">
                <Upload className="h-6 w-6 text-indigo-500 mx-auto mb-2" />
                <span className="text-xs font-bold text-gray-700 block">Upload Supplemental KYC Files</span>
                <span className="text-[9px] text-gray-400 mt-1 block">Drag and drop utility bills, deeds or financial affidavits here</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between text-[10px] text-gray-400 font-mono">
            <span>Customer Session: John Doe</span>
            <span>Credit Rating: AAA (Optimal)</span>
          </div>
        </div>

      </div>
    </div>
  );
}
