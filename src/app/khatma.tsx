import { KhatmaSheet } from '@/screens/khatma-sheet';
import { useAppStore } from '@/store/app-store';

export default function KhatmaScreen() {
  // Remount when the riwayah changes: every text lookup reads the active one.
  const riwayah = useAppStore((s) => s.riwayah);
  return <KhatmaSheet key={riwayah} />;
}
