'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Users, Package, Receipt,
  LogOut, TrendingUp, ChevronRight, FileText, Wallet,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/fatura', label: 'Faturalar', icon: FileText },
  { href: '/cari', label: 'Cari', icon: Users },
  { href: '/stok', label: 'Stok', icon: Package },
  { href: '/kasa', label: 'Kasa', icon: Wallet },
  { href: '/gider', label: 'Gider', icon: Receipt },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  return (
    <aside className="fixed left-0 top-0 h-full w-60 z-40 flex flex-col bg-[var(--surface)] border-r border-[var(--border)]">
      <div className="p-6 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent)] flex items-center justify-center">
            <TrendingUp size={16} className="text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm text-[var(--text)]">Muhasebecin</p>
            <p className="text-xs text-[var(--text-muted)]">v2.0</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href}>
              <motion.div
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                  transition-all duration-150 cursor-pointer
                  ${active
                    ? 'bg-[var(--accent)] text-white shadow-lg shadow-indigo-500/20'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]'
                  }
                `}
              >
                <Icon size={17} />
                <span>{label}</span>
                {active && (
                  <motion.div layoutId="activeIndicator" className="ml-auto" initial={false}>
                    <ChevronRight size={14} />
                  </motion.div>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[var(--border)]">
        <div className="mb-3 px-3 py-2 rounded-lg bg-[var(--surface-2)]">
          <p className="text-xs text-[var(--text-muted)] truncate">{user?.email}</p>
        </div>
        <motion.button
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.97 }}
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-[var(--text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-all duration-150"
        >
          <LogOut size={16} />
          <span>Çıkış Yap</span>
        </motion.button>
      </div>
    </aside>
  );
}
