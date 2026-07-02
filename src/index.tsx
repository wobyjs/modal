import { $, $$, useEffect, useMemo, type JSX, ObservableMaybe, HtmlBoolean, HtmlString, HtmlNumber, HtmlClass } from "woby"
import { customElement, defaults, ElementAttributes } from 'woby'

export * from "./DialogTitle"

const IN_BROWSER = typeof window !== "undefined"
const UA = IN_BROWSER && window?.navigator?.userAgent?.toLowerCase()
const IS_IE_9 = UA && UA.indexOf("msie 9.0") > 0

// Define default props function for custom element with proper HTML attribute handling
const def = () => ({
	draggable: $(true, HtmlBoolean) as ObservableMaybe<boolean>,
	visible: $(false, HtmlBoolean) as ObservableMaybe<boolean>,
	mask: $(false, HtmlBoolean) as ObservableMaybe<boolean>,
	closeOnEsc: $(false, HtmlBoolean) as ObservableMaybe<boolean>,
	closeMaskOnClick: $(true, HtmlBoolean) as ObservableMaybe<boolean>,
	showCloseButton: $(true, HtmlBoolean) as ObservableMaybe<boolean>,
	animation: $("zoom", HtmlString) as ObservableMaybe<string>,
	enterAnimation: $("", HtmlString) as ObservableMaybe<string>,
	leaveAnimation: $("", HtmlString) as ObservableMaybe<string>,
	duration: $(300, HtmlNumber) as ObservableMaybe<number>,
	onClose: undefined as ((event: any, reason: "backdropClick" | "escapeKeyDown" | "committed") => void) | undefined,
	onAnimationEnd: undefined as (() => void) | undefined,
	onKeyDown: undefined as (() => void) | undefined,
	animationType: $("", HtmlString) as ObservableMaybe<string>,
	cls: $('', HtmlClass) as ObservableMaybe<string>,
	class: $('', HtmlClass) as ObservableMaybe<string>,
	children: $<JSX.Child>(undefined) as ObservableMaybe<JSX.Child>,
})

// export type WodalProps = ReturnType<typeof def>

// type ModalDialogProps = WodalProps & {
// 	animationType?: ObservableMaybe<string>
// } & JSX.HTMLAttributes<HTMLDivElement>

const ModalDialog = defaults(def, (props) => {
	const { draggable, showCloseButton, duration, animationType, children, class: className, cls } = props

	const animation = useMemo(() => ($$(animationType) === "enter" ? $$(props.enterAnimation) : $$(props.leaveAnimation)) || $$(props.animation))

	const CloseButton = $$(showCloseButton) ? (
		<button
			class={"absolute cursor-pointer w-4 h-4 right-8 top-4 [&.svg]:hover:bg-red"}
			onClick={(e) => {
				e.stopPropagation()
				if (typeof props.onClose === 'function') {
					props.onClose(e, "committed")
				}
			}}
			onKeyPress={(event) => {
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

	const onMouseDown = (e) => {
		// only left mouse button
		if (e.button !== 0) return
		const relativePos = {
			x: e.clientX,
			y: e.clientY,
		}

		dragging(true)
		relativeCursorPos(relativePos)
	}

	const onMouseUp = (e) => {
		dragging(false)
	}

	const onMouseMove = (e) => {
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

	return (
		<div
			style={style}
			class={[
				() => $$(cls) && $$(cls).length ? $$(cls) : `fixed z-[101] h-[60%] bg-[#fff] shadow-[0_1px_3px_rgba(0,0,0,0.2)] m-auto p-[15px] rounded-[3px] inset-0 focus:outline-none`,
				() => `vodal-${$$(animation)}-${$$(animationType)}`,
				$$(className),
			]}
			ref={ref}
			onMouseDown={onMouseDown}
		>
			{children}
			{CloseButton}
		</div>
	)
})

export const Wodal = defaults(def, (props): JSX.Element => {
	const { visible, mask, closeMaskOnClick } = props

	const isShow = $(false)
	const animationType = $("leave")

	const enter = () => {
		isShow(true)
		animationType("enter")
	}

	const leave = () => {
		isShow(false)
		animationType(IS_IE_9 ? "leave" : "leave")
	}

	useEffect(() => {
		if ($$(visible)) {
			enter()
		} else if (!$$(visible) && $$(isShow)) {
			leave()
		}
	})

	const Mask = useMemo(() => $$(mask) ? (
		<div
			class="w-screen h-screen z-[100] absolute bg-[rgba(0,0,0,0.3)] left-0 top-0"
			onClick={(e) => {
				e.stopPropagation()
				const closeMaskOnClickValue = $(closeMaskOnClick)
				if (closeMaskOnClickValue && typeof props.onClose === 'function') {
					props.onClose(e, "backdropClick")
				}
			}}
		/>
	) : null)

	const content = useMemo(() => $$(isShow) ?
			<div
				class={["w-fit h-fit z-[100] left-0 top-0 fixed ", () => ($$(isShow) ? "" : "hidden")]}
			>
				{Mask}
				<ModalDialog
					animationType={animationType}
					{...props}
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
