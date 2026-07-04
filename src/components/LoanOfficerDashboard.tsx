import React, { useState } from 'react';
import { 
  UserPlus, FilePlus, Users, Check, AlertCircle, RefreshCw, 
  Upload, FileText, ArrowRight, DollarSign 
} from 'lucide-react';
import { Customer, LoanProduct, LoanApplication } from '../types';

interface LoanOfficerProps {
  customers: Customer[];
  products: LoanProduct[];
  loans: LoanApplication[];
  onAddCustomer: (customer: Customer) => void;
  onSubmitLoan: (loanInput: any) => void;
  onRefreshData: () => void;
}

export default function LoanOfficerDashboard({
  customers = [],
  products = [],
  loans = [],
  onAddCustomer,
  onSubmitLoan,
  onRefreshData
}: LoanOfficerProps) {
  const [activeTab, setActiveTab] = useState<'register' | 'apply' | 'directory'>('register');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Registration states
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regId, setRegId] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regSalary, setRegSalary] = useState(3500);
  const [regOccupation, setRegOccupation] = useState('');
  const [regEmployer, setRegEmployer] = useState('');
  const [regCreditScore, setRegCreditScore] = useState(650);

  // Application states
  const [appCustomerId, setAppCustomerId] = useState('');
  const [appProductId, setAppProductId] = useState('');
  const [appAmount, setAppAmount] = useState(5000);
  const [appTenure, setAppTenure] = useState(12);
  const [appExpenses, setAppExpenses] = useState(800);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail) return;

    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      name: regName,
      email: regEmail,
      phone: regPhone,
      nationalId: regId,
      address: regAddress,
      occupation: regOccupation,
      employer: regEmployer,
      monthlySalary: regSalary,
      bankDetails: {
        bankName: 'National Bank',
        accountNo: `12000${Math.floor(100000 + Math.random() * 900000)}`,
        routingNo: '021000021'
      },
      creditScore: regCreditScore,
      kycStatus: 'pending',
      guarantor: {
        name: 'Guarantor Fullname',
        phone: '+1-555-0900',
        nationalId: 'ID-882291'
      }
    };

    onAddCustomer(newCustomer);
    triggerToast(`Customer ${regName} onboarded successfully!`);
    
    // Reset forms
    setRegName('');
    setRegEmail('');
    setRegPhone('');
    setRegId('');
    setRegAddress('');
    setRegSalary(3500);
    setRegOccupation('');
    setRegEmployer('');
    setRegCreditScore(650);
    setActiveTab('apply');
    setAppCustomerId(newCustomer.id);
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appCustomerId || !appProductId) return;

    onSubmitLoan({
      customerId: appCustomerId,
      productId: appProductId,
      amount: appAmount,
      tenureMonths: appTenure,
      monthlyExpenses: appExpenses,
      nationalIdFile: 'kyc_id_card.pdf',
      paySlipFile: 'kyc_payslip_3m.pdf',
      authorName: 'Alice LoanOfficer',
      authorRole: 'officer'
    });

    triggerToast(`Application submitted to underwriter queue!`);
    setAppAmount(5000);
    setActiveTab('directory');
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6 text-left relative">
      
      {/* Dynamic inline notification */}
      {toastMessage && (
        <div className="absolute top-0 right-0 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-emerald-100 flex items-center gap-2 z-50 animate-bounce">
          <Check className="h-4 w-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Mini tabs */}
      <div className="flex border-b border-gray-100">
        <button
          onClick={() => setActiveTab('register')}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all ${activeTab === 'register' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
        >
          <div className="flex items-center gap-1.5">
            <UserPlus className="h-4 w-4" />
            <span>Onboard Customer</span>
          </div>
        </button>
        <button
          onClick={() => {
            setActiveTab('apply');
            if (customers.length > 0 && !appCustomerId) setAppCustomerId(customers[0].id);
            if (products.length > 0 && !appProductId) setAppProductId(products[0].id);
          }}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all ${activeTab === 'apply' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
        >
          <div className="flex items-center gap-1.5">
            <FilePlus className="h-4 w-4" />
            <span>Draft Application</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('directory')}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all ${activeTab === 'directory' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-700'}`}
        >
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4" />
            <span>Customer Registry</span>
          </div>
        </button>
      </div>

      {/* tab sandbox */}
      {activeTab === 'register' && (
        <form onSubmit={handleRegister} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Onboard New Customer</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Capture legal identities and basic structural financials for automatic underwriting checks.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Full Legal Name</label>
              <input
                type="text"
                required
                placeholder="e.g. John Doe"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Email Address</label>
              <input
                type="email"
                required
                placeholder="john.doe@gmail.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Mobile Line</label>
              <input
                type="text"
                placeholder="+1-555-0100"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">National ID/SSN</label>
              <input
                type="text"
                placeholder="US-991122"
                value={regId}
                onChange={(e) => setRegId(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Occupation Title</label>
              <input
                type="text"
                placeholder="Junior Accountant"
                value={regOccupation}
                onChange={(e) => setRegOccupation(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Employer Name</label>
              <input
                type="text"
                placeholder="Apex Logistics"
                value={regEmployer}
                onChange={(e) => setRegEmployer(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Residential Address</label>
              <input
                type="text"
                placeholder="404 Elm St, Suite 10"
                value={regAddress}
                onChange={(e) => setRegAddress(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Monthly Net Salary ($)</label>
              <input
                type="number"
                value={regSalary}
                onChange={(e) => setRegSalary(Number(e.target.value))}
                className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Experian Credit Score (300-850)</label>
              <input
                type="number"
                min={300}
                max={850}
                value={regCreditScore}
                onChange={(e) => setRegCreditScore(Number(e.target.value))}
                className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-md shadow-indigo-100"
            >
              <span>Onboard & Register</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}

      {activeTab === 'apply' && (
        <form onSubmit={handleApply} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Draft Customer Loan Application</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Submit draft loan requirements to regional supervisor underwriting queues.</p>
          </div>

          {customers.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-xs italic bg-slate-50 rounded-xl">
              Onboard a customer first to draft applications!
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Target Customer</label>
                  <select
                    value={appCustomerId}
                    onChange={(e) => setAppCustomerId(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} (Experian {c.creditScore})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Loan Product Blueprint</label>
                  <select
                    value={appProductId}
                    onChange={(e) => setAppProductId(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.interestRate}% APR)</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Requested Principal Amount ($)</label>
                  <input
                    type="number"
                    value={appAmount}
                    onChange={(e) => setAppAmount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Desired Tenure (Months)</label>
                  <input
                    type="number"
                    value={appTenure}
                    onChange={(e) => setAppTenure(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Self-Reported Expenses ($/mo)</label>
                  <input
                    type="number"
                    value={appExpenses}
                    onChange={(e) => setAppExpenses(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* compliance docs simulation */}
              <div className="border border-gray-100 rounded-xl p-4 bg-slate-50/50">
                <span className="text-[10px] font-bold text-gray-400 uppercase block tracking-wider mb-2">Compliance Document uploads (Simulated)</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-500">
                  <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-gray-100">
                    <Upload className="h-4 w-4 text-indigo-500 shrink-0" />
                    <span>Upload Government ID Scan.pdf</span>
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded ml-auto">Ready</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-gray-100">
                    <Upload className="h-4 w-4 text-indigo-500 shrink-0" />
                    <span>Upload Net Salary Stub.pdf</span>
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded ml-auto">Ready</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-md shadow-indigo-100"
                >
                  <span>Submit to Underwriting Queue</span>
                  <Check className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </form>
      )}

      {activeTab === 'directory' && (
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Onboarded Customer Directory</h3>
              <p className="text-[11px] text-gray-500">Total registered database records.</p>
            </div>
            <button onClick={onRefreshData} className="p-1.5 border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 transition-colors">
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="border border-gray-100 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-gray-50 text-gray-400 font-mono text-[9px] uppercase border-b border-gray-100">
                <tr>
                  <th className="py-2.5 px-3">Customer Profile</th>
                  <th className="py-2.5 px-3">Employer & Income</th>
                  <th className="py-2.5 px-3">Credit Score</th>
                  <th className="py-2.5 px-3 text-right">Bank Allocation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-medium text-gray-600">
                {customers.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-gray-950 block">{c.name}</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">{c.email} • {c.phone}</span>
                    </td>
                    <td className="py-2.5 px-3 text-left">
                      <span className="font-bold text-slate-800 block text-[11px]">${c.monthlySalary.toLocaleString()}/mo</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5 truncate max-w-[150px]">{c.employer || 'Not recorded'}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                        c.creditScore >= 700 ? 'bg-emerald-50 text-emerald-700' :
                        c.creditScore >= 600 ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                      }`}>
                        {c.creditScore}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[10px] text-gray-500">
                      <span>{c.bankDetails.bankName}</span>
                      <span className="block text-[9px] text-gray-400 mt-0.5">Ac: {c.bankDetails.accountNo}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
