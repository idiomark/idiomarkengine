/**
 * Performance monitoring utilities for the web application.
 * Tracks Core Web Vitals and custom performance metrics.
 */

export interface PerformanceMetrics {
  lcp: number | undefined
  fid: number | undefined
  cls: number | undefined
  fcp: number | undefined
  ttfb: number | undefined
}

const metrics: PerformanceMetrics = {
  lcp: undefined,
  fid: undefined,
  cls: undefined,
  fcp: undefined,
  ttfb: undefined,
}

/**
 * Initialize performance monitoring
 */
export function initPerformanceMonitoring() {
  if (typeof window === 'undefined') return

  // Largest Contentful Paint
  new PerformanceObserver((list) => {
    const entries = list.getEntries()
    const lastEntry = entries[entries.length - 1] as any
    metrics.lcp = lastEntry.renderTime || lastEntry.loadTime
  }).observe({ entryTypes: ['largest-contentful-paint'] })

  // First Contentful Paint
  new PerformanceObserver((list) => {
    const entries = list.getEntries()
    const fcpEntry = entries[0]
    metrics.fcp = fcpEntry?.startTime
  }).observe({ entryTypes: ['paint'] })

  // First Input Delay
  new PerformanceObserver((list) => {
    const entries = list.getEntries()
    entries.forEach((entry: any) => {
      metrics.fid = entry.processingStart - entry.startTime
    })
  }).observe({ entryTypes: ['first-input'] })

  // Cumulative Layout Shift
  let clsValue = 0
  new PerformanceObserver((list) => {
    const entries = list.getEntries()
    entries.forEach((entry: any) => {
      if (!entry.hadRecentInput) {
        clsValue += entry.value
        metrics.cls = clsValue
      }
    })
  }).observe({ entryTypes: ['layout-shift'] })

  // Time to First Byte
  if (performance.getEntriesByType) {
    const navigationEntries = performance.getEntriesByType('navigation')
    if (navigationEntries.length > 0) {
      const navEntry = navigationEntries[0] as any
      metrics.ttfb = navEntry.responseStart
    }
  }
}

/**
 * Log all collected metrics
 */
export function logMetrics() {
  if (process.env.NODE_ENV !== 'development') return

  console.group('%c🚀 Performance Metrics', 'color: #C9A86C; font-size: 14px; font-weight: bold;')

  const logMetric = (name: string, value: number | undefined, target: number, unit: string) => {
    if (value === undefined) return

    const isGood = value <= target
    const color = isGood ? 'color: #4ade80' : 'color: #f87171'
    const status = isGood ? '✓' : '✗'

    console.log(
      `%c${status} ${name}: %c${value.toFixed(0)}${unit} ${isGood ? '(Good)' : `(Target: ${target}${unit})`}`,
      'font-weight: bold;',
      color
    )
  }

  logMetric('LCP', metrics.lcp, 2500, 'ms')
  logMetric('FID', metrics.fid, 100, 'ms')
  logMetric('CLS', metrics.cls, 0.1, '')
  logMetric('FCP', metrics.fcp, 1800, 'ms')
  logMetric('TTFB', metrics.ttfb, 800, 'ms')

  console.groupEnd()

  return metrics
}

/**
 * Get current metrics
 */
export function getMetrics(): PerformanceMetrics {
  return metrics
}

/**
 * Reset metrics (useful for SPA navigation)
 */
export function resetMetrics() {
  metrics.lcp = undefined
  metrics.fid = undefined
  metrics.cls = undefined
  metrics.fcp = undefined
  metrics.ttfb = undefined
}
