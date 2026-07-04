import React, { useState, useEffect } from 'react';
import { Percent, Calendar, ArrowRight, DollarSign, Download, Eye } from 'lucide-react';
import { generateRepaymentSchedule } from '../loanUtils';
import { LoanProduct, RepaymentScheduleItem } from '../types';

interface LoanCalculatorProps {
  products?: LoanProduct[];
  onApplyQuick?: (amount: number, productId: string) => void;
}

export default function LoanCalculatorComponent({ products = [], onApplyQuick }: LoanCalculatorProps) {
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [amount, setAmount] = useState<number>(5000);
  const [tenure, setTenure] = useState<number>(12);
  const [interestRate, setInterestRate] = useState<number>(12);
  const [interestType, setInterestType] = useState<'flat' | 'reducing'>('flat');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'quarterly'>('monthly');
  const [schedule, setSchedule] = useState<RepaymentScheduleItem[]>([]);

  // If products are available, set default product
  useEffect(() => {
    if (products.length > 0 && !selectedProductId) {
      const first = products[0];
      setSelectedProductId(first.id);
      setAmount(Math.round((first.minAmount + first.maxAmount) / 2));
      setTenure(first.tenureMonths);
      setInterestRate(first.interestRate);
      setInterestType(first.interestType);
      setFrequency(first.repaymentFrequency);
    }
  }, [products]);

  // Handle product selection change
  const handleProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = products.find(p => p.id === prodId);
    if (prod) {
      setAmount(Math.round((prod.minAmount + prod.maxAmount) / 2));
      setTenure(prod.tenureMonths);
      setInterestRate(prod.interestRate);
      setInterestType(prod.interestType);
      setFrequency(prod.repaymentFrequency);
    }
  };

  // Recalculate schedule whenever sliders modify parameters
  useEffect(() => {
    const calculated = generateRepaymentSchedule(
      'calc-temp',
      amount,
      interestRate,
      tenure,
      interestType,
      frequency
    );
    setSchedule(calculated);
  }, [amount, tenure, interestRate, interestType, frequency]);

  const totalInterest = schedule.reduce((sum, item) => sum + item.interestDue, 0);
  const totalPayable = amount + totalInterest;
  const periodInstallment = schedule[0]?.totalDue || 0;

  // Export to simple CSV
  const handleExportCSV = () => {
    const headers = ['Installment No', 'Due Date', 'Principal Due (USD)', 'Interest Due (USD)', 'Total Instalment (USD)'];
    const rows = schedule.map(item => [
      item.installmentNo,
      item.dueDate,
      item.principalDue.toFixed(2),
      item.interestDue.toFixed(2),
      item.totalDue.toFixed(2)
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `amortization_schedule_${amount}_USD.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Parameters Panel */}
      <div className="p-6 sm:p-8 lg:col-span-5 bg-slate-50 border-r border-gray-100 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-6">
            <span className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
              <Percent className="h-4 w-4" />
            </span>
            <h2 className="text-sm font-bold text-gray-900 tracking-tight">Interactive Amortization Engine</h2>
          </div>

          {/* Product Pre-config selector */}
          {products.length > 0 && (
            <div className="mb-5">
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Loan Product Blueprint</label>
              <select
                value={selectedProductId}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.interestRate}% APR)</option>
                ))}
              </select>
            </div>
          )}

          {/* Sliders */}
          <div className="space-y-5">
            {/* Amount */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Loan Principal</label>
                <span className="text-sm font-bold text-gray-900 font-mono">${amount.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={products.find(p => p.id === selectedProductId)?.minAmount || 500}
                max={products.find(p => p.id === selectedProductId)?.maxAmount || 25000}
                step={500}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                <span>${(products.find(p => p.id === selectedProductId)?.minAmount || 500).toLocaleString()}</span>
                <span>${(products.find(p => p.id === selectedProductId)?.maxAmount || 25000).toLocaleString()}</span>
              </div>
            </div>

            {/* Tenure */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Repayment Period</label>
                <span className="text-sm font-bold text-gray-900 font-mono">{tenure} Months</span>
              </div>
              <input
                type="range"
                min={3}
                max={60}
                step={3}
                value={tenure}
                onChange={(e) => setTenure(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                <span>3 Months</span>
                <span>60 Months</span>
              </div>
            </div>

            {/* Interest Rate */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Annual Interest Rate (APR)</label>
                <span className="text-sm font-bold text-gray-900 font-mono">{interestRate}%</span>
              </div>
              <input
                type="range"
                min={3}
                max={25}
                step={0.5}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                <span>3.0%</span>
                <span>25.0%</span>
              </div>
            </div>

            {/* Amortization Method & Frequency Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Formula Mode</label>
                <div className="flex rounded-lg overflow-hidden border border-gray-200">
                  <button
                    onClick={() => setInterestType('flat')}
                    className={`flex-1 text-center py-1.5 text-[10px] font-bold transition-all ${interestType === 'flat' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-500 hover:text-gray-800'}`}
                  >
                    Flat Rate
                  </button>
                  <button
                    onClick={() => setInterestType('reducing')}
                    className={`flex-1 text-center py-1.5 text-[10px] font-bold transition-all ${interestType === 'reducing' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-500 hover:text-gray-800'}`}
                  >
                    Reducing Balance
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Installment Cycle</label>
                <select
                  value={frequency}
                  onChange={(e: any) => setFrequency(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-[10px] text-gray-600 font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="daily">Daily Cycle</option>
                  <option value="weekly">Weekly Cycle</option>
                  <option value="monthly">Monthly Cycle</option>
                  <option value="quarterly">Quarterly Cycle</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Action summary footer */}
        {onApplyQuick && selectedProductId && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={() => onApplyQuick(amount, selectedProductId)}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 text-xs tracking-wide transition-all shadow-md shadow-indigo-100"
            >
              <span>Instant Apply for Draft</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Outputs & Results Ledger Panel */}
      <div className="p-6 sm:p-8 lg:col-span-7 flex flex-col justify-between">
        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono mb-4">Calculated Financial Summary</h3>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-indigo-50/40 border border-indigo-50 rounded-xl p-3">
              <span className="text-[9px] font-bold text-indigo-400 uppercase block">Periodic Payment</span>
              <span className="text-base font-extrabold text-indigo-950 font-mono block mt-1">${Math.round(periodInstallment).toLocaleString()}</span>
              <span className="text-[9px] text-gray-400 capitalize block mt-0.5">{frequency} installments</span>
            </div>
            <div className="bg-slate-50 border border-gray-100 rounded-xl p-3">
              <span className="text-[9px] font-bold text-gray-400 uppercase block">Total Interest Cost</span>
              <span className="text-base font-extrabold text-gray-800 font-mono block mt-1">${Math.round(totalInterest).toLocaleString()}</span>
              <span className="text-[9px] text-indigo-500 font-medium block mt-0.5">{Math.round((totalInterest / amount) * 100)}% premium</span>
            </div>
            <div className="bg-slate-50 border border-gray-100 rounded-xl p-3">
              <span className="text-[9px] font-bold text-gray-400 uppercase block">Total Redemption</span>
              <span className="text-base font-extrabold text-gray-800 font-mono block mt-1">${Math.round(totalPayable).toLocaleString()}</span>
              <span className="text-[9px] text-gray-400 block mt-0.5">{schedule.length} payments</span>
            </div>
          </div>

          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5 text-gray-400" />
              <span>Full Amortization Schedule</span>
            </h4>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              <Download className="h-3 w-3" />
              <span>Download Excel/CSV</span>
            </button>
          </div>

          {/* Schedule list table */}
          <div className="border border-gray-100 rounded-xl overflow-hidden">
            <div className="max-h-60 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-gray-50/80 text-gray-400 font-mono text-[9px] uppercase tracking-wider sticky top-0 border-b border-gray-100">
                  <tr>
                    <th className="py-2.5 px-3">No</th>
                    <th className="py-2.5 px-3">Due Date</th>
                    <th className="py-2.5 px-3 text-right">Principal Part</th>
                    <th className="py-2.5 px-3 text-right">Interest Part</th>
                    <th className="py-2.5 px-3 text-right">Total Installment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-gray-600 font-medium font-mono text-[10px]">
                  {schedule.slice(0, 10).map((item) => (
                    <tr key={item.id} className="hover:bg-indigo-50/20 transition-colors">
                      <td className="py-2 px-3 font-semibold text-gray-800">#{item.installmentNo}</td>
                      <td className="py-2 px-3">{item.dueDate}</td>
                      <td className="py-2 px-3 text-right text-gray-500">${item.principalDue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="py-2 px-3 text-right text-gray-500">${item.interestDue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="py-2 px-3 text-right font-bold text-indigo-950">${item.totalDue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                  {schedule.length > 10 && (
                    <tr className="bg-gray-50/50">
                      <td colSpan={5} className="py-2 px-3 text-center text-gray-400 text-[10px] italic font-sans">
                        Truncated {schedule.length - 10} additional installments. Download complete ledger to view all entries.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="mt-4 text-[10px] text-gray-400 text-center leading-relaxed">
          *Calculations are based on selected formula modes. Reducing balance calculations utilize standard periodic compounding.
        </div>
      </div>
    </div>
  );
}
