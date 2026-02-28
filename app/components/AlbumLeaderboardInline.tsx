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

const font = 'MS Sans Serif, Arial, sans-serif';

const PLACEHOLDER_IMG = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjQzBDMEMwIi8+CjxwYXRoIGQ9Ik0yNCAyNEg0MFY0MEgyNFYyNFoiIGZpbGw9IiM4MDgwODAiLz4KPC9zdmc+';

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
      const textResponse = await response.text();

      if (!response.ok) {
        throw new Error(`Failed to fetch rankings: ${response.status}`);
      }

      const data = JSON.parse(textResponse);
      setAlbums(data.albums || []);
    } catch (err) {
      console.error('Full error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const sortedAlbums = [...albums].sort((a, b) => {
    let aValue: string | number;
    let bValue: string | number;

    switch (sortBy) {
      case 'elo':
        aValue = a.elo_rating;
        bValue = b.elo_rating;
        break;
      case 'title':
        aValue = a.title.toLowerCase();
        bValue = b.title.toLowerCase();
        break;
      case 'artist':
        aValue = a.artist.toLowerCase();
        bValue = b.artist.toLowerCase();
        break;
      case 'year':
        aValue = parseInt(a.year) || 0;
        bValue = parseInt(b.year) || 0;
        break;
      default:
        aValue = a.elo_rating;
        bValue = b.elo_rating;
    }

    if (sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  const handleSort = (column: 'elo' | 'title' | 'artist' | 'year') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const getSortIcon = (column: string) => {
    if (sortBy !== column) return '';
    return sortOrder === 'asc' ? ' ↑' : ' ↓';
  };

  const getRankIcon = (index: number) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `#${index + 1}`;
  };

  useEffect(() => {
    fetchAllAlbums();
  }, []);

  if (loading) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#C0C0C0' }}>
        <div style={{
          background: 'white',
          border: '2px outset #DFDFDF',
          padding: 24,
          textAlign: 'center',
          boxShadow: '2px 2px 0 rgba(0,0,0,0.3)'
        }}>
          <div style={{
            width: 40,
            height: 40,
            border: '2px solid #000080',
            borderTop: '2px solid #0000FF',
            margin: '0 auto 16px'
          }}></div>
          <p style={{ color: '#000', fontFamily: font, fontSize: 11 }}>Loading rankings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: '#C0C0C0' }}>
        <div style={{
          background: 'white',
          border: '2px outset #DFDFDF',
          padding: 24,
          textAlign: 'center',
          maxWidth: 400,
          boxShadow: '2px 2px 0 rgba(0,0,0,0.3)'
        }}>
          <h2 style={{ color: '#000', fontSize: 16, fontWeight: 'bold', marginBottom: 8, fontFamily: font }}>Error</h2>
          <p style={{ color: '#000', marginBottom: 16, fontFamily: font, fontSize: 11 }}>{error}</p>
          <button
            onClick={fetchAllAlbums}
            style={{
              background: '#C0C0C0',
              color: '#000',
              padding: '4px 12px',
              border: '2px outset #DFDFDF',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontFamily: font,
              fontSize: 11
            }}
            onMouseDown={(e) => e.currentTarget.style.border = '2px inset #DFDFDF'}
            onMouseUp={(e) => e.currentTarget.style.border = '2px outset #DFDFDF'}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', overflow: 'auto', background: '#008080' }}>
      <div style={{ padding: 12, maxWidth: 700, margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          background: '#C0C0C0',
          border: '2px outset #DFDFDF',
          padding: '8px 12px',
          marginBottom: 12,
          boxShadow: '2px 2px 0 rgba(0,0,0,0.3)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ fontSize: 14, fontWeight: 'bold', color: '#000', marginBottom: 2, fontFamily: font }}>
                Leaderboard
              </h1>
              <p style={{ color: '#000', margin: 0, fontFamily: font, fontSize: 10 }}>
                {albums.length} albums ranked
              </p>
            </div>
            {openBattle && (
              <button
                onClick={openBattle}
                style={{
                  background: '#C0C0C0',
                  color: '#000',
                  padding: '4px 10px',
                  border: '2px outset #DFDFDF',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontFamily: font,
                  fontSize: 11
                }}
                onMouseDown={(e) => e.currentTarget.style.border = '2px inset #DFDFDF'}
                onMouseUp={(e) => e.currentTarget.style.border = '2px outset #DFDFDF'}
              >
                Battle
              </button>
            )}
          </div>
        </div>

        {/* Sort Controls */}
        <div style={{
          background: '#C0C0C0',
          border: '2px outset #DFDFDF',
          padding: '6px 8px',
          marginBottom: 12,
          display: 'flex',
          gap: 4,
          flexWrap: 'wrap',
          alignItems: 'center',
          boxShadow: '1px 1px 0 rgba(0,0,0,0.3)'
        }}>
          <span style={{ fontFamily: font, fontSize: 10, color: '#000', marginRight: 4 }}>Sort:</span>
          {(['elo', 'title', 'artist', 'year'] as const).map(col => (
            <button
              key={col}
              onClick={() => handleSort(col)}
              style={{
                background: sortBy === col ? '#000080' : '#C0C0C0',
                color: sortBy === col ? '#fff' : '#000',
                padding: '2px 8px',
                border: '2px outset #DFDFDF',
                cursor: 'pointer',
                fontFamily: font,
                fontSize: 10,
                fontWeight: sortBy === col ? 'bold' : 'normal',
              }}
            >
              {col.toUpperCase()}{getSortIcon(col)}
            </button>
          ))}
        </div>

        {/* Rankings List — card-based for mobile friendliness */}
        <div style={{ background: 'white', border: '2px inset #DFDFDF' }}>
          {sortedAlbums.map((album, index) => (
            <div
              key={album.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 10px',
                borderBottom: index < sortedAlbums.length - 1 ? '1px solid #C0C0C0' : 'none',
                background: index % 2 === 0 ? 'white' : '#F0F0F0',
                fontFamily: font,
              }}
            >
              {/* Rank */}
              <div style={{
                fontSize: 13,
                fontWeight: 'bold',
                color: index < 3 ? '#000' : '#666',
                minWidth: 32,
                textAlign: 'center',
                flexShrink: 0,
              }}>
                {getRankIcon(index)}
              </div>

              {/* Cover */}
              <img
                src={album.cover_url || PLACEHOLDER_IMG}
                alt={album.title}
                style={{
                  width: 48,
                  height: 48,
                  objectFit: 'cover',
                  border: '1px solid #808080',
                  flexShrink: 0,
                }}
                onError={(e) => { (e.target as HTMLImageElement).src = PLACEHOLDER_IMG; }}
              />

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                <div style={{
                  fontSize: 12,
                  fontWeight: 'bold',
                  color: '#000',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {album.title}
                </div>
                <div style={{
                  fontSize: 11,
                  color: '#444',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {album.artist} &middot; {album.year}
                </div>
              </div>

              {/* ELO */}
              <div style={{
                flexShrink: 0,
                padding: '2px 8px',
                fontSize: 11,
                fontWeight: 'bold',
                border: '1px solid #808080',
                background: album.elo_rating >= 1400 ? '#90EE90' :
                           album.elo_rating >= 1200 ? '#FFFACD' : '#FFB6C1',
                color: '#000',
              }}>
                {album.elo_rating}
              </div>
            </div>
          ))}
        </div>

        {albums.length === 0 && (
          <div style={{
            background: 'white',
            border: '2px inset #DFDFDF',
            padding: 24,
            textAlign: 'center',
            marginTop: 12
          }}>
            <p style={{ color: '#000', fontSize: 11, margin: 0, fontFamily: font }}>No albums found. Start battling to see rankings!</p>
          </div>
        )}
      </div>
    </div>
  );
}
