// Copyright (c) 2026 The Brave Authors. All rights reserved.
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this file,
// You can obtain one at https://mozilla.org/MPL/2.0/.

import * as React from 'react'

/** True when running on iOS (iPhone, iPad, iPod).
 * Avoids applying the fix on desktop or Android. */
function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
}

/** Tag names for Leo interactive elements that on iOS may need
 * two taps (focus then activate). */
const LEO_INTERACTIVE_TAGS = new Set([
  'leo-button',
  'leo-menu-item',
  'leo-option',
])

/** Selector for in-app nav links (conversation list items, etc.)
 * that need the one-tap fix. */
const IN_APP_NAV_SELECTOR = 'a[href^="/"], a[data-ai-chat-nav-item]'

/**
 * Leo Dropdown opens via a button inside its shadow root.
 * Clicking the host doesn't trigger the toggle; we must click
 * that inner button so one tap opens the dropdown.
 */
function clickLeoDropdownTrigger(host: Element): boolean {
  const root = (host as HTMLElement).shadowRoot
  if (!root) return false
  const button =
    root.querySelector('button.click-target')
    ?? root.querySelector('.leo-dropdown button')
  if (button instanceof HTMLElement) {
    button.click()
    return true
  }
  return false
}

/**
 * On iOS, Leo custom elements (and some in-app links) can require two taps:
 * first tap focuses, second activates. This hook adds a document-level touchend
 * (capture) listener that triggers click immediately on those elements so one
 * tap activates. Only runs on iOS (iPhone, iPad, iPod); not on desktop or
 * Android.
 */
export function useIOSLeoOneTapFix(): void {
  React.useEffect(() => {
    if (typeof document === 'undefined' || !isIOS()) return
    const handleTouchEnd = (e: TouchEvent) => {
      const path = e.composedPath() as Node[]
      for (const node of path) {
        if (node instanceof Element) {
          const tag = node.tagName?.toLowerCase() ?? ''
          if (LEO_INTERACTIVE_TAGS.has(tag)) {
            e.preventDefault()
            ;(node as HTMLElement).click()
            return
          }
          // Dropdown: tap may land on host or content; open via inner button
          if (tag === 'leo-dropdown' && clickLeoDropdownTrigger(node)) {
            e.preventDefault()
            return
          }
          // Nav item: touch may land on a child; find the containing link
          const navAnchor = (node as Element).closest?.(IN_APP_NAV_SELECTOR)
          if (navAnchor) {
            e.preventDefault()
            ;(navAnchor as HTMLElement).click()
            return
          }
        }
      }
    }
    document.addEventListener('touchend', handleTouchEnd, { capture: true })
    return () =>
      document.removeEventListener('touchend', handleTouchEnd, {
        capture: true,
      })
  }, [])
}
