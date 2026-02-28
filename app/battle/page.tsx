'use client'

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';

const AlbumBattleInline = dynamic(() => import('../components/AlbumBattleInline'), { ssr: false });

export default function BattlePage() {
  const router = useRouter();

  return (
    <div style={{ minHeight: '100vh' }}>
      <AlbumBattleInline openLeaderboard={() => router.push('/leaderboard')} />
    </div>
  );
}
