/**
 * Idiomark Verified Badge Component
 *
 * Display identity verification status and trust scores for Idiomark files
 */

'use client'

import { useState, useEffect } from 'react'

// ============================================================================
// Types
// ============================================================================

interface VerifiedBadgeProps {
  fileId: string
  verified?: boolean
  trustScore?: number
  claims?: Claim[]
  loading?: boolean
  onClick?: () => void
}

interface Claim {
  type: string
  issuer: string
  issuedAt: string
  verified: boolean
}

interface TrustLevel {
  level: 'unknown' | 'low' | 'medium' | 'high' | 'verified'
  color: string
  label: string
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get trust level from score
 */
function getTrustLevel(score?: number): TrustLevel {
  if (score === undefined || score === null) {
    return { level: 'unknown', color: '#9ca3af', label: 'Unknown' }
  }

  if (score >= 90) {
    return { level: 'verified', color: '#10b981', label: 'Verified' }
  }

  if (score >= 70) {
    return { level: 'high', color: '#3b82f6', label: 'High Trust' }
  }

  if (score >= 50) {
    return { level: 'medium', color: '#f59e0b', label: 'Medium Trust' }
  }

  return { level: 'low', color: '#ef4444', label: 'Low Trust' }
}

/**
 * Format date for display
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return 'Today'
  }

  if (diffDays === 1) {
    return 'Yesterday'
  }

  if (diffDays < 7) {
    return `${diffDays} days ago`
  }

  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7)
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`
  }

  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30)
    return `${months} month${months > 1 ? 's' : ''} ago`
  }

  const years = Math.floor(diffDays / 365)
  return `${years} year${years > 1 ? 's' : ''} ago`
}

// ============================================================================
// Verified Badge Component
// ============================================================================

/**
 * Badge showing verification status
 */
export function VerifiedBadge({
  fileId,
  verified = false,
  trustScore,
  claims = [],
  loading = false,
  onClick
}: VerifiedBadgeProps) {
  const [expanded, setExpanded] = useState(false)
  const [hovered, setHovered] = useState(false)

  const trustLevel = getTrustLevel(trustScore)
  const verifiedClaims = claims.filter(c => c.verified)
  const pendingClaims = claims.filter(c => !c.verified)

  const handleClick = () => {
    if (onClick) {
      onClick()
    } else {
      setExpanded(!expanded)
    }
  }

  return (
    <div className="idiomark-verified-badge" data-file-id={fileId}>
      {/* Compact Badge View */}
      <div
        className={`badge-compact ${hovered ? 'hovered' : ''}`}
        onClick={handleClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {loading ? (
          <div className="badge-loading">
            <div className="spinner"></div>
          </div>
        ) : (
          <>
            {/* Status Icon */}
            <div className="badge-icon" style={{ backgroundColor: trustLevel.color }}>
              {verified ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4m0-4h.01" />
                </svg>
              )}
            </div>

            {/* Status Text */}
            <div className="badge-content">
              <span className="badge-label">{trustLevel.label}</span>
              {trustScore !== undefined && (
                <span className="badge-score">{trustScore}%</span>
              )}
            </div>

            {/* Expand Icon */}
            <svg
              className={`expand-icon ${expanded ? 'expanded' : ''}`}
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M19 9l-7 7-7-7" />
            </svg>
          </>
        )}
      </div>

      {/* Expanded Details View */}
      {expanded && !loading && (
        <div className="badge-details">
          {/* Trust Score */}
          {trustScore !== undefined && (
            <div className="detail-section">
              <h4>Trust Score</h4>
              <div className="score-bar">
                <div
                  className="score-fill"
                  style={{
                    width: `${trustScore}%`,
                    backgroundColor: trustLevel.color
                  }}
                />
              </div>
              <div className="score-value">{trustScore}/100</div>
            </div>
          )}

          {/* Verified Claims */}
          {verifiedClaims.length > 0 && (
            <div className="detail-section">
              <h4>Verified Claims ({verifiedClaims.length})</h4>
              <div className="claims-list">
                {verifiedClaims.map((claim, index) => (
                  <div key={index} className="claim-item verified">
                    <div className="claim-icon">✓</div>
                    <div className="claim-content">
                      <div className="claim-type">{formatClaimType(claim.type)}</div>
                      <div className="claim-issuer">{claim.issuer}</div>
                      <div className="claim-date">{formatDate(claim.issuedAt)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pending Claims */}
          {pendingClaims.length > 0 && (
            <div className="detail-section">
              <h4>Pending Verification ({pendingClaims.length})</h4>
              <div className="claims-list">
                {pendingClaims.map((claim, index) => (
                  <div key={index} className="claim-item pending">
                    <div className="claim-icon">⋯</div>
                    <div className="claim-content">
                      <div className="claim-type">{formatClaimType(claim.type)}</div>
                      <div className="claim-issuer">{claim.issuer}</div>
                      <div className="claim-date">{formatDate(claim.issuedAt)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No Claims */}
          {claims.length === 0 && (
            <div className="detail-section">
              <p className="no-claims">No identity claims found for this profile.</p>
            </div>
          )}

          {/* Verify CTA */}
          {!verified && (
            <div className="detail-section">
              <button className="verify-button">
                Verify Identity
              </button>
            </div>
          )}
        </div>
      )}

      {/* Styles */}
      <style jsx>{`
        .idiomark-verified-badge {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          display: inline-block;
        }

        .badge-compact {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 20px;
          cursor: pointer;
          transition: all 0.2s;
          user-select: none;
        }

        .badge-compact:hover {
          background: #f9fafb;
          border-color: #d1d5db;
        }

        .badge-compact.hovered {
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .badge-loading {
          display: flex;
          align-items: center;
          padding: 4px 8px;
        }

        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid #e5e7eb;
          border-top-color: #3b82f6;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .badge-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          color: white;
        }

        .badge-content {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .badge-label {
          font-size: 13px;
          font-weight: 500;
          color: #374151;
        }

        .badge-score {
          font-size: 12px;
          font-weight: 600;
          color: #6b7280;
        }

        .expand-icon {
          color: #9ca3af;
          transition: transform 0.2s;
        }

        .expand-icon.expanded {
          transform: rotate(180deg);
        }

        .badge-details {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          min-width: 320px;
          max-width: 400px;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
          padding: 16px;
          z-index: 100;
        }

        .detail-section {
          margin-bottom: 16px;
        }

        .detail-section:last-child {
          margin-bottom: 0;
        }

        .detail-section h4 {
          font-size: 12px;
          font-weight: 600;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }

        .score-bar {
          height: 8px;
          background: #e5e7eb;
          border-radius: 4px;
          overflow: hidden;
          margin-bottom: 6px;
        }

        .score-fill {
          height: 100%;
          transition: width 0.3s ease;
          border-radius: 4px;
        }

        .score-value {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
        }

        .claims-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .claim-item {
          display: flex;
          gap: 10px;
          padding: 10px;
          background: #f9fafb;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
        }

        .claim-item.verified {
          background: #f0fdf4;
          border-color: #bbf7d0;
        }

        .claim-item.pending {
          background: #fffbeb;
          border-color: #fde68a;
        }

        .claim-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: white;
          font-size: 14px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .claim-item.verified .claim-icon {
          color: #10b981;
        }

        .claim-item.pending .claim-icon {
          color: #f59e0b;
        }

        .claim-content {
          flex: 1;
          min-width: 0;
        }

        .claim-type {
          font-size: 14px;
          font-weight: 500;
          color: #374151;
          margin-bottom: 2px;
        }

        .claim-issuer {
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 2px;
        }

        .claim-date {
          font-size: 11px;
          color: #9ca3af;
        }

        .no-claims {
          font-size: 14px;
          color: #9ca3af;
          text-align: center;
          padding: 16px 0;
        }

        .verify-button {
          width: 100%;
          padding: 10px 16px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.2s;
        }

        .verify-button:hover {
          background: #2563eb;
        }

        .verify-button:active {
          background: #1d4ed8;
        }
      `}</style>
    </div>
  )
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Format claim type for display
 */
function formatClaimType(type: string): string {
  const typeMap: Record<string, string> = {
    'platform:ownership': 'Platform Ownership',
    'platform:verified': 'Verified Account',
    'identity:created': 'Identity Created',
    'idiomark:authorship': 'Idiomark Authorship',
    'domain:ownership': 'Domain Ownership',
    'email:verified': 'Email Verified',
    'phone:verified': 'Phone Verified'
  }

  return typeMap[type] || type.split(':').map(word =>
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

// ============================================================================
// Export as default
// ============================================================================

export default VerifiedBadge
