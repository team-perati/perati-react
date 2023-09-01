import { Button } from 'antd'
import React, { useRef } from 'react'
import ReactSignatureCanvas from 'react-signature-canvas'
// import { useAppSelector } from '../store'
// import { shallowEqual } from 'react-redux'

export default function SignaturePad(props: { ref: any }) {
    // const { ,  } = useAppSelector(
    //     (state) => ({
    //         styles: state.styles,
    //     }),
    //     shallowEqual
    // )
    // const [selectedVehicle, setSelectedVehicle] = useState<string>('')

    let ref = useRef()
    if (props.ref) {
        ref = props.ref
    }
    const clearData = () => {
        // @ts-ignore
        ref?.current?.clear()
    }
    return (
        <div style={{ border: `1px solid rgba(0,0,0, 0.2)` }}>
            <div style={{ padding: 12 }}>
                <Button onClick={clearData} shape="round">
                    Clear
                </Button>
            </div>
            <div>
                <ReactSignatureCanvas
                    // @ts-ignore
                    ref={ref}
                    penColor="green"
                    canvasProps={{
                        width: 500,
                        height: 200,
                        className: 'sigCanvas',
                    }}
                />
            </div>
        </div>
    )
}
