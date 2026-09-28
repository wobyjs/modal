/**
 * `document.elementFromPoint` stops at the shadow host: content inside an open
 * shadow root is reported as the host element (retargeting). An occlusion probe
 * wants the element actually painted at the point, so this descends through
 * every open shadow root at the coordinates and returns the innermost element.
 * Closed roots are opaque (`.shadowRoot` is `null`) and stop the walk, exactly
 * as they stop the plain DOM call.
 *
 * @module deepElementFromPoint
 */
export const deepElementFromPoint = (x: number, y: number): Element | null => {
	if (typeof document === 'undefined') return null
	let el = document.elementFromPoint(x, y)
	const seen = new Set<Element>()
	while (el && el.shadowRoot && !seen.has(el)) {
		seen.add(el)
		el = el.shadowRoot.elementFromPoint(x, y) ?? el
	}
	return el
}
