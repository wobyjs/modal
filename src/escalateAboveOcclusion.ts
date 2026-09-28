/**
 * Self-aware stacking for dialogs.
 *
 * A dialog that hardcodes a z-index assumes nothing is stacked above it. That
 * breaks as soon as a host page puts the dialog inside a stacking context that
 * something else is later stacked over: the dialog's own z-index only competes
 * *within* its context, so a sibling of that context paints over it regardless.
 *
 * `escalateAboveOcclusion` is called by the dialog itself, after it is shown:
 *
 * 1. **Probe** the centre of `probe`'s rect with a shadow-piercing hit-test. If
 *    the painted element there is `root` or composed-contained within it, the
 *    dialog is not covered: nothing changes and a no-op restore is returned.
 * 2. **Walk** `root`'s composed ancestry; every shadow boundary crossed (a
 *    `ShadowRoot` stepped out to its `.host`) records that host as a target.
 *    Stops at `document.documentElement`.
 * 3. **Escalate** each target: save its inline `position`/`zIndex`, set
 *    `position: relative` if its computed position is `static`, and
 *    `zIndex: 2147483647`.
 * 4. **Return a restore closure** putting every saved inline value back.
 *
 * Only elements on the dialog's own composed ancestry are ever touched, and
 * only when the probe reports it covered.
 *
 * @module escalateAboveOcclusion
 */
import { composedContains } from './composedParent'
import { deepElementFromPoint } from './deepElementFromPoint'

/** Int32 max — the fixed "on top of everything" convention. */
export const ESCALATED_Z_INDEX = '2147483647'

const noop = () => { }

/**
 * Probe whether `root` is painted at the centre of `probe` (default `root`);
 * if it is covered, lift every shadow host on its composed ancestry to the top
 * of its stacking context. Returns a closure undoing exactly what was changed.
 *
 * Must run after the shown styles have been applied to layout (e.g. inside a
 * `requestAnimationFrame` after mount), otherwise the rect is not real.
 */
export const escalateAboveOcclusion = (root: Element | null | undefined, probe: Element | null | undefined = root): (() => void) => {
	if (!root || !probe || typeof document === 'undefined' || !root.isConnected) return noop

	// 1. Probe
	const rect = probe.getBoundingClientRect()
	if (rect.width <= 0 || rect.height <= 0) return noop
	const x = rect.left + rect.width / 2
	const y = rect.top + rect.height / 2
	const hit = deepElementFromPoint(x, y)
	if (!hit || composedContains(root, hit)) return noop

	// 2. Walk
	const docEl = document.documentElement
	const targets: HTMLElement[] = []
	let node: Node | null = root
	while (node && node !== docEl) {
		const parent: Node | null = node.parentNode
		if (!parent) break
		if (parent instanceof ShadowRoot) {
			const host = parent.host
			if (host === docEl) break
			if (host instanceof HTMLElement) targets.push(host)
			node = host
		}
		else node = (node as Element | Text).assignedSlot ?? parent
	}
	if (!targets.length) return noop

	// 3. Escalate
	const saved = targets.map(el => ({ el, position: el.style.position, zIndex: el.style.zIndex }))
	for (const { el } of saved) {
		if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
		el.style.zIndex = ESCALATED_Z_INDEX
	}

	// 4. Restore
	let restored = false
	return () => {
		if (restored) return
		restored = true
		for (const { el, position, zIndex } of saved) {
			el.style.position = position
			el.style.zIndex = zIndex
		}
	}
}
