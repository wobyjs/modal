import { $, $$, render, type JSX } from 'woby'
import { Wodal } from '../src/index'
import { getInnerHTML, minimiseHtml, registerTestObservable, TestSnapshots } from './util'

// Register test observables
const testVisible = $(false)
const testAnimation = $('zoom')
registerTestObservable('testVisible', testVisible)
registerTestObservable('testAnimation', testAnimation)

// Test configuration for Wodal
(Wodal as any).test = {
	static: false,
	enable: () => true,
	compareActualValues: true,
	expect: () => {
		// For invisible modal, expect empty output
		if (!$$(testVisible)) {
			return ''
		}
		// For visible modal, expect the modal container
		return '<div class="z-[100] fixed left-[var(--vv-x,0px)] top-[var(--vv-y,0px)] w-[var(--vv-w,100%)] h-[var(--vv-h,100%)] [transform:translateZ(0)] "><div class="fixed z-[101] h-[60%] bg-[#fff] shadow-[0_1px_3px_rgba(0,0,0,0.2)] m-auto p-[15px] rounded-[3px] inset-0 focus:outline-none vodal-zoom-enter"></div></div>'
	}
}

// Test 1: Basic TSX render test
const BasicTest = () => {
	return (
		<div>
			<h3>Test 1: Basic Wodal (invisible)</h3>
			<Wodal visible={testVisible} animation={testAnimation}>
				<div>Modal Content</div>
			</Wodal>
		</div>
	)
}

// Test 2: Visible modal test
const VisibleTest = () => {
	const visible = $(true)
	registerTestObservable('visibleTest', visible)

	return (
		<div>
			<h3>Test 2: Visible Wodal</h3>
			<Wodal visible={visible} animation="fade">
				<div>Visible Modal Content</div>
			</Wodal>
		</div>
	)
}

// Test 3: CustomElement test
const CustomElementTest = () => {
	return (
		<div>
			<h3>Test 3: CustomElement wodalc-modal</h3>
			<wodal-modal id="test-modal" visible="true" animation="slideLeft">
				<div>Custom Element Modal</div>
			</wodal-modal>
		</div>
	)
}

// Test 4: Attribute reactivity test
const AttributeReactivityTest = () => {
	const elementRef = $<HTMLElement>()
	const visible = $(false)
	const animation = $('zoom')
	registerTestObservable('attrReactivityVisible', visible)
	registerTestObservable('attrReactivityAnimation', animation)

	const toggleVisible = () => {
		visible(!$$(visible))
	}

	const changeAnimation = () => {
		const animations = ['zoom', 'fade', 'slideLeft', 'slideRight', 'flip']
		const currentIdx = animations.indexOf($$(animation))
		const nextIdx = (currentIdx + 1) % animations.length
		animation(animations[nextIdx])
	}

	return (
		<div>
			<h3>Test 4: Attribute Reactivity</h3>
			<button id="toggle-btn" onClick={toggleVisible}>Toggle Visible</button>
			<button id="animation-btn" onClick={changeAnimation}>Change Animation</button>
			<wodal-modal
				ref={elementRef}
				id="reactive-modal"
				visible={visible}
				animation={animation}
			>
				<div>Reactive Modal Content</div>
			</wodal-modal>
		</div>
	)
}

// Test 5: cls/class contract test
const ClassContractTest = () => {
	return (
		<div>
			<h3>Test 5: cls/class Contract</h3>
			<Wodal
				visible={true}
				cls="custom-override-class"
				class="additional-class"
			>
				<div>Custom Styled Modal</div>
			</Wodal>
		</div>
	)
}

// Test 6: Mask and close behavior test
const MaskCloseTest = () => {
	const visible = $(true)
	const onClose = (e, reason) => {
		console.log(`Modal closed: ${reason}`)
		visible(false)
	}

	return (
		<div>
			<h3>Test 6: Mask and Close Behavior</h3>
			<button onClick={() => visible(true)}>Open Modal</button>
			<Wodal
				visible={visible}
				mask={true}
				closeMaskOnClick={true}
				showCloseButton={true}
				onClose={onClose}
			>
				<div>Modal with Mask</div>
			</Wodal>
		</div>
	)
}

// Export all tests
export {
	BasicTest,
	VisibleTest,
	CustomElementTest,
	AttributeReactivityTest,
	ClassContractTest,
	MaskCloseTest,
}

// Default app with all tests
export default () => (
	<div>
		<h1>Wodal Component Tests</h1>
		<BasicTest />
		<VisibleTest />
		<CustomElementTest />
		<AttributeReactivityTest />
		<ClassContractTest />
		<MaskCloseTest />
	</div>
)
