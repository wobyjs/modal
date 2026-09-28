/**
 * Shadow-piercing ancestor walk.
 *
 * `Node.parentNode` stops dead at a shadow root, and `Element.closest()` /
 * `Node.contains()` never leave the tree they start in. A dialog rendered inside
 * a custom element's shadow root therefore cannot see — by plain DOM calls — the
 * page-level ancestors whose stacking contexts decide whether it is painted on
 * top. These helpers climb the composed (flattened) tree instead.
 *
 * @module composedParent
 */

/**
 * The composed-tree parent of `node`:
 * - a slotted light-DOM node climbs to the `<slot>` it is assigned to (its
 *   flat-tree parent — where it is actually rendered);
 * - a node whose `parentNode` is a `ShadowRoot` steps out to that root's `.host`;
 * - otherwise the plain `parentNode`.
 *
 * Returns `null` at the top of the tree (the `Document`, or a detached subtree).
 */
export const composedParent = (node: Node | null | undefined): Node | null => {
	if (!node) return null
	const slot = (node as Element | Text).assignedSlot
	if (slot) return slot
	const parent = node.parentNode
	if (!parent) return null
	if (typeof ShadowRoot !== 'undefined' && parent instanceof ShadowRoot) return parent.host
	return parent
}

/**
 * `Element.closest()` across shadow boundaries: the nearest composed-tree
 * ancestor-or-self element of `node` matching `selector`, or `null`.
 */
export const composedClosest = (node: Node | null | undefined, selector: string): Element | null => {
	for (let n: Node | null = node ?? null; n; n = composedParent(n))
		if (n.nodeType === 1 && (n as Element).matches(selector)) return n as Element
	return null
}

/**
 * `Node.contains()` across shadow boundaries: whether `node` is `ancestor` or
 * sits anywhere below it in the composed tree.
 */
export const composedContains = (ancestor: Node | null | undefined, node: Node | null | undefined): boolean => {
	if (!ancestor) return false
	for (let n: Node | null = node ?? null; n; n = composedParent(n))
		if (n === ancestor) return true
	return false
}
