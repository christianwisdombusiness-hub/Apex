import React, { useState } from 'react';
import { 
  FileText, ShieldAlert, Sparkles, Check, X, RefreshCw, 
  DollarSign, Landmark, TrendingUp, AlertTriangle, MessageSquare, AlertCircle 
} from 'lucide-react';
import { LoanApplication, Customer } from '../types';

interface BranchManagerProps {
  loans: LoanApplication[];
  customers: Customer[];
  onUpdateStatus: (loanId: string, status: string, comment: string) => void;
  onRefreshData: () => void;
}

export default function BranchManagerDashboard({
  loans = [],
  customers = [],
  onUpdateStatus,
  onRefreshData
}: BranchManagerProps) {
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);
  const [managerComment, setManagerComment] = useState('');
  const [underwritingLoader, setUnderwritingLoader] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any | null>(null);

  // Focus queue is loans waiting for Manager Review, Document Verification, or Credit Assessment
  const pendingLoans = loans.filter(l => 
    l.status === 'submitted' || 
    l.status === 'document_verified' || 
    l.status === 'credit_assessed' || 
    l.status === 'manager_review'
  );

  const selectedLoan = loans.find(l => l.id === selectedLoanId);
  const selectedCustomer = selectedLoan ? customers.find(c => c.id === selectedLoan.customerId) : null;

  // Run or retrieve Gemini-powered advanced AI Underwriting
  const handleTriggerAiUnderwriting = async () => {
    if (!selectedLoan || !selectedCustomer) return;
    setUnderwritingLoader(true);
    setAiAnalysisResult(null);

    try {
      const res = await fetch('/api/credit-assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: selectedCustomer.id,
          amount: selectedLoan.amount,
          tenureMonths: selectedLoan.tenureMonths,
          productInterest: selectedLoan.interestRate,
          productType: selectedLoan.interestType,
          monthlyExpenses: selectedCustomer.monthlySalary * 0.35 // estimated baseline
        })
      });

      if (!res.ok) throw new Error("AI assessment call failed.");
      const data = await res.json();
      setAiAnalysisResult(data);
    } catch (e) {
      console.error(e);
      // Fallback to existing loan credit assessment
      setAiAnalysisResult(selectedLoan.creditAssessment || {
        debtToIncomeRatio: 40,
        affordabilityScore: 60,
        fraudRisk: 'medium',
        aiRecommendation: 'System recommendation failed. Fallback credit scoring indicates marginal parameters.'
      });
    } finally {
      setUnderwritingLoader(false);
    }
  };

  const handleDecision = (status: 'approved' | 'rejected') => {
    if (!selectedLoanId) return;
    onUpdateStatus(selectedLoanId, status, managerComment);
    setManagerComment('');
    setSelectedLoanId(null);
    setAiAnalysisResult(null);
  };

  // Branch KPIs calculated locally
  const activeCount = loans.filter(l => l.status === 'active').length;
  const overdueCount = loans.filter(l => {
    if (l.status !== 'active') return false;
    return l.repaymentSchedule.some(r => r.status === 'late' || (r.status === 'pending' && new Date(r.dueDate) < new Date()));
  }).length;

  const totalDisbursed = loans.reduce((sum, l) => sum + (l.status !== 'draft' && l.status !== 'rejected' ? l.amount : 0), 0);

  return (
    <div className="space-y-6 text-left">
      {/* Branch Stats Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white p-5 rounded-2xl shadow-sm relative overflow-hidden">
          <div className="relative z-10">
            <span className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest font-mono">Metro Branch Capital Outflow</span>
            <span className="text-2xl font-black block mt-1 font-mono">${totalDisbursed.toLocaleString()}</span>
            <span className="text-[10px] text-indigo-300 font-medium block mt-1.5 flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-400" />
              <span>Includes {activeCount} active operational accounts</span>
            </span>
          </div>
          <div className="absolute right-0 bottom-0 translate-y-1/4 translate-x-1/4 opacity-10">
            <Landmark className="h-32 w-32" />
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">Approval Workflow Queue</span>
            <span className="text-xl font-black text-slate-900 block mt-1 font-mono">{pendingLoans.length} Loans</span>
            <span className="text-[10px] text-indigo-600 font-semibold block mt-1">Requires supervisor check</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <FileText className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">Portfolio At Risk</span>
            <span className="text-xl font-black text-amber-600 block mt-1 font-mono">{overdueCount} Accounts</span>
            <span className="text-[10px] text-gray-400 block mt-1">Overdue amortization balances</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <ShieldAlert className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Underwriting board layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Loan Queue List */}
        <div className="lg:col-span-5 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Pending Underwriting Queue</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Filter applications submitted by loan officers.</p>
            </div>
            <button 
              onClick={onRefreshData}
              className="p-1.5 border border-gray-100 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {pendingLoans.map((loan) => {
              const active = loan.id === selectedLoanId;
              return (
                <button
                  key={loan.id}
                  onClick={() => {
                    setSelectedLoanId(loan.id);
                    setAiAnalysisResult(null);
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex flex-col justify-between gap-2 ${
                    active 
                      ? 'border-indigo-600 bg-indigo-50/30 ring-2 ring-indigo-500/10' 
                      : 'border-gray-100 hover:border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5 w-full">
                    <div>
                      <span className="text-xs font-black text-gray-900 block">{loan.customerName}</span>
                      <span className="text-[10px] text-gray-400 font-bold font-mono tracking-wider block mt-0.5">{loan.productName}</span>
                    </div>
                    <span className="text-xs font-bold text-indigo-950 font-mono">${loan.amount.toLocaleString()}</span>
                  </div>

                  <div className="flex items-center justify-between w-full mt-2 pt-2 border-t border-gray-100/50">
                    <span className="text-[9px] text-gray-400 font-mono">Applied: {loan.dateApplied}</span>
                    <span className={`text-[8px] font-bold tracking-widest font-mono uppercase px-1.5 py-0.5 rounded ${
                      loan.status === 'submitted' ? 'bg-amber-50 text-amber-700' : 'bg-indigo-50 text-indigo-700'
                    }`}>
                      {loan.status}
                    </span>
                  </div>
                </button>
              );
            })}

            {pendingLoans.length === 0 && (
              <div className="py-12 text-center text-gray-400 text-xs italic">
                Clean board! No pending applications in underwriting pipeline currently.
              </div>
            )}
          </div>
        </div>

        {/* Selected Underwriting Panel */}
        <div className="lg:col-span-7 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          {selectedLoan && selectedCustomer ? (
            <div className="space-y-5 animate-fade-in text-left">
              <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Underwriting Assessment: {selectedLoan.customerName}</h3>
                  <span className="text-[10px] font-mono text-gray-400 font-bold block">Application ID: L-{selectedLoan.id}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-indigo-600 font-mono block">${selectedLoan.amount.toLocaleString()}</span>
                  <span className="text-[9px] font-mono text-gray-400 block">{selectedLoan.tenureMonths} Months • {selectedLoan.interestType}</span>
                </div>
              </div>

              {/* Applicant core parameters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl">
                <div>
                  <span className="text-[9px] text-gray-400 block">Monthly Salary</span>
                  <span className="text-xs font-bold text-slate-800 font-mono block mt-0.5">${selectedCustomer.monthlySalary.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 block">Occupation</span>
                  <span className="text-xs font-bold text-slate-800 truncate block mt-0.5">{selectedCustomer.occupation}</span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 block">Credit Score</span>
                  <span className={`text-xs font-black font-mono block mt-0.5 ${
                    selectedCustomer.creditScore >= 700 ? 'text-emerald-600' :
                    selectedCustomer.creditScore >= 600 ? 'text-amber-600' : 'text-rose-600'
                  }`}>
                    {selectedCustomer.creditScore}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 block">KYC Status</span>
                  <span className="text-[9px] font-mono font-extrabold tracking-wider bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded block mt-0.5 uppercase border border-emerald-100 w-max">
                    {selectedCustomer.kycStatus}
                  </span>
                </div>
              </div>

              {/* Verified Documents */}
              <div>
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Verified Uploaded Documents</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedLoan.kycDocuments.map((doc, dIdx) => (
                    <div key={dIdx} className="flex items-center justify-between border border-gray-100 rounded-xl p-2.5 text-xs bg-white">
                      <div className="truncate max-w-[140px]">
                        <span className="font-semibold block text-gray-800 truncate">{doc.type}</span>
                        <span className="text-[9px] text-gray-400 font-mono block truncate">{doc.fileName}</span>
                      </div>
                      <span className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">Checked</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gemini AI Smart Underwriter section */}
              <div className="border border-indigo-100 rounded-2xl overflow-hidden bg-indigo-50/20">
                <div className="bg-indigo-900 text-white p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-300 animate-pulse" />
                    <span className="text-xs font-bold">Apex Gemini Underwriting Assistant</span>
                  </div>
                  <button
                    onClick={handleTriggerAiUnderwriting}
                    disabled={underwritingLoader}
                    className="flex items-center gap-1 bg-white hover:bg-gray-50 text-indigo-900 font-bold px-3 py-1 rounded-lg text-[10px] transition-all cursor-pointer shadow"
                  >
                    {underwritingLoader ? <RefreshCw className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                    <span>{aiAnalysisResult ? 'Rerun Analysis' : 'Run Deep Assessment'}</span>
                  </button>
                </div>

                <div className="p-4 text-xs leading-relaxed text-gray-700">
                  {aiAnalysisResult ? (
                    <div className="space-y-3.5 text-left">
                      <div className="grid grid-cols-3 gap-3 border-b border-indigo-100/30 pb-3">
                        <div className="p-2 bg-white rounded-lg border border-indigo-100/50">
                          <span className="text-[9px] text-gray-400 block uppercase font-sans">Debt-to-Income</span>
                          <span className="text-xs font-bold font-mono text-indigo-950 block mt-0.5">{aiAnalysisResult.debtToIncomeRatio}%</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-indigo-100/50">
                          <span className="text-[9px] text-gray-400 block uppercase font-sans">Affordability</span>
                          <span className="text-xs font-bold font-mono text-indigo-950 block mt-0.5">{aiAnalysisResult.affordabilityScore}/100</span>
                        </div>
                        <div className="p-2 bg-white rounded-lg border border-indigo-100/50">
                          <span className="text-[9px] text-gray-400 block uppercase font-sans">Risk Level</span>
                          <span className={`text-xs font-bold font-mono block mt-0.5 uppercase ${
                            aiAnalysisResult.fraudRisk === 'low' ? 'text-emerald-600' :
                            aiAnalysisResult.fraudRisk === 'medium' ? 'text-amber-600' : 'text-rose-600'
                          }`}>{aiAnalysisResult.fraudRisk}</span>
                        </div>
                      </div>
                      
                      <div className="bg-white/80 border border-indigo-50 rounded-xl p-3 text-xs leading-relaxed">
                        <span className="text-[9px] font-bold text-indigo-600 uppercase font-mono block mb-1">Recommendation Summary</span>
                        <p className="font-medium text-gray-700">{aiAnalysisResult.aiRecommendation}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-2 text-center text-gray-500 italic flex flex-col items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-indigo-400" />
                      <span>Click "Run Deep Assessment" to query server-side Gemini underwriters on structural debt-to-income and affordability ratios.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Comments & Actions */}
              <div className="space-y-3">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Manager Decisions & Comments</label>
                <textarea
                  placeholder="Record comment, override justifications, or rejection specifics here..."
                  value={managerComment}
                  onChange={(e) => setManagerComment(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 h-16 resize-none"
                />

                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => handleDecision('rejected')}
                    className="flex items-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100 font-bold px-4 py-2 rounded-xl text-xs transition-colors"
                  >
                    <X className="h-4 w-4" />
                    <span>Reject Application</span>
                  </button>
                  <button
                    onClick={() => handleDecision('approved')}
                    className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-md shadow-indigo-100"
                  >
                    <Check className="h-4 w-4" />
                    <span>Approve & Disburse</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-24 text-center text-gray-400 flex flex-col items-center justify-center gap-3">
              <FileText className="h-10 w-10 text-gray-300" />
              <p className="text-xs font-semibold">Select an application from the underwriting queue to review applicant details.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
