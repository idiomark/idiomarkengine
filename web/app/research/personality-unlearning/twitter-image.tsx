import { ImageResponse } from 'next/og'

export const size = {
  width: 1600,
  height: 900,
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
        {/* Animated gold glow */}
        <div
          style={{
            position: 'absolute',
            width: '800px',
            height: '800px',
            background: 'radial-gradient(circle, rgba(201, 168, 108, 0.2) 0%, transparent 70%)',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            filter: 'blur(80px)',
          }}
        />

        {/* Research badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 20px',
            borderRadius: '25px',
            background: 'rgba(201, 168, 108, 0.1)',
            border: '1px solid rgba(201, 168, 108, 0.3)',
            marginBottom: '50px',
          }}
        >
          <div
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#C9A86C',
            }}
          />
          <span
            style={{
              fontSize: '16px',
              fontWeight: 600,
              color: '#C9A86C',
              letterSpacing: '3px',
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
            fontSize: '72px',
            fontWeight: 800,
            color: '#ffffff',
            margin: 0,
            textAlign: 'center',
            maxWidth: '1300px',
            lineHeight: 1.05,
            letterSpacing: '-2px',
          }}
        >
          <span>Personality&nbsp;</span>
          <span style={{ color: '#C9A86C' }}>Unlearning</span>
        </h1>

        {/* Tagline */}
        <p
          style={{
            fontSize: '32px',
            color: 'rgba(255, 255, 255, 0.5)',
            margin: '25px 0 50px 0',
            textAlign: 'center',
            maxWidth: '1000px',
            lineHeight: 1.3,
            fontWeight: 400,
          }}
        >
          The Last Missing Piece of AI Privacy
        </p>

        {/* Feature cards */}
        <div
          style={{
            display: 'flex',
            gap: '24px',
            marginTop: '30px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              padding: '16px 24px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <div style={{ fontSize: '14px', color: '#C9A86C', marginBottom: '4px' }}>PAPER</div>
            <div style={{ fontSize: '18px', color: '#fff', fontWeight: 600 }}>16,800 Words</div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              padding: '16px 24px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <div style={{ fontSize: '14px', color: '#C9A86C', marginBottom: '4px' }}>FRAMEWORK</div>
            <div style={{ fontSize: '18px', color: '#fff', fontWeight: 600 }}>4-Tier System</div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              padding: '16px 24px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <div style={{ fontSize: '14px', color: '#C9A86C', marginBottom: '4px' }}>INNOVATION</div>
            <div style={{ fontSize: '18px', color: '#fff', fontWeight: 600 }}>Forgettability Score</div>
          </div>
        </div>

        {/* Provocative question */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: '60px',
            padding: '20px 40px',
            borderRadius: '16px',
            background: 'rgba(201, 168, 108, 0.05)',
            border: '1px solid rgba(201, 168, 108, 0.15)',
          }}
        >
          <p
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              fontSize: '22px',
              color: 'rgba(255, 255, 255, 0.7)',
              margin: 0,
              textAlign: 'center',
              lineHeight: 1.4,
            }}
          >
            <span>Your personality is now a digital asset.</span>
            <span style={{ color: '#C9A86C', fontWeight: 600 }}>Can you ever get it back?</span>
          </p>
        </div>

        {/* Footer branding */}
        <div
          style={{
            position: 'absolute',
            bottom: '50px',
            right: '50px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              fontSize: '16px',
              color: 'rgba(255, 255, 255, 0.35)',
              fontWeight: 600,
              letterSpacing: '2px',
            }}
          >
            Idiomark PROTOCOL
          </div>
          <div
            style={{
              width: '1px',
              height: '20px',
              background: 'rgba(255, 255, 255, 0.15)',
            }}
          />
          <div
            style={{
              fontSize: '16px',
              color: 'rgba(255, 255, 255, 0.35)',
            }}
          >
            February 2025
          </div>
        </div>

        {/* Corner accents */}
        <div
          style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '3px',
            height: '80px',
            background: 'linear-gradient(180deg, #C9A86C 0%, transparent 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '80px',
            height: '3px',
            background: 'linear-gradient(90deg, #C9A86C 0%, transparent 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '0',
            right: '0',
            width: '3px',
            height: '80px',
            background: 'linear-gradient(0deg, #C9A86C 0%, transparent 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '0',
            right: '0',
            width: '80px',
            height: '3px',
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
