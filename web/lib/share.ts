// Social sharing utilities

/**
 * Share article on Twitter/X
 */
export function shareOnTwitter(url: string, title: string): void {
  const text = encodeURIComponent(`${title}\n\n${url}`)
  const twitterUrl = `https://twitter.com/intent/tweet?text=${text}`
  window.open(twitterUrl, '_blank', 'width=550,height=420')
}

/**
 * Share article on LinkedIn
 */
export function shareOnLinkedIn(url: string): void {
  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
  window.open(linkedInUrl, '_blank', 'width=550,height=420')
}

/**
 * Share article on Facebook
 */
export function shareOnFacebook(url: string, title: string): void {
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&t=${encodeURIComponent(title)}`
  window.open(facebookUrl, '_blank', 'width=550,height=420')
}

/**
 * Copy link to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea')
    textArea.value = text
    textArea.style.position = 'fixed'
    textArea.style.left = '-999999px'
    document.body.appendChild(textArea)
    textArea.focus()
    textArea.select()

    try {
      document.execCommand('copy')
      document.body.removeChild(textArea)
      return true
    } catch (err) {
      document.body.removeChild(textArea)
      return false
    }
  }
}

/**
 * Share using Web Share API (native mobile sharing)
 */
export async function nativeShare(url: string, title: string, text?: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share) {
    return false
  }

  try {
    await navigator.share({
      title,
      text: text || title,
      url
    })
    return true
  } catch (err) {
    // User cancelled or error occurred
    return false
  }
}

/**
 * Generate share URL for various platforms
 */
export function getShareUrl(platform: 'twitter' | 'linkedin' | 'facebook' | 'reddit', url: string, title?: string): string {
  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = title ? encodeURIComponent(title) : ''

  switch (platform) {
    case 'twitter':
      return `https://twitter.com/intent/tweet?text=${encodedTitle}%0A%0A${encodedUrl}`
    case 'linkedin':
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&t=${encodedTitle}`
    case 'reddit':
      return `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`
    default:
      return url
  }
}

/**
 * Open share URL in popup window
 */
export function openSharePopup(url: string, width = 550, height = 420): void {
  const left = window.screen.width / 2 - width / 2
  const top = window.screen.height / 2 - height / 2
  window.open(
    url,
    'share',
    `width=${width},height=${height},left=${left},top=${top},toolbar=0,location=0,status=0`
  )
}
