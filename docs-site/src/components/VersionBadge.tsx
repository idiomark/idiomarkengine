import React from 'react';

type VersionStatus = 'stable' | 'beta' | 'experimental' | 'deprecated';

interface VersionBadgeProps {
  status: VersionStatus;
  version?: string;
}

const statusConfig = {
  stable: { label: 'Stable', color: '#22c55e', bg: '#dcfce7' },
  beta: { label: 'Beta', color: '#3b82f6', bg: '#dbeafe' },
  experimental: { label: 'Experimental', color: '#f59e0b', bg: '#fef3c7' },
  deprecated: { label: 'Deprecated', color: '#ef4444', bg: '#fee2e2' },
};

export default function VersionBadge({ status, version }: VersionBadgeProps): JSX.Element {
  const config = statusConfig[status];
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '2px 8px',
      borderRadius: '4px',
      fontSize: '0.75rem',
      fontWeight: 600,
      backgroundColor: config.bg,
      color: config.color,
      marginLeft: '8px',
    }}>
      {config.label}
      {version && ` (${version})`}
    </span>
  );
}
