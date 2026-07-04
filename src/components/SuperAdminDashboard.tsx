import React, { useState } from 'react';
import { 
  Plus, Settings, Database, Server, RefreshCw, Landmark, 
  Percent, FileText, Check, AlertCircle, Trash2, Shield 
} from 'lucide-react';
import { LoanProduct, Branch, AuditLog, JournalEntry } from '../types';

interface SuperAdminProps {
  products: LoanProduct[];
  branches: Branch[];
  auditLogs: AuditLog[];
  journal: JournalEntry[];
  onAddProduct: (product: LoanProduct) => void;
  onRefreshData: () => void;
}

export default function SuperAdminDashboard({
  products = [],
  branches = [],
  auditLogs = [],
  journal = [],
  onAddProduct,
  onRefreshData
}: SuperAdminProps) {
  const [showProductForm, setShowProductForm] = useState(false);
  const [searchAudit, setSearchAudit] = useState('');
  
  // Product Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [minAmount, setMinAmount] = useState(1000);
  const [maxAmount, setMaxAmount] = useState(50000);
  const [interestRate, setInterestRate] = useState(10);
  const [interestType, setInterestType] = useState<'flat' | 'reducing'>('flat');
  const [tenureMonths, setTenureMonths] = useState(12);
  const [repaymentFrequency, setRepaymentFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'quarterly'>('monthly');
  const [processingFee, setProcessingFee] = useState(150);
  const [insuranceFee, setInsuranceFee] = useState(50);
  const [requiredDocInput, setRequiredDocInput] = useState('');
  const [requiredDocs, setRequiredDocs] = useState<string[]>(['National ID', 'Payslip']);

  const handleAddDocTag = () => {
    if (requiredDocInput.trim()) {
      setRequiredDocs([...requiredDocs, requiredDocInput.trim()]);
      setRequiredDocInput('');
    }
  };

  const handleRemoveDocTag = (index: number) => {
    setRequiredDocs(requiredDocs.filter((_, i) => i !== index));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newProd: LoanProduct = {
      id: `prod-${Date.now()}`,
      name,
      description,
      minAmount,
      maxAmount,
      interestRate,
      interestType,
      tenureMonths,
      repaymentFrequency,
      processingFee,
      insuranceFee,
      lateFee: 5,
      gracePeriodDays: 3,
      requiredDocs
    };

    onAddProduct(newProd);
    
    // reset form
    setName('');
    setDescription('');
    setMinAmount(1000);
    setMaxAmount(50000);
    setInterestRate(10);
    setInterestType('flat');
    setTenureMonths(12);
    setRequiredDocs(['National ID', 'Payslip']);
    setShowProductForm(false);
  };

  const filteredLogs = auditLogs.filter(log => 
    log.action.toLowerCase().includes(searchAudit.toLowerCase()) ||
    log.userName.toLowerCase().includes(searchAudit.toLowerCase()) ||
    log.details.toLowerCase().includes(searchAudit.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Overview stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-100 p-4 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">Gross Branch Liquidity</span>
            <span className="text-xl font-black text-slate-900 block mt-1 font-mono">$465,000</span>
            <span className="text-[10px] text-emerald-500 font-semibold block mt-0.5">Seeded organization treasury</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Landmark className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-4 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">Active Products</span>
            <span className="text-xl font-black text-slate-900 block mt-1 font-mono">{products.length} Blueprints</span>
            <span className="text-[10px] text-gray-400 block mt-0.5">Custom configurations</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Percent className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-4 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">Active Branches</span>
            <span className="text-xl font-black text-slate-900 block mt-1 font-mono">{branches.length} Nodes</span>
            <span className="text-[10px] text-emerald-500 font-semibold block mt-0.5">Multi-branch ledger sync</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Server className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-4 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">Audit Log Length</span>
            <span className="text-xl font-black text-slate-900 block mt-1 font-mono">{auditLogs.length} Events</span>
            <span className="text-[10px] text-indigo-600 font-semibold block mt-0.5">Traceable immutable records</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Database className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Products settings panel */}
        <div className="lg:col-span-7 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Loan Product Blueprints</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Establish unlimited custom loan parameters and requirements.</p>
            </div>
            <button
              onClick={() => setShowProductForm(!showProductForm)}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all shadow-md shadow-indigo-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Blueprint</span>
            </button>
          </div>

          {/* New Product Form dialog inline */}
          {showProductForm && (
            <form onSubmit={handleFormSubmit} className="bg-indigo-50/25 border border-indigo-100/50 rounded-2xl p-5 space-y-4 animate-fade-in text-left">
              <h4 className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                <Settings className="h-4 w-4 text-indigo-600" />
                <span>Configure New Product Blueprint</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Product Blueprint Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Student Emergency Fund"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Amortization Method</label>
                  <select
                    value={interestType}
                    onChange={(e: any) => setInterestType(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="flat">Flat Interest Rate</option>
                    <option value="reducing">Reducing Balance (EPI)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Product Description</label>
                <textarea
                  required
                  placeholder="Summarize eligibility rules or loan purposes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 h-16 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Min Principal</label>
                  <input
                    type="number"
                    value={minAmount}
                    onChange={(e) => setMinAmount(Number(e.target.value))}
                    className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Max Principal</label>
                  <input
                    type="number"
                    value={maxAmount}
                    onChange={(e) => setMaxAmount(Number(e.target.value))}
                    className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Annual Rate %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Tenure (Months)</label>
                  <input
                    type="number"
                    value={tenureMonths}
                    onChange={(e) => setTenureMonths(Number(e.target.value))}
                    className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Required document tags input */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">Compliance Required Documents</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Utility Bill, Corporate Lease"
                    value={requiredDocInput}
                    onChange={(e) => setRequiredDocInput(e.target.value)}
                    className="flex-1 bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddDocTag}
                    className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Add Tag
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {requiredDocs.map((doc, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-md px-2 py-0.5 font-semibold">
                      <span>{doc}</span>
                      <button type="button" onClick={() => handleRemoveDocTag(idx)} className="text-indigo-400 hover:text-indigo-700 font-bold ml-1">×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-md shadow-indigo-100"
                >
                  Save Blueprint
                </button>
              </div>
            </form>
          )}

          {/* Products Table */}
          <div className="border border-gray-100 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-gray-50 text-gray-400 font-mono text-[9px] uppercase tracking-wider border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">Blueprint</th>
                  <th className="py-3 px-4">Amount Limit</th>
                  <th className="py-3 px-4">Rate & Method</th>
                  <th className="py-3 px-4">Term</th>
                  <th className="py-3 px-4">Compliance Docs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-medium text-gray-700">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-indigo-50/10">
                    <td className="py-3.5 px-4 text-left">
                      <span className="font-bold text-gray-900 block">{p.name}</span>
                      <span className="text-[10px] text-gray-400 font-normal leading-relaxed block mt-0.5 max-w-[240px] truncate">{p.description}</span>
                    </td>
                    <td className="py-3.5 px-4 text-left font-mono text-[11px]">
                      <span>${p.minAmount.toLocaleString()} - ${p.maxAmount.toLocaleString()}</span>
                    </td>
                    <td className="py-3.5 px-4 text-left font-mono">
                      <span className="font-bold text-indigo-700 block text-[11px]">{p.interestRate}% APR</span>
                      <span className="text-[9px] text-gray-400 uppercase font-bold tracking-wider block mt-0.5">{p.interestType} method</span>
                    </td>
                    <td className="py-3.5 px-4 text-left font-mono text-[11px]">
                      <span>{p.tenureMonths} Months</span>
                    </td>
                    <td className="py-3.5 px-4 text-left">
                      <div className="flex flex-wrap gap-1 max-w-[150px]">
                        {p.requiredDocs.map((doc, dIdx) => (
                          <span key={dIdx} className="text-[8px] bg-slate-100 text-slate-500 font-mono px-1 py-0.5 rounded-md font-semibold truncate max-w-[80px]">
                            {doc}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Log panel */}
        <div className="lg:col-span-5 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Shield className="h-4.5 w-4.5 text-indigo-600" />
                  <span>Audit Log Ledger</span>
                </h3>
                <p className="text-[11px] text-gray-500">Immutable trace log of internal administrative actions.</p>
              </div>
              <button 
                onClick={onRefreshData}
                className="p-1.5 border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors"
                title="Refresh audit logs"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Audit search */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search audit trail by actor, action or detail..."
                value={searchAudit}
                onChange={(e) => setSearchAudit(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Audit logs stream list */}
            <div className="border border-gray-100 rounded-xl overflow-hidden max-h-[380px] overflow-y-auto divide-y divide-gray-50">
              {filteredLogs.map((log) => (
                <div key={log.id} className="p-3 text-left hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-start justify-between gap-1">
                    <span className={`text-[8px] font-bold tracking-widest font-mono uppercase px-1.5 py-0.5 rounded ${
                      log.role === 'admin' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                      log.role === 'manager' ? 'bg-violet-50 text-violet-700 border border-violet-100' :
                      log.role === 'officer' ? 'bg-sky-50 text-sky-700 border border-sky-100' :
                      'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    }`}>
                      {log.action}
                    </span>
                    <span className="text-[9px] font-mono text-gray-400">{log.timestamp.substring(11, 19)}</span>
                  </div>
                  <p className="text-[11px] text-gray-600 font-medium leading-relaxed mt-2">{log.details}</p>
                  <div className="flex items-center gap-1 text-[9px] text-gray-400 font-mono mt-1.5">
                    <span className="font-bold text-gray-500">{log.userName}</span>
                    <span>•</span>
                    <span>Role: {log.role}</span>
                  </div>
                </div>
              ))}
              {filteredLogs.length === 0 && (
                <div className="py-8 text-center text-gray-400 text-xs italic">
                  No matching log trails found in database.
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between text-[10px] text-gray-400 font-mono">
            <span>Database Integrity: SECURE</span>
            <span>Logs Synced: Local DB File</span>
          </div>
        </div>

      </div>

      {/* Branches configuration panel */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm text-left">
        <h3 className="text-sm font-extrabold text-slate-900 mb-1">Corporate Branch Network Node Status</h3>
        <p className="text-xs text-gray-500 mb-4">View active customer assignments, default ratios, and disbursements per regional physical office.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {branches.map((b) => (
            <div key={b.id} className="border border-gray-100 rounded-xl p-4 hover:border-indigo-100 transition-colors">
              <div className="flex items-center justify-between border-b border-gray-50 pb-2 mb-3">
                <div>
                  <h4 className="text-xs font-bold text-gray-900">{b.name}</h4>
                  <span className="text-[9px] font-mono font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded mt-1 inline-block">{b.code}</span>
                </div>
                <div className="h-7 w-7 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <Landmark className="h-4 w-4" />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <span className="text-[9px] text-gray-400 block uppercase font-sans">Disbursed Loans</span>
                  <span className="font-extrabold text-gray-800 block mt-0.5">{b.totalLoans} Accounts</span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 block uppercase font-sans">Branch Manager</span>
                  <span className="font-extrabold text-gray-800 block mt-0.5 truncate">{b.managerName}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
