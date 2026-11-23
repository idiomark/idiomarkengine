/**
 * Crystals Component Index
 *
 * Central export point for all crystals-related components.
 */

// Types
export type {
  CrystalTypeName,
  RarityTier,
  CrystalTypeMeta,
} from './crystal-types'

// Crystal registry
export {
  CRYSTAL_TYPES,
  getCrystalType,
  getCrystalTypesSorted,
  formatCrystalAmount,
  getCrystalRarity,
  getCrystalColor,
  getCrystalGlowColor,
} from './crystal-types'

// Components
export { CrystalCard } from './crystal-card'
export type { CrystalCardProps } from './crystal-card'

export { CrystalGallery } from './crystal-gallery'
export type { CrystalGalleryProps } from './crystal-gallery'

export { StatusBanner } from './status-banner'
export type { StatusBannerProps } from './status-banner'

export { StreakWidget } from './streak-widget'
export type { StreakWidgetProps } from './streak-widget'

export { EarningsFeed } from './earnings-feed'
export type { EarningsFeedProps } from './earnings-feed'

export { CrystalsDashboard } from './crystals-dashboard'
export type { CrystalsDashboardProps } from './crystals-dashboard'

// New Crystal Protocol Components
export { CrystalTierDisplay } from './CrystalTierDisplay'
export type { CrystalType, CrystalTier } from './CrystalTierDisplay'

export { CrystalBalanceCard } from './CrystalBalanceCard'
export type { CrystalBalance, StreakInfo, TodayEarning } from './CrystalBalanceCard'

export { StreakTracker } from './StreakTracker'
export type { StreakInfo as StreakTrackerInfo } from './StreakTracker'

export { CrystalLedger } from './CrystalLedger'
export type { CrystalTransaction } from './CrystalLedger'

export { TransferModal } from './TransferModal'
export type { TransferType, TransferTypeOption } from './TransferModal'
