import { BottomNav } from './components/layout/BottomNav';
import { PhoneShell } from './components/layout/PhoneShell';
import { TopHeader } from './components/layout/TopHeader';
import { GuidedPracticeDialog } from './components/ui/GuidedPracticeDialog';
import { ProfileConstitutionDialog } from './components/ui/ProfileConstitutionDialog';
import { HealthProvider, useHealth } from './context/HealthContext';
import { EntryPage } from './pages/EntryPage';
import { ExercisePage } from './pages/ExercisePage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { ReportPage } from './pages/ReportPage';

function AppContent() {
  const { activeTab, isEntryOpen, closeEntryPage } = useHealth();

  const headerConfig = isEntryOpen
    ? { title: '记录与同步', subtitle: '低负担录入', showBack: true }
    : activeTab === 'home'
      ? { title: '安衡', subtitle: '时辰简养', showBack: false }
      : activeTab === 'exercise'
        ? { title: '时辰调养', subtitle: '导引·吐纳·微保健', showBack: false }
        : activeTab === 'report'
          ? { title: '调养一纸笺', subtitle: '为您定制', showBack: false }
          : { title: '长期趋势', subtitle: '细水长流', showBack: false };

  return (
    <PhoneShell>
      <TopHeader
        title={headerConfig.title}
        subtitle={headerConfig.subtitle}
        showBack={headerConfig.showBack}
        onBack={closeEntryPage}
      />

      <main className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        {isEntryOpen ? (
          <EntryPage />
        ) : activeTab === 'home' ? (
          <HomePage />
        ) : activeTab === 'exercise' ? (
          <ExercisePage />
        ) : activeTab === 'report' ? (
          <ReportPage />
        ) : (
          <HistoryPage />
        )}
      </main>

      {!isEntryOpen && <BottomNav />}

      {/* 全局复用的原生无障碍弹窗：呼吸节拍跟练 & 私人中医体质微调 */}
      <GuidedPracticeDialog />
      <ProfileConstitutionDialog />
    </PhoneShell>
  );
}

export default function App() {
  return (
    <HealthProvider>
      <AppContent />
    </HealthProvider>
  );
}
