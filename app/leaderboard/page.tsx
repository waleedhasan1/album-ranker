'use client'

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';

const AlbumLeaderboardInline = dynamic(() => import('../components/AlbumLeaderboardInline'), { ssr: false });

export default function LeaderboardPage() {
  const router = useRouter();

  return (
    <div style={{ minHeight: '100vh' }}>
      <AlbumLeaderboardInline openBattle={() => router.push('/battle')} />
    </div>
  );
}
