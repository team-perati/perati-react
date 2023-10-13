import { ModalForm } from '@ant-design/pro-components'
import React, { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../../store'
import {
    Col,
    Form,
    message,
    Modal,
    Row,
    Statistic,
    Timeline,
    Typography,
} from 'antd'
import { shallowEqual } from 'react-redux'
import {
    deleteShare,
    getAllMemberShare,
    updateSharesState,
} from '../../../redux/shares/shares.slice'
import { memberStateInitialValues } from '../UpdateMember'
import { Share } from '../../../../domain/entities/Share'
import moment from 'moment'
import { DeleteOutlined, EditOutlined } from '@ant-design/icons'
import UpdateShare from './UpdateShare'

function MemberSharesBreakdown() {
    const dispatch = useAppDispatch()
    const shares = useAppSelector((state) => state.shares.shares, shallowEqual)
    const [form] = Form.useForm()
    const [loading, setLoading] = useState(false)
    const [toEditShare, setToEditShare] = useState<any>({
        show: false,
    })

    const {
        addData,
        currency,
        styles,
        // currentYear
    } = useAppSelector(
        (state) => ({
            addData: state.shares.addData,
            currency: state.systemConfig.currency,
            // currentYear: state.systemConfig.currentYear,
            styles: state.styles,
        }),
        shallowEqual
    )
    // const handleGetUserShares = async () => {

    //     // const memberShares = await getMemberShare()
    //     // console.log(memberShares)
    //     // setShares(
    //     //     memberShares.filter((share: Share) => {
    //     //         const yearOfShare = moment.unix(share.creation).format('YYYY')
    //     //         if (yearOfShare === currentYear) return true

    //     //         return false
    //     //     })
    //     // )
    //     // dispatch(getMembers())
    // }
    const handleCancel = () => {
        dispatch(
            updateSharesState({
                name: 'addData',
                value: {
                    ...memberStateInitialValues,
                    showUserSharesBreakdown: false,
                },
            })
        )
        form.resetFields()
    }
    const handleEditShare = async (share: Share) => {
        setToEditShare({
            ...share,
            memberName: addData.displayName,
            show: true,
        })
    }

    const handleDeleteShare = async (share: Share) => {
        setLoading(true)
        await dispatch(deleteShare(share))
        // if (resp) {
        message.success('Share successfully deleted.')
        setLoading(false)
        // handleGetUserShares()
        // } else {
        //     message.error(
        //         "We can't find it, so we can't delete it. Please do a refresh and try again. "
        //     )
        // }
    }

    const handleCloseEditShare = () => {
        setToEditShare({
            show: false,
        })
    }

    const handleSuccess = () => {
        // dispatch(getMembers())
        // handleGetUserShares()
    }

    useEffect(() => {
        if (addData.showUserSharesBreakdown) {
            dispatch(
                getAllMemberShare({
                    memberId: addData.id,
                    partnerCode: addData.activeTeam as string,
                })
            )
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [addData.showUserSharesBreakdown])

    return (
        <ModalForm
            form={form}
            onFinishFailed={(err) => {
                if (err.errorFields.length) {
                    const firstError = err.errorFields[0]
                    message.destroy()
                    message.error(firstError.errors)
                    form.scrollToField(firstError.name, {
                        behavior: 'smooth',
                        block: 'center',
                    })
                }
            }}
            open={addData.showUserSharesBreakdown}
            modalProps={{
                onCancel: handleCancel,
                maskClosable: true,
                closable: true,
                centered: true,
            }}
            submitter={false}
            width={400}
            title={
                <>
                    <Typography.Title level={3}>
                        {addData.displayName}
                    </Typography.Title>
                    <Typography.Text type={'secondary'}>
                        Share History
                    </Typography.Text>
                </>
            }
        >
            {toEditShare.show && (
                <UpdateShare
                    data={toEditShare}
                    onClose={handleCloseEditShare}
                    onSuccess={handleSuccess}
                />
            )}
            <Timeline mode={'right'}>
                {shares.map((share: Share) => {
                    // const dte = new Date(share.creation)
                    const newDate = moment
                        .unix(share.creation)
                        .format('MMM D, YYYY')
                    return (
                        <Timeline.Item
                            key={share.memberId}
                            label={
                                <Row justify={'space-between'} wrap={false}>
                                    <Col>{newDate}</Col>
                                    <Col>
                                        <Row wrap={false} gutter={[12, 12]}>
                                            <Col>
                                                <EditOutlined
                                                    style={{
                                                        color: styles.primary,
                                                    }}
                                                    onClick={() =>
                                                        handleEditShare(share)
                                                    }
                                                />
                                            </Col>
                                            <Col>
                                                <DeleteOutlined
                                                    style={{ color: 'red' }}
                                                    onClick={() => {
                                                        const title =
                                                            'Are you sure to delete this share?'

                                                        Modal.confirm({
                                                            centered: true,
                                                            title,
                                                            onOk: () =>
                                                                handleDeleteShare(
                                                                    share
                                                                ),
                                                            autoFocusButton:
                                                                'cancel',
                                                            okButtonProps: {
                                                                loading,
                                                            },
                                                            cancelButtonProps: {
                                                                loading,
                                                            },
                                                        })
                                                    }}
                                                />
                                            </Col>
                                        </Row>
                                    </Col>
                                </Row>
                            }
                            color={'green'}
                        >
                            <div
                                style={{
                                    width: '95%',
                                }}
                            >
                                <Statistic
                                    value={share.amount}
                                    prefix={
                                        <Typography.Text>
                                            {currency}
                                        </Typography.Text>
                                    }
                                    prefixCls={`${currency}`}
                                    precision={2}
                                />
                            </div>
                        </Timeline.Item>
                    )
                })}
            </Timeline>
            {/*<Divider orientation={'center'} style={{ margin: '5px 0' }}>*/}
            {/*    Total:{' '}*/}
            {/*    <Typography.Text style={{ fontSize: 18, fontWeight: 'bold' }}>*/}
            {/*        {currency}*/}
            {/*        {totalShare}*/}
            {/*    </Typography.Text>*/}
            {/*</Divider>*/}
        </ModalForm>
    )
}

export default MemberSharesBreakdown
