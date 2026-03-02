'use client'

import { useState, useEffect, useCallback, useRef } from 'react';

interface Album {
  id: number;
  title: string;
  artist: string;
  cover_url: string;
  year: string;
  elo_rating: number;
}

interface AlbumBattleInlineProps {
  openLeaderboard?: () => void;
}

function AlbumCard({ album, onClick, disabled, visible }: {
  album: Album;
  onClick: () => void;
  disabled: boolean;
  visible: boolean;
}) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const prevSrc = useRef(album.cover_url);

  // Reset loaded state when album changes
  useEffect(() => {
    if (prevSrc.current !== album.cover_url) {
      setImgLoaded(false);
      prevSrc.current = album.cover_url;
    }
  }, [album.cover_url]);

  const show = visible && imgLoaded;

  return (
    <button
      onClick={onClick}
      disabled={disabled || !visible}
      style={{
        background: 'none',
        border: 'none',
        padding: 0,
        cursor: disabled ? 'default' : 'pointer',
        width: '100%',
        textAlign: 'left',
        opacity: show ? 1 : 0,
        transform: show ? 'scale(1)' : 'scale(0.97)',
        transition: 'opacity 0.35s ease, transform 0.35s ease',
      }}
    >
      <div style={{
        borderRadius: 12,
        overflow: 'hidden',
        background: '#1a1a1a',
        boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}
        onMouseEnter={(e) => {
          if (!disabled) {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.5)';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.4)';
        }}
      >
        <div style={{ position: 'relative' }}>
          {album.cover_url && (
            <img
              src={album.cover_url}
              alt={album.title}
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgLoaded(true)}
              style={{
                width: '100%',
                aspectRatio: '1',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          )}
          {!album.cover_url && (
            <div style={{
              width: '100%',
              aspectRatio: '1',
              background: 'linear-gradient(135deg, #2a2a2a, #1a1a1a)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 48,
              color: '#333',
            }}>
              &#9835;
            </div>
          )}
        </div>
        <div style={{ padding: '12px 14px' }}>
          <div style={{
            fontSize: 14,
            fontWeight: 600,
            color: '#fff',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            marginBottom: 2,
          }}>{album.title}</div>
          <div style={{
            fontSize: 13,
            color: 'rgba(255,255,255,0.5)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            marginBottom: 8,
          }}>{album.artist}</div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>{album.year}</span>
            <span style={{
              fontSize: 12,
              fontWeight: 600,
              color: 'rgba(255,255,255,0.6)',
              background: 'rgba(255,255,255,0.08)',
              padding: '2px 8px',
              borderRadius: 4,
            }}>{album.elo_rating}</span>
          </div>
        </div>
      </div>
    </button>
  );
}

export default function AlbumBattleInline({ openLeaderboard }: AlbumBattleInlineProps) {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [album1, setAlbum1] = useState<Album | null>(null);
  const [album2, setAlbum2] = useState<Album | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [battling, setBattling] = useState(false);
  const [cardsVisible, setCardsVisible] = useState(true);

  const fetchAllAlbums = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/rankings');
      if (!response.ok) throw new Error(`Failed to fetch albums: ${response.status}`);
      const data = await response.json();
      setAlbums(data.albums || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getRandomAlbums = useCallback(() => {
    if (albums.length < 2) return;
    const shuffled = [...albums].sort(() => Math.random() - 0.5);
    setAlbum1(shuffled[0]);
    setAlbum2(shuffled[1]);
  }, [albums]);

  const handleBattle = async (winnerId: number, loserId: number) => {
    if (!album1 || !album2 || battling) return;

    setBattling(true);
    setCardsVisible(false);

    const winner = winnerId === album1.id ? album1 : album2;
    const loser = loserId === album1.id ? album1 : album2;

    const K = 32;
    const expectedWinner = 1 / (1 + Math.pow(10, (loser.elo_rating - winner.elo_rating) / 400));
    const expectedLoser = 1 / (1 + Math.pow(10, (winner.elo_rating - loser.elo_rating) / 400));
    const newWinnerElo = Math.round(winner.elo_rating + K * (1 - expectedWinner));
    const newLoserElo = Math.round(loser.elo_rating + K * (0 - expectedLoser));

    try {
      await fetch('/api/battle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winnerId, loserId, newWinnerElo, newLoserElo })
      });

      setAlbums(prev => prev.map(a => {
        if (a.id === winnerId) return { ...a, elo_rating: newWinnerElo };
        if (a.id === loserId) return { ...a, elo_rating: newLoserElo };
        return a;
      }));

      // Wait for fade out, then swap and fade in
      setTimeout(() => {
        getRandomAlbums();
        setCardsVisible(true);
        setBattling(false);
      }, 400);
    } catch (err) {
      console.error('Battle error:', err);
      setCardsVisible(true);
      setBattling(false);
    }
  };

  useEffect(() => { fetchAllAlbums(); }, []);

  useEffect(() => {
    if (albums.length >= 2 && !album1) {
      getRandomAlbums();
    }
  }, [albums, album1, getRandomAlbums]);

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

  if (!album1 || !album2) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0a0a0a',
      }}>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>Not enough albums to battle</p>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0a0a',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <h1 style={{
          fontSize: 18,
          fontWeight: 700,
          color: '#fff',
          letterSpacing: '-0.02em',
        }}>Album Battle</h1>
        {openLeaderboard && (
          <button
            onClick={openLeaderboard}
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
            Leaderboard
          </button>
        )}
      </div>

      {/* Battle Arena */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px 16px',
        maxWidth: 640,
        margin: '0 auto',
        width: '100%',
      }}>
        <p style={{
          fontSize: 13,
          color: 'rgba(255,255,255,0.35)',
          marginBottom: 20,
          textAlign: 'center',
        }}>
          Tap the album you prefer
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 16,
          width: '100%',
          alignItems: 'start',
        }}>
          <AlbumCard
            album={album1}
            onClick={() => handleBattle(album1.id, album2.id)}
            disabled={battling}
            visible={cardsVisible}
          />
          <AlbumCard
            album={album2}
            onClick={() => handleBattle(album2.id, album1.id)}
            disabled={battling}
            visible={cardsVisible}
          />
        </div>
      </div>
    </div>
  );
}
