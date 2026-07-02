import { $, $$, defaults, customElement, ElementAttributes, type JSX, HtmlClass } from 'woby'
import { tw } from '@woby/styled'
import './input.css'

const defDialogTitle = () => ({
	cls: $('', HtmlClass),
	class: $('', HtmlClass),
	children: $<JSX.Child>(undefined),
})

const defDialogContent = () => ({
	cls: $('', HtmlClass),
	class: $('', HtmlClass),
	children: $<JSX.Child>(undefined),
})

const defDialogContentText = () => ({
	cls: $('', HtmlClass),
	class: $('', HtmlClass),
	children: $<JSX.Child>(undefined),
})

const defDialogActions = () => ({
	cls: $('', HtmlClass),
	class: $('', HtmlClass),
	children: $<JSX.Child>(undefined),
})

export const DialogTitle = defaults(defDialogTitle, (props) => {
	const { cls, class: className, children } = props

	return (
		<h2 class={[
			() => ($$(cls) as string) || 'font-medium text-xl leading-[1.6] tracking-[0.0075em] flex-[0_0_auto] m-0 px-6 py-4',
			$$(className) as string,
		]}>
			{children}
		</h2>
	)
})

export const DialogContent = defaults(defDialogContent, (props) => {
	const { cls, class: className, children } = props

	return (
		<div class={[
			() => ($$(cls) as string) || 'flex-auto overflow-y-auto m-0 pt-0 px-6 py-5',
			$$(className) as string,
		]}>
			{children}
		</div>
	)
})

export const DialogContentText = defaults(defDialogContentText, (props) => {
	const { cls, class: className, children } = props

	return (
		<p class={[
			() => ($$(cls) as string) || 'font-normal text-base leading-normal tracking-[0.00938em] text-[rgba(0,0,0,0.6)] m-0',
			$$(className) as string,
		]}>
			{children}
		</p>
	)
})

export const DialogActions = defaults(defDialogActions, (props) => {
	const { cls, class: className, children } = props

	return (
		<div class={[
			() => ($$(cls) as string) || 'flex items-center justify-end flex-[0_0_auto] p-2',
			$$(className) as string,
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
