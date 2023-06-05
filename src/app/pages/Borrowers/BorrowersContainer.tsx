import { useEffect } from 'react'
import { shallowEqual } from 'react-redux'
import { getBorrowers } from '../../redux/borrow/borrow.actions'
import { useAppDispatch, useAppSelector } from '../../store'
import YearSelection from '../Reports/MembersReceivableReport/components/YearSelection'
import BorrowTable from './components/BorrowTable'
import CreateBorrower from './components/CreateBorrower'
import PayBorrower from './components/PayBorrower'
const BorrowersContainer = () => {
    // const viewUpdateBorrower = () => {
    //     setShowUpdateBorrower(true)
    // }
    // const closeCreateBorrower = () => {
    //     setShowCreateBorrower(false)
    // }

    const dispatch = useAppDispatch()
    const { activeTeam } = useAppSelector(
        (state) => ({
            activeTeam: state.team.selectedTeamData.partnerCode,
        }),
        shallowEqual
    )
    useEffect(() => {
        if (!activeTeam) return
        dispatch(
            getBorrowers({
                partnerCode: activeTeam,
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])

    return (
        <div className="page-layout-slim">
            <CreateBorrower />
            <PayBorrower />
            {/* <YearSelection /> */}
            <BorrowTable />
        </div>
    )
}

export default BorrowersContainer
