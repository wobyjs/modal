import { $, $$, defaults, customElement, ElementAttributes, type JSX, ObservableMaybe, HtmlClass } from 'woby'
import { use } from '@woby/use'
import { tw } from '@woby/styled'
import './input.css'

const defDialogTitle = () => ({
	cls: $('', HtmlClass) as ObservableMaybe<string>,
	class: $('', HtmlClass) as ObservableMaybe<string>,
	children: $<JSX.Child>(undefined) as ObservableMaybe<JSX.Child>,
})

const defDialogContent = () => ({
	cls: $('', HtmlClass) as ObservableMaybe<string>,
	class: $('', HtmlClass) as ObservableMaybe<string>,
	children: $<JSX.Child>(undefined) as ObservableMaybe<JSX.Child>,
})

const defDialogContentText = () => ({
	cls: $('', HtmlClass) as ObservableMaybe<string>,
	class: $('', HtmlClass) as ObservableMaybe<string>,
	children: $<JSX.Child>(undefined) as ObservableMaybe<JSX.Child>,
})

const defDialogActions = () => ({
	cls: $('', HtmlClass) as ObservableMaybe<string>,
	class: $('', HtmlClass) as ObservableMaybe<string>,
	children: $<JSX.Child>(undefined) as ObservableMaybe<JSX.Child>,
})

export const DialogTitle = defaults(defDialogTitle, (props) => {
	const { cls, class: className, children } = props
	const clsVal = use(cls)
	const classNameVal = use(className)

	return (
		<h2 class={[
			() => $$(clsVal) ?? 'font-medium text-xl leading-[1.6] tracking-[0.0075em] flex-[0_0_auto] m-0 px-6 py-4',
			$$(classNameVal),
		]}>
			{children}
		</h2>
	)
})

export const DialogContent = defaults(defDialogContent, (props) => {
	const { cls, class: className, children } = props
	const clsVal = use(cls)
	const classNameVal = use(className)

	return (
		<div class={[
			() => $$(clsVal) ?? 'flex-auto overflow-y-auto m-0 pt-0 px-6 py-5',
			$$(classNameVal),
		]}>
			{children}
		</div>
	)
})

export const DialogContentText = defaults(defDialogContentText, (props) => {
	const { cls, class: className, children } = props
	const clsVal = use(cls)
	const classNameVal = use(className)

	return (
		<p class={[
			() => $$(clsVal) ?? 'font-normal text-base leading-normal tracking-[0.00938em] text-[rgba(0,0,0,0.6)] m-0',
			$$(classNameVal),
		]}>
			{children}
		</p>
	)
})

export const DialogActions = defaults(defDialogActions, (props) => {
	const { cls, class: className, children } = props
	const clsVal = use(cls)
	const classNameVal = use(className)

	return (
		<div class={[
			() => $$(clsVal) ?? 'flex items-center justify-end flex-[0_0_auto] p-2',
			$$(classNameVal),
		]}>
			{children}
		</div>
	)
})

// Register custom elements
customElement('wodal-dialog-title', DialogTitle)
customElement('wodal-dialog-content', DialogContent)
customElement('wodal-dialog-content-text', DialogContentText)
customElement('wodal-dialog-actions', DialogActions)

// Augment JSX namespace
declare module 'woby' {
	namespace JSX {
		interface IntrinsicElements {
			'wodal-dialog-title': ElementAttributes<typeof DialogTitle>
			'wodal-dialog-content': ElementAttributes<typeof DialogContent>
			'wodal-dialog-content-text': ElementAttributes<typeof DialogContentText>
			'wodal-dialog-actions': ElementAttributes<typeof DialogActions>
		}
	}
}