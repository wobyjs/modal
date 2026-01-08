import { $, $$, useEffect, useMemo, type JSX, ObservableMaybe, HtmlBoolean, HtmlString, HtmlNumber, HtmlClass } from "woby"
import { customElement, defaults, ElementAttributes } from 'woby'

export * from "./DialogTitle"

const IN_BROWSER = typeof window !== "undefined"
const UA = IN_BROWSER && window.navigator.userAgent.toLowerCase()
const IS_IE_9 = UA && UA.indexOf("msie 9.0") > 0

// Define default props function for custom element with proper HTML attribute handling
const def = () => (
	{
		draggable: $(true, HtmlBoolean) as ObservableMaybe<boolean> | undefined,
		visible: $(false, HtmlBoolean) as ObservableMaybe<boolean> | undefined,
		mask: $(false, HtmlBoolean) as ObservableMaybe<boolean> | undefined,
		closeOnEsc: $(false, HtmlBoolean) as ObservableMaybe<boolean> | undefined,
		closeMaskOnClick: $(true, HtmlBoolean) as ObservableMaybe<boolean> | undefined,
		showCloseButton: $(true, HtmlBoolean) as ObservableMaybe<boolean> | undefined,
		animation: $("zoom", HtmlString) as ObservableMaybe<string> | undefined,
		enterAnimation: $("", HtmlString) as ObservableMaybe<string> | undefined,
		leaveAnimation: $("", HtmlString) as ObservableMaybe<string> | undefined,
		duration: $(300, HtmlNumber) as ObservableMaybe<number> | undefined,
		widthPercentage: $("w-[50%]", HtmlString) as ObservableMaybe<string> | undefined,
		onClose: $<((event: any, reason: "backdropClick" | "escapeKeyDown" | "committed") => void) | undefined>(undefined) as ObservableMaybe<Function> | undefined,
		onAnimationEnd: $<(() => void) | undefined>(undefined),
		onKeyDown: $<(() => void) | undefined>(undefined) as ObservableMaybe<Function> | undefined,
		id: $("", HtmlString) as ObservableMaybe<string> | undefined,
		class: $("h-[25%]", HtmlClass) as ObservableMaybe<string> | undefined,
		animationType: $("", HtmlString) as ObservableMaybe<string> | undefined,
		// children: $<JSX.Child>(undefined) as ObservableMaybe<JSX.Child> | undefined,
	}
) as ReturnType<typeof def> & JSX.HTMLAttributes<HTMLDivElement>

// export type WodalProps = ReturnType<typeof def>

// type ModalDialogProps = WodalProps & {
// 	animationType?: ObservableMaybe<string>
// } & JSX.HTMLAttributes<HTMLDivElement>

const ModalDialog = defaults(def, (props) => {
	const { draggable, showCloseButton, onClose, duration, id, animationType, children, class: className, widthPercentage, class: cls } = props

	const animation = useMemo(() => ($$(animationType) === "enter" ? $$(props.enterAnimation) : $$(props.leaveAnimation)) || $$(props.animation))

	const CloseButton = $$(showCloseButton) ? (
		<button
			className={"absolute cursor-pointer w-4 h-4 right-8 top-4 [&.svg]:hover:bg-red"}
			onClick={(e) => {
				const onCloseFn = $$(onClose)
				if (onCloseFn) {
					onCloseFn(e, "committed")
				}
			}}
			onKeyPress={(event) => {
				const onCloseFn = $$(onClose)
				if (onCloseFn && event.which === 13) {
					onCloseFn(event, "committed")
				}
			}}
			tabIndex={0}
		>
			<svg
				className="w-4 h-4"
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
			className={[
				`fixed z-[101] h-[60%] bg-[#fff] shadow-[0_1px_3px_rgba(0,0,0,0.2)] m-auto p-[15px] rounded-[3px] inset-0 focus:outline-none`,
				() => `vodal-${$$(animation)}-${$$(animationType)}`, $$(className), $$(cls),
				$$(widthPercentage) ?? "w-[50%]"
			]}
			id={id} // Pass the observable directly, Woby will handle HTML attribute conversion
			ref={ref}
			onMouseDown={onMouseDown}
		>
			{children}
			{CloseButton}
		</div>
	)
})

export const Wodal = defaults(def, (props): JSX.Element => {
	const newProps = {
		...def(),
		...props,
	}

	const { visible, mask, closeMaskOnClick, onClose } = newProps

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
			className="w-screen h-screen z-[100] absolute bg-[rgba(0,0,0,0.3)] left-0 top-0"
			onClick={(e) => {
				const closeMaskOnClickVal = $$(closeMaskOnClick)
				const onCloseFn = $$(onClose)
				if (closeMaskOnClickVal && onCloseFn) {
					onCloseFn(e, "backdropClick")
				}
			}}
		/>
	) : null)

	return () => ($$(isShow) ?
		<div
			className={["w-fit h-fit z-[100] left-0 top-0 fixed ", () => ($$(isShow) ? "" : "hidden")]}
		>
			{Mask}
			<ModalDialog
				{...{
					animationType,
					...newProps,
				}}
			/>
		</div> : null
	)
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