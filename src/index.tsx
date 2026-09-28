import { $, $$, useEffect, useMemo, type JSX, ObservableMaybe, HtmlBoolean, HtmlString, HtmlNumber, HtmlClass } from "woby"
import { customElement, defaults, ElementAttributes, useCleanup } from 'woby'
import { escalateAboveOcclusion } from './escalateAboveOcclusion'

export * from "./DialogTitle"
export * from './composedParent'
export * from './deepElementFromPoint'
export * from './escalateAboveOcclusion'

const def = () => ({
	draggable: $(true, HtmlBoolean),
	visible: $(false, HtmlBoolean),
	mask: $(false, HtmlBoolean),
	closeOnEsc: $(false, HtmlBoolean),
	closeMaskOnClick: $(true, HtmlBoolean),
	showCloseButton: $(true, HtmlBoolean),
	animation: $("zoom", HtmlString),
	enterAnimation: $("", HtmlString),
	leaveAnimation: $("", HtmlString),
	duration: $(300, HtmlNumber),
	onClose: undefined as ((event: MouseEvent | KeyboardEvent, reason: "backdropClick" | "escapeKeyDown" | "committed") => void) | undefined,
	onAnimationEnd: undefined as (() => void) | undefined,
	onKeyDown: undefined as (() => void) | undefined,
	animationType: $("", HtmlString),
	cls: $('', HtmlClass),
	class: $('', HtmlClass),
	children: $<JSX.Child>(undefined),
})

const ModalDialog = defaults(def, (props) => {
	const { draggable, showCloseButton, duration, animationType, children, class: className, cls } = props

	const animation = useMemo(() => ($$(animationType) === "enter" ? $$(props.enterAnimation) : $$(props.leaveAnimation)) || $$(props.animation))

	const CloseButton = $$(showCloseButton) ? (
		<button
			class={"absolute cursor-pointer w-4 h-4 right-8 top-4 [&.svg]:hover:bg-red"}
			onClick={(e: MouseEvent) => {
				e.stopPropagation()
				if (typeof props.onClose === 'function') {
					props.onClose(e, "committed")
				}
			}}
			onKeyPress={(event: KeyboardEvent) => {
				if (typeof props.onClose === 'function' && event.which === 13) {
					props.onClose(event, "committed")
				}
			}}
			tabIndex={0}
		>
			<svg
				class="w-4 h-4"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth={2}
					d="M6 18L18 6M6 6l12 12"
				/>
			</svg>
		</button>
	) : null

	const dragging = $(false)
	const ref = $<HTMLElement>()
	const relativeCursorPos = $<{ x: number; y: number }>(null)
	const animationFrame = $<number>()
	const style = useMemo(() => ({
		animationDuration: $$(duration) + "ms",
	}))

	useEffect(() => {
		if (!$$(draggable)) {
			return
		}

		if ($$(dragging)) {
			document.addEventListener("mousemove", onMouseMove)
			document.addEventListener("mouseup", onMouseUp)
		}
		else {
			document.removeEventListener("mousemove", onMouseMove)
			document.removeEventListener("mouseup", onMouseUp)
		}
	})

	const onMouseDown = (e: MouseEvent) => {
		// only left mouse button
		if (e.button !== 0) return
		const relativePos = {
			x: e.clientX,
			y: e.clientY,
		}

		dragging(true)
		relativeCursorPos(relativePos)
	}

	const onMouseUp = (_e: MouseEvent) => {
		dragging(false)
	}

	const onMouseMove = (e: MouseEvent) => {
		if (!$$(dragging)) return
		const pos = {
			x: e.clientX - $$(relativeCursorPos).x,
			y: e.clientY - $$(relativeCursorPos).y,
		}

		cancelAnimationFrame($$(animationFrame))
		animationFrame(requestAnimationFrame(() => {
			$$(ref).style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
		}))

		e.stopPropagation()
		e.preventDefault()
	}

	const modalClass = useMemo(() => {
		const clsVal = $$(cls)
		const base = (clsVal && (clsVal as string).length) ? clsVal as string : `fixed z-[101] h-[60%] bg-[#fff] shadow-[0_1px_3px_rgba(0,0,0,0.2)] m-auto p-[15px] rounded-[3px] inset-0 focus:outline-none`
		return `${base} vodal-${$$(animation)}-${$$(animationType)} ${$$(className) ?? ''}`
	})

	return (
		<div
			style={style}
			class={modalClass}
			ref={ref}
			onMouseDown={onMouseDown}
		>
			{children}
			{CloseButton}
		</div>
	)
})

