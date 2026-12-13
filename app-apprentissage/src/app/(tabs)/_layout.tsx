/** Les 4 onglets. Si l'onboarding n'est pas fait, on y envoie l'utilisateur. */
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/TabBar';
import { dayKey } from '@/lib/dates';
import { countDue } from '@/lib/srs';
import { useStore } from '@/store';

export default function TabsLayout() {
  const onboarded = useStore((s) => s.onboarded);
  const srs = useStore((s) => s.progress.srs);
  if (!onboarded) return <Redirect href="/onboarding" />;
  const due = countDue(Object.values(srs), dayKey());
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} badges={{ review: due }} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="review" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
