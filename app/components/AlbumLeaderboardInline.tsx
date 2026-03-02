'use client'

import { useState, useEffect } from 'react';

interface Album {
  id: number;
  title: string;
  artist: string;
  cover_url: string;
  year: string;
  elo_rating: number;
}

interface AlbumLeaderboardInlineProps {
  openBattle?: () => void;
}

export default function AlbumLeaderboardInline({ openBattle }: AlbumLeaderboardInlineProps) {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'elo' | 'title' | 'artist' | 'year'>('elo');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const fetchAllAlbums = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/rankings');
      if (!response.ok) throw new Error(`Failed to fetch rankings: ${response.status}`);
      const data = await response.json();
      setAlbums(data.albums || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const sortedAlbums = [...albums].sort((a, b) => {
    let aValue: string | number;
    let bValue: string | number;

    switch (sortBy) {
      case 'elo': aValue = a.elo_rating; bValue = b.elo_rating; break;
      case 'title': aValue = a.title.toLowerCase(); bValue = b.title.toLowerCase(); break;
      case 'artist': aValue = a.artist.toLowerCase(); bValue = b.artist.toLowerCase(); break;
      case 'year': aValue = parseInt(a.year) || 0; bValue = parseInt(b.year) || 0; break;
      default: aValue = a.elo_rating; bValue = b.elo_rating;
    }

    return sortOrder === 'asc'
      ? (aValue < bValue ? -1 : aValue > bValue ? 1 : 0)
      : (aValue > bValue ? -1 : aValue < bValue ? 1 : 0);
  });

  const handleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  useEffect(() => { fetchAllAlbums(); }, []);

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0a0a0a',
      }}>
        <div style={{
          width: 24,
          height: 24,
          border: '2px solid rgba(255,255,255,0.1)',
          borderTop: '2px solid rgba(255,255,255,0.6)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0a0a0a',
        padding: 24,
      }}>
        <div style={{ textAlign: 'center', maxWidth: 320 }}>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, marginBottom: 16 }}>{error}</p>
          <button
            onClick={fetchAllAlbums}
            style={{
              background: 'rgba(255,255,255,0.1)',
              color: '#fff',
              padding: '8px 20px',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: 8,
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0a0a',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        position: 'sticky',
        top: 0,
        background: 'rgba(10,10,10,0.92)',
        backdropFilter: 'blur(12px)',
        zIndex: 10,
      }}>
        <div>
          <h1 style={{
            fontSize: 18,
            fontWeight: 700,
            color: '#fff',
            letterSpacing: '-0.02em',
          }}>Leaderboard</h1>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>
            {albums.length} albums
          </p>
        </div>
        {openBattle && (
          <button
            onClick={openBattle}
            style={{
              background: 'rgba(255,255,255,0.06)',
              color: 'rgba(255,255,255,0.7)',
              padding: '6px 14px',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 6,
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 500,
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
              e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
            }}
          >
            Battle
          </button>
        )}
      </div>

      {/* Sort */}
      <div style={{
        padding: '10px 20px',
        display: 'flex',
        gap: 6,
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        {(['elo', 'title', 'artist', 'year'] as const).map(col => (
          <button
            key={col}
            onClick={() => handleSort(col)}
            style={{
              background: sortBy === col ? 'rgba(255,255,255,0.12)' : 'transparent',
              color: sortBy === col ? '#fff' : 'rgba(255,255,255,0.4)',
              padding: '4px 12px',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: sortBy === col ? 600 : 400,
              transition: 'all 0.15s ease',
            }}
          >
            {col === 'elo' ? 'ELO' : col.charAt(0).toUpperCase() + col.slice(1)}
            {sortBy === col && (sortOrder === 'asc' ? ' \u2191' : ' \u2193')}
          </button>
        ))}
      </div>

      {/* List */}
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        {sortedAlbums.map((album, index) => (
          <div
            key={album.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 20px',
              borderBottom: '1px solid rgba(255,255,255,0.04)',
              animation: 'fadeIn 0.3s ease both',
              animationDelay: `${Math.min(index * 20, 400)}ms`,
            }}
          >
            {/* Rank */}
            <div style={{
              width: 28,
              fontSize: 13,
              fontWeight: 600,
              color: index === 0 ? '#fbbf24' : index === 1 ? '#9ca3af' : index === 2 ? '#d97706' : 'rgba(255,255,255,0.25)',
              textAlign: 'center',
              flexShrink: 0,
            }}>
              {index + 1}
            </div>

            {/* Cover */}
            {album.cover_url ? (
              <img
                src={album.cover_url}
                alt={album.title}
                style={{
                  width: 44,
                  height: 44,
                  objectFit: 'cover',
                  borderRadius: 6,
                  flexShrink: 0,
                  background: '#1a1a1a',
                }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            ) : (
              <div style={{
                width: 44,
                height: 44,
                borderRadius: 6,
                background: '#1a1a1a',
                flexShrink: 0,
              }} />
            )}

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 14,
                fontWeight: 500,
                color: '#fff',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {album.title}
              </div>
              <div style={{
                fontSize: 13,
                color: 'rgba(255,255,255,0.4)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {album.artist} &middot; {album.year}
              </div>
            </div>

            {/* ELO */}
            <span style={{
              flexShrink: 0,
              fontSize: 13,
              fontWeight: 600,
              color: 'rgba(255,255,255,0.6)',
              fontVariantNumeric: 'tabular-nums',
            }}>
              {album.elo_rating}
            </span>
          </div>
        ))}
      </div>

      {albums.length === 0 && (
        <div style={{ padding: 48, textAlign: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14 }}>No albums yet. Start battling!</p>
        </div>
      )}
    </div>
  );
}
