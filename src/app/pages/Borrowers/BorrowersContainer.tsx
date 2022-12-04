import { PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { Row, Col, Input, Button, Grid } from 'antd'
import { useState } from 'react'
import { shallowEqual } from 'react-redux'
import { updateTeamState } from '../../redux/team/team.slice'
import { useAppDispatch, useAppSelector } from '../../store'
import YearSelection from '../Reports/MembersReceivableReport/components/YearSelection'
import BorrowTable from './components/BorrowTable'
import CreateBorrower from './components/CreateBorrower'
const BorrowersContainer = () => {
    const { styles } = useAppSelector(
        (state) => ({
            styles: state.styles,
        }),
        shallowEqual
    )
    const [toSearch, setToSearch] = useState('')
    const handleSearch = (e: string) => {
        setToSearch(e)
    }
    const { xs } = Grid.useBreakpoint()
    const dispatch = useAppDispatch()

    const viewCreateBorrower = () => {
        dispatch(
            updateTeamState({
                showBorrowersForm: true,
            })
        )
    }
    // const viewUpdateBorrower = () => {
    //     setShowUpdateBorrower(true)
    // }
    // const closeCreateBorrower = () => {
    //     setShowCreateBorrower(false)
    // }
    return (
        <div className="page-layout-slim">
            <CreateBorrower />
            <YearSelection />
            <Row
                wrap={false}
                align={'middle'}
                gutter={[
                    {
                        xs: 6,
                        md: 12,
                    },
                    {
                        xs: 6,
                        md: 12,
                    },
                ]}
                style={{
                    padding: '16px 0',
                }}
            >
                <Col>
                    <Button
                        size={'large'}
                        shape={'round'}
                        style={{
                            backgroundColor: styles.primary,
                            color: 'white',
                            alignItems: 'center',
                        }}
                        onClick={viewCreateBorrower}
                    >
                        <PlusOutlined
                            style={{
                                color: 'white',
                                fontSize: xs ? 21 : 14,
                            }}
                        />
                        Borrower
                    </Button>
                </Col>
                <Col>
                    <Input
                        value={toSearch}
                        onChange={(e) => handleSearch(e.target.value)}
                        allowClear
                        placeholder={'Search by name'}
                        suffix={
                            <Button icon={<SearchOutlined />} type="link" />
                        }
                        size="large"
                    />
                </Col>
            </Row>
            <BorrowTable />
        </div>
    )
}

export default BorrowersContainer
