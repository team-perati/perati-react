import './index.css'
import React, { useEffect } from 'react'
import { Alert } from 'antd'
import { useAppDispatch, useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
import { getSystemConfig, updateSystemConfig } from '../../redux/system.slice'
import LoanInterest from './components/LoanInterest'
// import DividendCalculation from './components/DividendCalculation'
// import DeductionCalculation from './components/DeductionCalculation'
// import LoanCompound from './components/LoanCompound'
import LoanPenalty from './components/LoanPenalty'
import LoanPaybackFrequency from './components/LoanPaybackFrequency'
function SettingsContainer() {
    const { notice } = useAppSelector(
        (state) => ({
            notice: state.systemConfig.notice,
        }),
        shallowEqual
    )

    const dispatch = useAppDispatch()
    // const form: React.MutableRefObject<ProFormInstance<any>> =
    //     useRef<ProFormInstance<any>>()

    const handleGetSystemConfig = () => {
        dispatch(getSystemConfig())
    }

    const handleCloseAlert = () => {
        dispatch(
            updateSystemConfig({
                notice: '',
            })
        )
    }

    useEffect(() => {
        handleGetSystemConfig()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <div className="page-layout">
            {notice.show && (
                <Alert
                    type={'info'}
                    onClose={handleCloseAlert}
                    closable
                    showIcon
                    message={notice.message}
                    description={notice.description}
                />
            )}
            {notice.show && <br />}
            <LoanInterest />
            <br />
            <LoanPenalty />
            <br />
            <LoanPaybackFrequency />
            {/*<br />*/}
            {/*<LoanCompound />*/}
            {/*<br />*/}
            {/*<DividendCalculation />*/}
            {/* <br /> */}
            {/* <DeductionCalculation /> */}
        </div>
    )
}

export default SettingsContainer
