import React, { useState } from 'react';
import { ShieldCheck, UserCheck, RefreshCw, Bell, Radio, Clock, Menu } from 'lucide-react';
import { UserRole } from '../types';

interface NavbarProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  systemTime: string;
}

export default function Navbar({ currentRole, onChangeRole, systemTime }: NavbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleSelect, setShowRoleSelect] = useState(false);

  const rolesList: { value: UserRole; label: string; desc: string; color: string }[] = [
    { value: 'admin', label: 'Super Admin', desc: 'Manage products, branches, configuration, audit logs', color: 'bg-rose-500 text-white' },
    { value: 'manager', label: 'Branch Manager', desc: 'Approve/reject loans, view reports, assessment dashboard', color: 'bg-violet-500 text-white' },
    { value: 'officer', label: 'Loan Officer', desc: 'Onboard clients, submit application drafts, verify KYC docs', color: 'bg-sky-500 text-white' },
    { value: 'accountant', label: 'Accountant', desc: 'Process repayments, view journals, Cashbook, Trial balance', color: 'bg-emerald-500 text-white' },
    { value: 'customer', label: 'Customer Portal', desc: 'Apply for loans, pay installments, view schedule, chat with AI', color: 'bg-amber-500 text-white' }
  ];

  const notifications = [
    { id: 1, title: 'New application submitted', desc: 'John Doe applied for $5,000 Personal Flexi-Loan.', time: '2 mins ago', unread: true },
    { id: 2, title: 'Repayment received', desc: '$450 paid towards Loan L-1.', time: '1 hour ago', unread: false },
    { id: 3, title: 'Overdue Alert', desc: 'Sarah Jenkins (L-2) is 2 days past amortization date.', time: '4 hours ago', unread: true }
  ];

  const selectedRoleInfo = rolesList.find(r => r.value === currentRole);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo / Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 shadow-sm shadow-indigo-200">
            <ShieldCheck className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-sm font-semibold tracking-tight text-gray-900 block leading-tight">Apex Ledger</span>
            <span className="text-[10px] font-medium text-gray-400 block tracking-wider uppercase font-mono">Loan Engine</span>
          </div>
        </div>

        {/* System Indicators */}
        <div className="hidden md:flex items-center gap-6 text-xs text-gray-500 font-medium">
          <div className="flex items-center gap-1.5 bg-emerald-50/50 text-emerald-700 px-2.5 py-1 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-mono text-[10px] tracking-wider uppercase">Live Connection</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-gray-400">
            <Clock className="h-3.5 w-3.5" />
            <span>UTC: {systemTime.substring(11, 16)}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          {/* Active Role Quick Swap */}
          <div className="relative">
            <button
              onClick={() => setShowRoleSelect(!showRoleSelect)}
              className="flex items-center gap-2 rounded-xl bg-gray-50 hover:bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors border border-gray-100"
              id="role-switch-btn"
            >
              <UserCheck className="h-3.5 w-3.5 text-indigo-500" />
              <span>Role: <strong className="text-indigo-600 font-bold">{selectedRoleInfo?.label}</strong></span>
              <Menu className="h-3 w-3 text-gray-400 ml-1" />
            </button>

            {showRoleSelect && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl ring-1 ring-black/5 animate-fade-in z-50">
                <div className="px-3 py-2 border-b border-gray-50">
                  <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase font-mono">Select Testing Persona</p>
                </div>
                <div className="mt-1 space-y-0.5">
                  {rolesList.map((r) => (
                    <button
                      key={r.value}
                      onClick={() => {
                        onChangeRole(r.value);
                        setShowRoleSelect(false);
                      }}
                      className={`flex w-full flex-col text-left px-3 py-2 rounded-xl transition-colors ${
                        currentRole === r.value 
                          ? 'bg-indigo-50/70 text-indigo-950 border-l-4 border-indigo-600' 
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">{r.label}</span>
                        {currentRole === r.value && (
                          <span className="text-[9px] bg-indigo-600 text-white font-mono px-1.5 py-0.5 rounded">Active</span>
                        )}
                      </div>
                      <span className="text-[10px] text-gray-400 mt-0.5 leading-snug">{r.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notifications Trigger */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl border border-gray-100 transition-colors"
              id="notifications-btn"
            >
              <span className="absolute top-1 right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
              <Bell className="h-4.5 w-4.5" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-gray-100 bg-white p-3 shadow-xl ring-1 ring-black/5 z-50">
                <div className="flex items-center justify-between border-b border-gray-50 pb-2 mb-2">
                  <h3 className="text-xs font-bold text-gray-900">In-App Live Alerts</h3>
                  <span className="text-[10px] font-mono font-medium text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full">3 Events</span>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className={`p-2 rounded-xl text-left border transition-colors ${n.unread ? 'bg-indigo-50/30 border-indigo-100' : 'bg-gray-50/40 border-gray-100'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-gray-800 leading-tight">{n.title}</p>
                        {n.unread && <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 shrink-0 mt-1"></span>}
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1 leading-normal">{n.desc}</p>
                      <span className="text-[9px] text-gray-400 block mt-1.5 font-mono">{n.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
