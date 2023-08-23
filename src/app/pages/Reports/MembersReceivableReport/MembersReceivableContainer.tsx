import React from 'react'
// import { shallowEqual } from 'react-redux'
// import { useAppSelector } from '../../../store'
// import MyTotalReceivable from '../../Member/components/MyTotalReceivable'
import MemberReceivableReport from './MembersReceivableReport'

const MembersReceivableContainer = () => {
    // const { user } = useAppSelector(
    //     (state) => ({
    //         user: state.auth.user,
    //     }),
    //     shallowEqual
    // )
    // const [isViewer, setIsViewer] = useState(true)
    // useEffect(() => {
    //     const perms = ["general_manager",
    //         "chairman",
    //         "hr_manager",
    //         "accounting_manager"]
    //         // eslint-disable-next-line no-console
    //         console.log(user, perms);
    //     // @ts-ignore
    //     setIsViewer(!perms.includes(user.role))
    // }, [user])
    return <MemberReceivableReport />
}

export default MembersReceivableContainer
