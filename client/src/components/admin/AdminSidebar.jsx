import {
  ArrowLeft,
  BookOpen,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BeeLogo } from '../common/BeeLogo.jsx';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'leads', label: 'Leads', icon: Users },
  { id: 'conversations', label: 'Conversations', icon: MessageSquare },
  { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminSidebar({ activeTab, onSelect, userEmail, escalatedCount = 0, onSignOut }) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-bee-borderSubtle bg-bee-surface lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between border-b border-bee-borderSubtle px-5 py-4">
        <div className="flex items-center gap-3">
          <BeeLogo className="h-8 w-8" />
          <div>
            <p className="font-display text-lg font-semibold leading-tight text-bee-text">
              BEE Admin
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-bee-gold/80">
              Assistant Console
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 lg:hidden">
          <Link
            to="/"
            aria-label="View website"
            className="rounded-lg p-2 text-bee-muted hover:bg-white/5 hover:text-bee-text"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            className="rounded-lg p-2 text-bee-muted hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors focus-gold ${
                active
                  ? 'border border-bee-gold/30 bg-bee-gold/12 text-bee-gold'
                  : 'border border-transparent text-bee-muted hover:bg-white/5 hover:text-bee-text'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.id === 'conversations' && escalatedCount > 0 && (
                <span className="rounded-full bg-bee-gold px-1.5 py-0.5 text-[10px] font-bold text-bee-bg">
                  {escalatedCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="hidden border-t border-bee-borderSubtle p-4 lg:block">
        {userEmail && (
          <p className="mb-3 truncate text-[11px] text-bee-muted" title={userEmail}>
            {userEmail}
          </p>
        )}
        <div className="flex flex-col gap-1.5">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-bee-muted transition-colors hover:bg-white/5 hover:text-bee-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            View website
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-bee-muted transition-colors hover:bg-red-500/10 hover:text-red-300 focus-gold"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}
