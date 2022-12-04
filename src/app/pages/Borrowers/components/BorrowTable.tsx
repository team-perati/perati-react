import { EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { Dropdown, Menu, List, Typography } from 'antd'
import React, { useEffect } from 'react'
import { MdWatch } from 'react-icons/md'
import { shallowEqual } from 'react-redux'
import { Borrow } from '../../../../domain/entities/Borrow'
import {
    deleteBorrower,
    getBorrowers,
} from '../../../redux/borrow/borrow.actions'
import { updateTeamState } from '../../../redux/team/team.slice'
import { useAppDispatch, useAppSelector } from '../../../store'

const BorrowTable = () => {
    const { borrowers, activeTeam } = useAppSelector(
        (state) => ({
            borrowers: state.borrow.borrowers,
            activeTeam: state.team.selectedTeamData.partnerCode,
        }),
        shallowEqual
    )
    const dispatch = useAppDispatch()
    const handleShowEditBorrower = async (borrower: Borrow) => {
        dispatch(
            updateTeamState({
                showBorrowersForm: true,
                borrower: {
                    ...borrower,
                    id: borrower.id as string,
                },
            })
        )
    }
    // const handleCloseEditBorrower = async () => {
    //     setBorrower(undefined)
    //     dispatch(
    //         updateTeamState({
    //             showBorrowersForm: false,
    //         })
    //     )
    // }
    const handleDeleteBorrower = async (borrower: Borrow) => {
        dispatch(deleteBorrower(borrower))
    }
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
        <div>
            <List
                bordered
                dataSource={borrowers}
                renderItem={(item) => (
                    <List.Item
                        actions={[
                            <Typography.Link
                                disabled
                                key={'edit-borrow-table-actions'}
                            >
                                Pay
                            </Typography.Link>,
                            <Dropdown
                                key="edit-borrow-table-actions-2"
                                overlay={
                                    <Menu>
                                        <Menu.Item
                                            onClick={() =>
                                                handleShowEditBorrower(item)
                                            }
                                            icon={<EditOutlined />}
                                        >
                                            Edit Borrower
                                        </Menu.Item>
                                        <Menu.Item disabled icon={<MdWatch />}>
                                            View Payments
                                        </Menu.Item>
                                        <Menu.Item
                                            onClick={() =>
                                                handleDeleteBorrower(item)
                                            }
                                            icon={<DeleteOutlined />}
                                        >
                                            Delete Borrower
                                        </Menu.Item>
                                    </Menu>
                                }
                            >
                                <Typography.Link
                                    key={'edit-borrow-table-actions'}
                                >
                                    More
                                </Typography.Link>
                            </Dropdown>,
                        ]}
                    >
                        <></>
                        <List.Item.Meta
                            // avatar={
                            //     <Avatar src="https://joeschmoe.io/api/v1/random" />
                            // }
                            title={
                                <Typography.Title level={4}>
                                    {item.title}
                                </Typography.Title>
                            }
                            description={
                                <Typography.Paragraph
                                    ellipsis={{
                                        rows: 1,
                                    }}
                                >
                                    {item.note}
                                </Typography.Paragraph>
                            }
                        />
                    </List.Item>
                )}
            />
        </div>
    )
}

export default BorrowTable
