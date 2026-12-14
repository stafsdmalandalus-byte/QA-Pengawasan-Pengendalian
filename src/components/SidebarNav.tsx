import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  FolderArchive,
  GraduationCap,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  PieChart,
  Settings,
  X,
} from 'lucide-react';
import { FORM_BY_CODE, FORMS_CATALOG } from '../config/formsCatalog';
import { FormCategory, NavView, UserRole, UserVisibleView } from '../types/sipm';
import { BrandLogo } from './BrandLogo';

interface SidebarNavProps {
  activeView: NavView;
  userRole: UserRole;
  allowedViews: UserVisibleView[];
  homeView: NavView;
  logoUrl: string;
  archiveCount: number;
  mobileOpen: boolean;
  collapsed: boolean;
  onCloseMobile: () => void;
  onToggleCollapse: () => void;
  onNavigate: (view: NavView) => void;
}

const SIDEBAR_GROUPS: {
  category: FormCategory;
  shortLabel: string;
  subtitle?: string;
  icon: typeof BookOpen;
}[] = [
  {
    category: 'Akademik & Potensi Santri',
    shortLabel: 'Akademik & Santri',
    icon: BookOpen,
  },
  {
    category: 'Supervisi & Pemantauan',
    shortLabel: 'Supervisi & Mutu',
    icon: ClipboardCheck,
  },
  {
    category: 'Penilaian Akhir Tahun',
    shortLabel: 'Penilaian Akhir Tahun',
    subtitle: 'Rev A/1 · Juli 2025',
    icon: GraduationCap,
  },
  {
    category: 'Persepsi Pelanggan & Kuadran IPA',
    shortLabel: 'Persepsi & Kuadran IPA',
    icon: BarChart3,
  },
];

