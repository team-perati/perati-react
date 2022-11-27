import React from 'react'
import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../../../store'
import MyTotalReceivable from '../../Member/components/MyTotalReceivable'
import MemberReceivableReport from './MembersReceivableReport'

const MembersReceivableContainer = () => {
    const { isViewer } = useAppSelector(
        (state) => ({
            isViewer: state.team.currentTeamPermission.role === 'viewer',
        }),
        shallowEqual
    )
    return isViewer ? <MyTotalReceivable /> : <MemberReceivableReport />
}

export default MembersReceivableContainer
