import { ImageResponse } from 'next/og'

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1d23 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, sans-serif',
          position: 'relative',
        }}
      >
        {/* Gold glow effect */}
        <div
          style={{
            position: 'absolute',
            width: '600px',
            height: '600px',
            background: 'radial-gradient(circle, rgba(201, 168, 108, 0.15) 0%, transparent 70%)',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            filter: 'blur(60px)',
          }}
        />

        {/* Top badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            borderRadius: '20px',
            background: 'rgba(201, 168, 108, 0.1)',
            border: '1px solid rgba(201, 168, 108, 0.3)',
            marginBottom: '40px',
          }}
        >
          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#C9A86C',
            }}
          />
          <span
            style={{
              fontSize: '14px',
              fontWeight: 500,
              color: '#C9A86C',
              letterSpacing: '2px',
              textTransform: 'uppercase',
            }}
          >
            Research Paper
          </span>
        </div>

        {/* Main title */}
        <h1
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'baseline',
            fontSize: '56px',
            fontWeight: 700,
            color: '#ffffff',
            margin: 0,
            textAlign: 'center',
            maxWidth: '1000px',
            lineHeight: 1.1,
            letterSpacing: '-1px',
          }}
        >
          <span>Personality&nbsp;</span>
          <span style={{ color: '#C9A86C' }}>Unlearning</span>
        </h1>

        {/* Subtitle */}
        <p
          style={{
            fontSize: '24px',
            color: 'rgba(255, 255, 255, 0.6)',
            margin: '20px 0 40px 0',
            textAlign: 'center',
            maxWidth: '800px',
            lineHeight: 1.4,
          }}
        >
          The Last Missing Piece of AI Privacy
        </p>

        {/* Key points */}
        <div
          style={{
            display: 'flex',
            gap: '32px',
            marginTop: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '16px',
              color: 'rgba(255, 255, 255, 0.5)',
            }}
          >
            <span style={{ color: '#C9A86C' }}>●</span>
            <span>16,800 words</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '16px',
              color: 'rgba(255, 255, 255, 0.5)',
            }}
          >
            <span style={{ color: '#C9A86C' }}>●</span>
            <span>Technical Framework</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '16px',
              color: 'rgba(255, 255, 255, 0.5)',
            }}
          >
            <span style={{ color: '#C9A86C' }}>●</span>
            <span>4-Tier Unlearning</span>
          </div>
        </div>

        {/* Idiomark branding */}
        <div
          style={{
            position: 'absolute',
            bottom: '40px',
            right: '40px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            style={{
              fontSize: '14px',
              color: 'rgba(255, 255, 255, 0.4)',
              fontWeight: 500,
            }}
          >
            Idiomark PROTOCOL
          </div>
          <div
            style={{
              width: '1px',
              height: '16px',
              background: 'rgba(255, 255, 255, 0.2)',
            }}
          />
          <div
            style={{
              fontSize: '14px',
              color: 'rgba(255, 255, 255, 0.4)',
            }}
          >
            February 2025
          </div>
        </div>

        {/* Decorative corner elements */}
        <div
          style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '2px',
            height: '60px',
            background: 'linear-gradient(180deg, #C9A86C 0%, transparent 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '60px',
            height: '2px',
            background: 'linear-gradient(90deg, #C9A86C 0%, transparent 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '0',
            right: '0',
            width: '2px',
            height: '60px',
            background: 'linear-gradient(0deg, #C9A86C 0%, transparent 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '0',
            right: '0',
            width: '60px',
            height: '2px',
            background: 'linear-gradient(270deg, #C9A86C 0%, transparent 100%)',
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  )
}
