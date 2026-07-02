import './index.css'
import { $, $$, render, useEffect } from 'woby'
import '../../src/index'
import '../../src/DialogTitle'
import '../../dist/output.css'

const types = [
    'zoom',
    'fade',
    'flip',
    'door',
    'rotate',
    'slideUp',
    'slideDown',
    'slideLeft',
    'slideRight'
]

export const App = () => {
    const visible = $(false)
    const animation = $('zoom')

    const show = (v: string) => {
        animation(v)
        visible(true)
    }

    const hide = () => {
        visible(false)
    }

    // Sync observables to the custom element props
    useEffect(() => {
        const el = document.getElementById('demo-modal')
        if (!el) return
        const wodal = el as HTMLElement & { props?: { onClose: () => void; visible: (v: boolean) => void } }
        if (!wodal.props) return
        wodal.props.onClose = hide

        return visible((v: boolean) => {
            if (wodal.props) {
                wodal.props.visible(v)
            }
        })
    })

    const buttons = types.map((value, index) => {
        const style = {
            animationDelay: index * 100 + 'ms',
            WebkitAnimationDelay: index * 100 + 'ms'
        }
        return (
            <button
                class="btn scale"
                onClick={() => show(value)}
                style={style}
            >
                {value}
            </button>
        )
    })

    return (
        <div class="wrap">
            <div
                class="container"
                style={{ paddingTop: (window.innerHeight - 440) / 2 }}
            >
                <h1 class="title scale">vodal</h1>
                <h3 class="intro scale">A modal with animations.</h3>
                <div class="btn-area">{buttons}</div>
            </div>
            <wodal-modal
                id="demo-modal"
                visible={visible}
                onClose={hide}
                animation={animation}
                closeOnEsc={true}
                class="!w-[300px] !h-[500px]"
            >
                <div class="header">vodal</div>
                <div class="body">
                    <span>A modal with animations.</span>
                    <br/>
                    <label for="name">Name (4 to 8 characters):</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        minlength="4"
                        maxlength="8"
                    />
                </div>
                <button class="vodal-confirm-btn" onClick={hide}>
                    ok
                </button>
                <button class="vodal-cancel-btn" onClick={hide}>
                    close
                </button>
            </wodal-modal>
        </div>
    )
}

render(<App />, document.getElementById('app'))
