import Link from 'next/link';

export default function Home() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#008080',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      gap: 24,
    }}>
      <div style={{
        background: '#C0C0C0',
        border: '2px outset #DFDFDF',
        padding: '8px 16px',
        boxShadow: '2px 2px 0 rgba(0,0,0,0.3)',
        textAlign: 'center',
      }}>
        <h1 style={{
          fontFamily: 'MS Sans Serif, Arial, sans-serif',
          fontSize: 20,
          fontWeight: 'bold',
          color: '#000',
          margin: 0,
        }}>
          Album Ranker
        </h1>
      </div>

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link href="/battle" style={{ textDecoration: 'none' }}>
          <div style={{
            background: '#C0C0C0',
            border: '2px outset #DFDFDF',
            padding: 24,
            width: 220,
            textAlign: 'center',
            cursor: 'pointer',
            boxShadow: '2px 2px 0 rgba(0,0,0,0.3)',
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>&#x2694;&#xFE0F;</div>
            <h2 style={{
              fontFamily: 'MS Sans Serif, Arial, sans-serif',
              fontSize: 14,
              fontWeight: 'bold',
              color: '#000',
              marginBottom: 8,
            }}>
              Album Battle
            </h2>
            <p style={{
              fontFamily: 'MS Sans Serif, Arial, sans-serif',
              fontSize: 11,
              color: '#000',
            }}>
              Pick your favorite between two albums to update ELO rankings
            </p>
          </div>
        </Link>

        <Link href="/leaderboard" style={{ textDecoration: 'none' }}>
          <div style={{
            background: '#C0C0C0',
            border: '2px outset #DFDFDF',
            padding: 24,
            width: 220,
            textAlign: 'center',
            cursor: 'pointer',
            boxShadow: '2px 2px 0 rgba(0,0,0,0.3)',
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>&#x1F3C6;</div>
            <h2 style={{
              fontFamily: 'MS Sans Serif, Arial, sans-serif',
              fontSize: 14,
              fontWeight: 'bold',
              color: '#000',
              marginBottom: 8,
            }}>
              Leaderboard
            </h2>
            <p style={{
              fontFamily: 'MS Sans Serif, Arial, sans-serif',
              fontSize: 11,
              color: '#000',
            }}>
              View album rankings sorted by ELO rating
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