export function SidebarNav({
  activeView,
  userRole,
  allowedViews,
  homeView,
  logoUrl,
  archiveCount,
  mobileOpen,
  collapsed,
  onCloseMobile,
  onToggleCollapse,
  onNavigate,
}: SidebarNavProps) {
  const allowedSet = new Set<UserVisibleView>(allowedViews);
  const isViewVisible = (view: UserVisibleView) =>
    userRole === 'admin' || allowedSet.has(view);
  const showDashboard = isViewVisible('dashboard');
  const showLayananSurvey = isViewVisible('layanan-survey');
  const showArchive = isViewVisible('archive');
  const visibleGroups = SIDEBAR_GROUPS.map((group) => ({
    ...group,
    items: FORMS_CATALOG.filter(
      (f) => f.category === group.category && isViewVisible(f.code)
    ),
  })).filter((group) => group.items.length > 0);
  const [openGroups, setOpenGroups] = useState<Record<FormCategory, boolean>>(() => {
    const activeForm =
      activeView !== 'dashboard' &&
      activeView !== 'layanan-survey' &&
      activeView !== 'archive' &&
      activeView !== 'settings'
        ? FORM_BY_CODE[activeView]
        : null;
    return {
      'Akademik & Potensi Santri': activeForm?.category === 'Akademik & Potensi Santri' || !activeForm,
      'Supervisi & Pemantauan': activeForm?.category === 'Supervisi & Pemantauan',
      'Penilaian Akhir Tahun': activeForm?.category === 'Penilaian Akhir Tahun',
      'Persepsi Pelanggan & Kuadran IPA':
        activeForm?.category === 'Persepsi Pelanggan & Kuadran IPA' || !activeForm,
    };
  });

  // Automatically expand the category of whichever form becomes active
  useEffect(() => {
    if (
      activeView !== 'dashboard' &&
      activeView !== 'layanan-survey' &&
      activeView !== 'archive' &&
      activeView !== 'settings'
    ) {
      const activeForm = FORM_BY_CODE[activeView];
      if (activeForm) {
        setOpenGroups((prev) =>
          prev[activeForm.category] ? prev : { ...prev, [activeForm.category]: true }
        );
      }
    }
  }, [activeView]);

  const toggleGroup = (category: FormCategory) => {
    setOpenGroups((prev) => ({ ...prev, [category]: !prev[category] }));
  };

  const handleCollapsedCategoryClick = (category: FormCategory) => {
    setOpenGroups((prev) => ({ ...prev, [category]: true }));
    if (collapsed) {
      onToggleCollapse();
    }
  };

  const isCollapsedDesktop = collapsed && !mobileOpen;

  return (
    <aside
      className={`no-print fixed lg:sticky top-0 left-0 z-50 h-screen shrink-0 bg-white border-r border-[#E2E8F0] flex flex-col transition-all duration-200 ease-out ${
        mobileOpen ? 'translate-x-0 w-[272px]' : '-translate-x-full lg:translate-x-0'
      } ${isCollapsedDesktop ? 'lg:w-[74px]' : 'lg:w-[272px]'}`}
    >
      {/* Institutional Brand Header + Collapse Control */}
      <div
        className={`h-14 border-b border-slate-100 flex items-center shrink-0 ${
          isCollapsedDesktop ? 'justify-center px-2' : 'justify-between px-4 gap-2'
        }`}
      >
        <button
          type="button"
          onClick={() => onNavigate(homeView)}
          title={userRole === 'admin' ? 'Dashboard Utama SIPM-QA' : 'Beranda SIPM-QA'}
          className={`flex items-center text-left min-w-0 cursor-pointer ${
            isCollapsedDesktop ? 'justify-center' : 'gap-2.5 flex-1'
          }`}
        >
          <BrandLogo src={logoUrl} className="h-8 w-8 object-contain shrink-0" />
          {!isCollapsedDesktop && (
            <div className="min-w-0">
              <div className="text-[13px] font-bold tracking-tight text-slate-900 truncate">
                SIPM-QA Al-Andalus
              </div>
              <div className="text-[10px] font-medium text-slate-500 truncate">
                Mutu Pesantren · Rev-01
              </div>
            </div>
          )}
        </button>

        {!isCollapsedDesktop && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
            title="Ciutkan sidebar"
            aria-label="Ciutkan sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800 rounded-md cursor-pointer"
          aria-label="Tutup navigasi"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <nav
        className={`flex-1 overflow-y-auto sidebar-scroll py-3 ${
          isCollapsedDesktop ? 'px-2 space-y-2' : 'px-3 space-y-3'
        }`}
      >
        {/* Expand button when collapsed */}
        {isCollapsedDesktop && (
          <div className="flex justify-center pb-1 border-b border-slate-100">
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Perluas sidebar"
              aria-label="Perluas sidebar"
              className="w-10 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-[#065F46] hover:bg-emerald-50/70 transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 1. Dashboard Utama & Rekapan Survei Non-Formulir */}
        {(showDashboard || showLayananSurvey) && (
          <div className="space-y-1">
            {showDashboard && (
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                title="Dashboard Utama"
                className={`w-full flex items-center rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isCollapsedDesktop ? 'justify-center h-10 px-0' : 'gap-2.5 px-3 py-2'
                } ${
                  activeView === 'dashboard'
                    ? 'bg-[#065F46] text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100/80'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                {!isCollapsedDesktop && <span>Dashboard Utama</span>}
              </button>
            )}

            {showLayananSurvey && (
              <button
                type="button"
                onClick={() => onNavigate('layanan-survey')}
                title="Rekapan Kepuasan Layanan (Jawaban Formulir 2)"
                className={`w-full flex items-center rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isCollapsedDesktop ? 'justify-center h-10 px-0' : 'gap-2.5 px-3 py-2'
                } ${
                  activeView === 'layanan-survey'
                    ? 'bg-[#065F46] text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100/80'
                }`}
              >
                <PieChart className="w-4 h-4 shrink-0" />
                {!isCollapsedDesktop && (
                  <span className="truncate">Rekapan Kepuasan Layanan</span>
                )}
              </button>
            )}
          </div>
        )}

        {/* Section Label */}
        {!isCollapsedDesktop && visibleGroups.length > 0 && (
          <div className="px-3 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Formulir Standar PDM
          </div>
        )}

        {/* 2–5. Collapsible Category Accordions (or Icon Rail when collapsed) */}
        <div className={isCollapsedDesktop ? 'space-y-1.5' : 'space-y-1.5'}>
          {visibleGroups.map((group) => {
            const Icon = group.icon;
            const items = group.items;
            const hasActiveChild = items.some((it) => it.code === activeView);
            const isOpen = openGroups[group.category];

            if (isCollapsedDesktop) {
              return (
                <div key={group.category} className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => handleCollapsedCategoryClick(group.category)}
                    title={`${group.category} (${items.length} form)`}
                    className={`w-10 h-10 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer relative ${
                      hasActiveChild
                        ? 'bg-emerald-50 text-[#065F46] ring-1 ring-emerald-200'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {hasActiveChild && (
                      <span className="absolute right-1 top-1 w-1.5 h-1.5 rounded-full bg-[#065F46]" />
                    )}
                  </button>
                </div>
              );
            }

            return (
              <div key={group.category} className="rounded-lg">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.category)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                    hasActiveChild
                      ? 'bg-emerald-50/60 text-[#065F46]'
                      : 'text-slate-700 hover:bg-slate-100/70'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        hasActiveChild ? 'text-[#065F46]' : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{group.shortLabel}</div>
                      {group.subtitle && (
                        <div className="text-[10px] font-medium text-[#1E3A8A] leading-tight">
                          {group.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-mono tabular-nums text-slate-400">
                      {items.length}
                    </span>
                    {isOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <ul className="mt-1 ml-3 pl-2.5 border-l border-slate-200/90 space-y-0.5">
                    {items.map((form) => {
                      const active = activeView === form.code;
                      const shortCode = form.code.replace('AIS-FRM-QLA.', '');
                      return (
                        <li key={form.code}>
                          <button
                            type="button"
                            onClick={() => onNavigate(form.code)}
                            className={`w-full text-left flex items-start gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#065F46] text-white font-semibold'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                            }`}
                          >
                            <span
                              className={`font-mono text-[10px] shrink-0 mt-0.5 tabular-nums ${
                                active ? 'text-emerald-200' : 'text-slate-400'
                              }`}
                            >
                              {shortCode}
                            </span>
                            <span className="leading-snug line-clamp-2">{form.shortTitle}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      {/* Bottom Utility Links (Arsip & Pengaturan) */}
      <div
        className={`border-t border-slate-100 shrink-0 ${
          isCollapsedDesktop ? 'p-2 space-y-1.5' : 'p-3 space-y-1'
        }`}
      >
        {showArchive && (
          <button
            type="button"
            onClick={() => onNavigate('archive')}
            title="Arsip & Riwayat Dokumen"
            className={`w-full flex items-center rounded-lg text-xs font-semibold transition-colors cursor-pointer relative ${
              isCollapsedDesktop ? 'justify-center h-10 px-0' : 'justify-between px-3 py-2'
            } ${
              activeView === 'archive'
                ? 'bg-[#1E3A8A] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <FolderArchive className="w-4 h-4 shrink-0" />
              {!isCollapsedDesktop && <span>Arsip &amp; Riwayat</span>}
            </span>
            {!isCollapsedDesktop && archiveCount > 0 && (
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  activeView === 'archive' ? 'text-blue-200' : 'text-slate-400'
                }`}
              >
                {archiveCount}
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          title={userRole === 'admin' ? 'Pengaturan Admin & GAS' : 'Status Koneksi & Role'}
          className={`w-full flex items-center rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            isCollapsedDesktop ? 'justify-center h-10 px-0' : 'gap-2.5 px-3 py-2'
          } ${
            activeView === 'settings'
              ? 'bg-[#1E3A8A] text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0" />
          {!isCollapsedDesktop && (
            <span>{userRole === 'admin' ? 'Pengaturan Admin' : 'Status & Role'}</span>
          )}
        </button>

        {!isCollapsedDesktop && (
          <div className="px-3 pt-2 text-[10px] text-slate-400 truncate">
            Pesantren Islam Internasional Al-Andalus
          </div>
        )}
      </div>
    </aside>
  );
}
