import { useEffect, useState } from 'react';
import { QuickAdd } from './components/QuickAdd';
import { TabBar, type TabId } from './components/TabBar';
import { PlanScreen } from './screens/PlanScreen';
import { SettingsSheet } from './screens/SettingsSheet';
import { TodayScreen } from './screens/TodayScreen';
import { WeekScreen } from './screens/WeekScreen';
import { taskStore } from './store/taskStore';

export default function App() {
  const [tab, setTab] = useState<TabId>('today');
  const [quickAdd, setQuickAdd] = useState(false);
  const [settings, setSettings] = useState(false);

  // Sync on launch, when the app returns to the foreground, and when the network comes back.
  useEffect(() => {
    taskStore.sync();
    const onVisible = () => document.visibilityState === 'visible' && taskStore.sync();
    const onOnline = () => taskStore.sync();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onOnline);
    window.addEventListener('online', onOnline);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onOnline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  const go = (t: TabId) => {
    setTab(t);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="app">
      <main>
        {tab === 'today' && <TodayScreen onPlan={() => go('plan')} />}
        {tab === 'week' && <WeekScreen />}
        {tab === 'plan' && <PlanScreen onSettings={() => setSettings(true)} />}
      </main>
      <TabBar tab={tab} onTab={go} onQuickAdd={() => setQuickAdd(true)} />
      {quickAdd && <QuickAdd onClose={() => setQuickAdd(false)} />}
      {settings && <SettingsSheet onClose={() => setSettings(false)} />}
    </div>
  );
}