export const Wodal = defaults(def, (props): JSX.Element => {
	console.log('[Wodal] RENDER called, visible=', $$(props.visible))
	const { visible, mask, closeMaskOnClick } = props

	const isShow = $(false)
	const animationType = $("leave")

	// Self-aware stacking: once the content has mounted and been laid out, probe
	// whether something from outside is painted over the dialog and, if so, lift
	// the shadow hosts on its composed ancestry (see escalateAboveOcclusion).
	const rootRef = $<HTMLElement>()
	let restoreStacking: (() => void) | null = null
	let probeFrame = 0

	const restoreEscalation = () => {
		if (probeFrame) cancelAnimationFrame(probeFrame)
		probeFrame = 0
		restoreStacking?.()
		restoreStacking = null
	}

	const scheduleEscalation = () => {
		// Already probed (or probing) for this open — the effect re-runs enter()
		// when isShow flips, and escalating twice would stack saved states.
		if (probeFrame || restoreStacking) return
		if (typeof requestAnimationFrame === 'undefined') return
		probeFrame = requestAnimationFrame(() => {
			probeFrame = 0
			const root = $$(rootRef)
			if (!root || !$$(isShow)) return
			// The wrapper is a zero-size fixed box; probe the dialog panel (its last child).
			restoreStacking = escalateAboveOcclusion(root, root.lastElementChild ?? root)
		})
	}

	useCleanup(restoreEscalation)

	const enter = () => {
		isShow(true)
		animationType("enter")
		scheduleEscalation()
	}

	const leave = () => {
		animationType("leave")
		setTimeout(() => {
			isShow(false)
			// Restore only once the leave animation is over, so the closing dialog
			// is not dropped back under the cover mid-animation.
			restoreEscalation()
		}, $$(props.duration))
	}

	useEffect(() => {
		console.log('[Wodal] useEffect fired, visible=', $$(visible), 'isShow=', $$(isShow))
		if ($$(visible)) {
			console.log('[Wodal] calling enter()')
			enter()
		} else if (!$$(visible) && $$(isShow)) {
			console.log('[Wodal] calling leave()')
			leave()
		}
	})

	const Mask = useMemo(() => $$(mask) ? (
		<div
			class="w-screen h-screen z-[100] absolute bg-[rgba(0,0,0,0.3)] left-0 top-0"
			onClick={(e: MouseEvent) => {
				e.stopPropagation()
				if ($$(closeMaskOnClick) && typeof props.onClose === 'function') {
					props.onClose(e, "backdropClick")
				}
			}}
		/>
	) : null)

	const content = useMemo(() => $$(isShow) ?
			<div
				ref={rootRef}
				class={["w-fit h-fit z-[100] left-0 top-0 fixed ", () => ($$(isShow) ? "" : "hidden")]}
			>
				{Mask}
				<ModalDialog
					{...props}
					animationType={animationType}
				/>
			</div> : null
	)
	return content
})

// Register as a custom element
customElement('wodal-modal', Wodal)

// Augment JSX namespace for better TypeScript support
declare module 'woby' {
	namespace JSX {
		interface IntrinsicElements {
			/**
			 * Wodal modal custom element
			 *
			 * A customizable modal dialog component that can be used in both JSX and HTML.
			 *
			 * The ElementAttributes<typeof Wodal> type automatically includes:
			 * - All HTML attributes
			 * - Component-specific props from WodalProps
			 * - Style properties via the style-* pattern (style$font-size in HTML, style-font-size in JSX)
			 * - Nested properties via the nested-* pattern (not applicable for this component)
			 */
			'wodal-modal': ElementAttributes<typeof Wodal>
		}
	}
}
