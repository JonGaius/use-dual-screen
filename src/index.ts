import { useSyncExternalStore } from 'react'

/**
 * use-dual-screen — know when your page spans a foldable or dual-screen device
 * (Surface Duo, Galaxy Fold/Flip, Pixel Fold…) and where the hinge is.
 *
 * Detection, from the most recent to the oldest:
 *   1. Viewport Segments API      window.viewport.segments
 *   2. legacy Window Segments API window.getWindowSegments()   (early Surface Duo browsers)
 *   3. media queries              (horizontal|vertical-viewport-segments: 2)
 *                                 (screen-spanning: single-fold-vertical|horizontal)  (legacy)
 */

export type Spanning = 'none' | 'side-by-side' | 'stacked'

export type Segment = { x: number; y: number; width: number; height: number }

export type DualScreen = {
  /** "side-by-side": two screens left / right (vertical hinge) · "stacked": top / bottom */
  spanning: Spanning
  isDual: boolean
  /** one rectangle per screen, in CSS pixels, in reading order */
  segments: Segment[]
  /** the gap between the two screens (the hinge), null on a single screen */
  hinge: Segment | null
}

type ViewportWithSegments = { segments?: ArrayLike<DOMRectReadOnly> | null }
type LegacyWindow = Window & {
  viewport?: ViewportWithSegments
  getWindowSegments?: () => DOMRectReadOnly[]
}

const SINGLE: DualScreen = { spanning: 'none', isDual: false, segments: [], hinge: null }
const isBrowser = typeof window !== 'undefined'

const QUERIES = {
  sideBySide: '(horizontal-viewport-segments: 2), (screen-spanning: single-fold-vertical)',
  stacked: '(vertical-viewport-segments: 2), (screen-spanning: single-fold-horizontal)',
}

function toSegment(r: DOMRectReadOnly): Segment {
  return { x: r.x ?? r.left, y: r.y ?? r.top, width: r.width, height: r.height }
}

function readSegments(): Segment[] {
  const w = window as LegacyWindow
  const modern = w.viewport?.segments
  if (modern && modern.length) return Array.from(modern, toSegment)
  if (typeof w.getWindowSegments === 'function') {
    try {
      return w.getWindowSegments().map(toSegment)
    } catch {
      /* ignore */
    }
  }
  return []
}

function hingeBetween(a: Segment, b: Segment, spanning: Spanning): Segment {
  return spanning === 'side-by-side'
    ? { x: a.x + a.width, y: a.y, width: Math.max(0, b.x - (a.x + a.width)), height: a.height }
    : { x: a.x, y: a.y + a.height, width: a.width, height: Math.max(0, b.y - (a.y + a.height)) }
}

/** read the current state once (no React needed) */
export function getDualScreen(): DualScreen {
  if (!isBrowser) return SINGLE
  const segments = readSegments()
  let spanning: Spanning = 'none'
  if (segments.length === 2) {
    spanning = Math.abs(segments[0].y - segments[1].y) < 1 ? 'side-by-side' : 'stacked'
  } else if (matchMedia(QUERIES.sideBySide).matches) {
    spanning = 'side-by-side'
  } else if (matchMedia(QUERIES.stacked).matches) {
    spanning = 'stacked'
  }
  if (spanning === 'none') return SINGLE
  // media queries alone: approximate the two halves of the viewport
  const segs = segments.length === 2 ? segments : halves(spanning)
  return { spanning, isDual: true, segments: segs, hinge: hingeBetween(segs[0], segs[1], spanning) }
}

function halves(spanning: Spanning): Segment[] {
  const W = innerWidth
  const H = innerHeight
  return spanning === 'side-by-side'
    ? [
        { x: 0, y: 0, width: W / 2, height: H },
        { x: W / 2, y: 0, width: W / 2, height: H },
      ]
    : [
        { x: 0, y: 0, width: W, height: H / 2 },
        { x: 0, y: H / 2, width: W, height: H / 2 },
      ]
}

// ───────── store: one snapshot shared by every hook call
let snapshot: DualScreen = SINGLE
let key = ''
const listeners = new Set<() => void>()

function refresh() {
  const next = getDualScreen()
  const k = JSON.stringify(next)
  if (k === key) return
  key = k
  snapshot = next
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  if (listeners.size === 0 && isBrowser) {
    refresh()
    addEventListener('resize', refresh)
    Object.values(QUERIES).forEach((q) => matchMedia(q).addEventListener('change', refresh))
  }
  listeners.add(l)
  return () => {
    listeners.delete(l)
    if (listeners.size === 0 && isBrowser) {
      removeEventListener('resize', refresh)
      Object.values(QUERIES).forEach((q) => matchMedia(q).removeEventListener('change', refresh))
    }
  }
}

function getSnapshot() {
  if (!key && isBrowser) refresh()
  return snapshot
}

/** live dual-screen state; re-renders when the device is folded, rotated or spanned */
export function useDualScreen(): DualScreen {
  return useSyncExternalStore(subscribe, getSnapshot, () => SINGLE)
}

/** the rectangle of one screen (0 = left/top, 1 = right/bottom), or null on a single screen */
export function useSegment(index: 0 | 1): Segment | null {
  return useDualScreen().segments[index] ?? null
}
