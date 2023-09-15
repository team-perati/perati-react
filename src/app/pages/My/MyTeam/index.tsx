import 'intro.js/introjs.css'
import './index.css'
import {
    Avatar,
    Button,
    Col,
    Dropdown,
    Input,
    Popconfirm,
    Row,
    // Table,
    Tooltip,
    Typography,
    message,
} from 'antd'
import {
    FilterFilled,
    // ArrowLeftOutlined,
    MinusCircleOutlined,
    SearchOutlined,
    UserOutlined,
} from '@ant-design/icons'
// import AddTeammateButton from './components/AddTeammateButton'
import { useAppDispatch, useAppSelector } from '../../../store'
import {
    // getTeamMembers,
    removeTeamMember,
    // updateTeamMember,
} from '../../../redux/team/team.action'
import { useNavigate } from 'react-router-dom'
import { shallowEqual } from 'react-redux'
import { TeamMember } from '../../../../domain/entities/Team'
import { updateTeamState } from '../../../redux/team/team.slice'
// import moment from 'moment'
import { useEffect, useState } from 'react'
import { FaUserClock, FaUserEdit } from 'react-icons/fa'
import {
    ModalForm,
    ProForm,
    ProFormDatePicker,
    ProFormDigit,
    ProFormTimePicker,
} from '@ant-design/pro-components'
import {
    PERSONNEL_REPOSITORY,
    employmentStatusOptions,
    // TRIPS_REPOSITORY,
    // VEHICLE_REPOSITORY,
    positions,
} from '../../../../data/repositories/constants'
import {
    query,
    collection,
    where,
    getDocs,
    addDoc,
    updateDoc,
    // getDoc,
    // onSnapshot,
} from 'firebase/firestore'
import moment from 'moment'
import { db } from '../../../../app/boot'
import { Personnel } from '../../../../domain/entities/Transport'
import Table from '../../../../app/components/Table'
import { Member } from '../../../../domain/entities/Member'
import { Attendance } from '@/domain/entities/Attendance'

const MyPersonnel = () => {
    const { currentTeamMembers, activeTeam, email, styles } = useAppSelector(
        (state) => ({
            currentTeamMembers: state.team.currentTeamMembers,
            activeTeam: state.team.selectedTeamData.partnerCode,
            email: state.auth.user.email,
            styles: state.styles,
            // activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    // const [columns, setColumns] = useState<any[]>([])
    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    // const onSuccessRoleChange = async (team: TeamMember) => {
    //     const members = [...currentTeamMembers]
    //     const idx = members.findIndex((member) => member.id === team.id)
    //     if (idx < 0) return
    //     await updateTeamMember({
    //         id: team.id,
    //         partnerCode: activeTeam,
    //         role: team.role,
    //         dateAccepted: moment().unix(),
    //         status: 'accepted',
    //     })

    //     members[idx] = {
    //         ...members[idx],
    //         role: team.role,
    //         status: 'accepted',
    //         dateAccepted: moment().unix(),
    //     }

    //     dispatch(
    //         updateTeamState({
    //             currentTeamMembers: members,
    //         })
    //     )
    // }

    const removeMember = async (id: string) => {
        const members = [...currentTeamMembers]
        const idx = members.findIndex((member) => member.id === id)
        const found = members.find((member) => member.id === id)
        if (!found || !found.partnerCode) return
        // eslint-disable-next-line no-console
        // console.log(found)

        await removeTeamMember(id, 'resigned')
        message.success('Successfully resigned employee from payroll.')
        members.splice(idx, 1)
        dispatch(
            updateTeamState({
                currentTeamMembers: members,
            })
        )
    }

    // useEffect(() => {
    //     if (!activeTeam) return
    //     const ref = collection(db, PERSONNEL_REPOSITORY)
    //     const q = query(
    //         ref,
    //         where('partnerCode', '==', activeTeam),
    //         where('isRemoved', '==', false)
    //     )

    //     const unsub = onSnapshot(q, async (docSnap) => {
    //         // const source = docSnap.metadata.fromCache ? 'local cache' : 'server'
    //         const data = docSnap.docs.map((docSnaps) => {
    //             return {
    //                 ...docSnaps.data(),
    //                 id: docSnaps.id,
    //             } as any
    //         })
    //         // const promises = await Promise.all(data)
    //         dispatch(
    //             updateTeamState({
    //                 currentTeamMembers: data,
    //             })
    //         )
    //     })
    //     return () => unsub()
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [activeTeam])

    const [toSearch, setToSearch] = useState('')

    const cachedFilters = localStorage.getItem('personnelFilters')
    const filters = cachedFilters ? JSON.parse(cachedFilters) : []
    const [currentFilters, setCurrentFilters] = useState(filters)
    // eslint-disable-next-line no-console
    // console.log(filters);
    useEffect(() => {
        setCurrentFilters(filters)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    const columns: any = [
        {
            title: 'Name',
            dataIndex: 'displayName',
            width: '50%',
            sorter: (a: Personnel, b: Personnel) =>
                a.displayName.localeCompare(b.displayName),

            defaultSortOrder: 'ascend',
            render: (text: string, row: Personnel) => {
                // eslint-disable-next-line no-console
                // console.log(row.idUrl)

                return (
                    <Row align="middle" gutter={[12, 0]}>
                        <Col className="hide-on-mobile">
                            {row.idUrl ? (
                                <Avatar
                                    src={row.idUrl}
                                    className="team-avatar"
                                />
                            ) : (
                                <p className="team-avatar">
                                    <UserOutlined className="team-avatar-icon" />
                                </p>
                            )}
                            {/* <Avatar
                                className="team-avatar"
                                // size={45}
                                icon={}
                            /> */}
                        </Col>
                        <Col>
                            <Row>
                                <Typography.Link
                                    style={{ fontSize: 18 }}
                                    onClick={() => navigate(`${row.id}`)}
                                >
                                    {text}
                                </Typography.Link>
                            </Row>
                            <Row>
                                <Col>
                                    <Typography.Text
                                        style={{ fontSize: 12 }}
                                        className="secondary-text"
                                    >
                                        {row.email}
                                    </Typography.Text>
                                </Col>
                            </Row>
                        </Col>
                    </Row>
                )
            },
        },
        {
            title: 'Position',
            dataIndex: 'role',
            filters: positions.map((pos) => ({
                text: pos.label,
                value: pos.value,
            })),
            onFilter: (value: string, record: any) =>
                record.role.indexOf(value) === 0,
            sorter: (a: Personnel, b: Personnel) =>
                a.role.localeCompare(b.role),
            // specify the condition of filtering result
            // here is that finding the name started with `value`
            width: '50%',
            render: (text: string, data: TeamMember) => {
                const val = positions.find((pos) => pos.value === text)
                return <div>{val?.label || text}</div>
            },
            filteredValue: currentFilters,
        },
        {
            title: 'Actions',
            render: (data: TeamMember) => {
                return (
                    <Row wrap={false} gutter={[12, 12]}>
                        <Col>
                            <Tooltip title={'Employee Time In/Out'}>
                                <Button
                                    type={'link'}
                                    onClick={() => handleShow(data)}
                                    style={{ padding: 0 }}
                                >
                                    <FaUserClock style={{ fontSize: 20 }} />
                                </Button>
                            </Tooltip>
                        </Col>
                        <Col>
                            <Tooltip title={'Update personnel'}>
                                <Button
                                    type={'link'}
                                    onClick={() =>
                                        navigate(`${data.id}/update`, {
                                            state: data,
                                        })
                                    }
                                    style={{ padding: 0 }}
                                >
                                    <FaUserEdit style={{ fontSize: 20 }} />
                                </Button>
                            </Tooltip>
                        </Col>
                        <Col>
                            <Popconfirm
                                title={'Are you sure to remove this personnel?'}
                                okButtonProps={{
                                    style: {
                                        backgroundColor:
                                            'rgb(19, 121, 170, .9)',
                                        border: 'none',
                                        color: 'white',
                                    },
                                    // loading: isSaving,
                                }}
                                okText="Remove"
                                onConfirm={() => removeMember(data.id)}
                            >
                                <Button type="link" style={{ padding: 0 }}>
                                    <Tooltip title="Resign employee">
                                        <MinusCircleOutlined
                                            style={{
                                                fontSize: 16,
                                                color: 'red',
                                            }}
                                        />
                                    </Tooltip>
                                </Button>
                            </Popconfirm>
                            {/* <TeamRole
                                key={data.id}
                                text={data.role}
                                row={data}
                                onSuccess={onSuccessRoleChange}
                                removeMember={removeMember}
                            /> */}
                        </Col>
                    </Row>
                )
            },
        },
    ]

    const [filteredMembers, setFilteredMembers] =
        useState<any>(currentTeamMembers)

    const handleSearch = (e: string) => {
        setToSearch(e)
    }

    useEffect(() => {
        let timeout: any
        if (toSearch) {
            timeout = setTimeout(() => {
                const filtered = [...currentTeamMembers].filter(
                    (teamMember: Member) => {
                        const splittedTitle = (teamMember.displayName as string)
                            .toLowerCase()
                            .replace(/ /g, '')
                        const splittedEmail = (teamMember.email as string)
                            .toLowerCase()
                            .replace(/ /g, '')
                        return (
                            splittedTitle.includes(toSearch.toLowerCase()) ||
                            splittedEmail.includes(toSearch.toLowerCase())
                        )
                    }
                )
                setFilteredMembers(filtered)
            }, 100)
        } else {
            setFilteredMembers(currentTeamMembers)
        }
        return () => {
            timeout && clearTimeout(timeout)
        }
    }, [currentTeamMembers, toSearch, activeTeam])

    const [openTimeInOut, setOpenTimeInOut] = useState(false)
    const [currentEmployee, setCurrentEmployee] = useState<any>(undefined)
    const handleShow = async (data: any) => {
        if (!data) {
            message.destroy()
            message.error('Select an employee first and try again.', 5)
            return
        }
        if (data) {
            setCurrentEmployee(data)
            form.setFieldsValue({
                salary: data.salary,
            })
        }
        // const dateToday = moment().format('MM-DD-YYYY')
        // const attendanceQ = query(
        //     collection(db, PERSONNEL_ATTENDANCE_REPOSITORY),
        //     where('employeeId', '==', data?.id),
        //     where('date', '==', dateToday),
        //     where('partnerCode', '==', data.partnerCode)
        // )
        // const querySnapshot = await getDocs(attendanceQ)
        // if (!data.currentAttendanceId) {
        //     message.info('No existing attendance')
        // } else {
        //     // const attendance = querySnapshot.docs[0]
        //     // const attendanceData = attendance.data()
        //     // setExistingAttendance({
        //     //     ...attendanceData,
        //     //     id: attendance.id
        //     // })
        //     const date = moment.unix(data.timeInOfTheDay)

        //     form.setFieldValue('date', date)
        //     form.setFieldValue('timeIn', date)
        // }
        setOpenTimeInOut(true)
    }
    const handleCancel = () => {
        setOpenTimeInOut(false)
        form.resetFields()
    }
    const handleFinishV2 = async (data: any) => {
        const currentDate = moment(data.date, 'MMMM DD, YYYY')
        const timeIn = moment(data.timeIn, 'h:mmA')
            .set('M', currentDate.month())
            .set('D', currentDate.date())
        const timeOut = moment(data.timeOut, 'h:mmA')
            .set('M', currentDate.month())
            .set('D', currentDate.date())

        if (currentEmployee && !currentEmployee.salary) {
            message.destroy()
            message.error('Employee has no salary', 5)
        }
        const timeLogs: Attendance = {
            timeIn: timeIn.unix(),
            partnerCode: currentEmployee.partnerCode,
            employeeId: currentEmployee.id,
            timeOut: timeOut.unix(),
            status: 'pending',
            date: currentDate.format('MMM DD, YYYY'),
            creation: moment().unix(),
            modified: moment().unix(),
            employeeRole: currentEmployee.role,
            salary: data.salary,
            incentives: data.incentives || 0,
            paymentStatus: 'pending',
            // start: '',
            // end: '',
            modifiedBy: email,
            isRemoved: false,
            overtimePay: data.overtimePay || 0,
            overtimeHours: data.overtimeHours || 0,
        }
        await addDoc(collection(db, 'attendance'), timeLogs)

        message.destroy()
        message.success('Successfully clocked employee in', 5)
        handleCancel()
    }
    // const handleFinish = async (data: any) => {
    //     if (!currentEmployee.currentAttendanceId) {
    //         const currentDate = moment(data.date, 'MMMM DD, YYYY')
    //         const timeIn = moment(data.timeIn, 'h:mmA')
    //             .set('M', currentDate.month())
    //             .set('D', currentDate.date())

    //         if (currentEmployee && !currentEmployee.salary) {
    //             message.destroy()
    //             message.error('Employee has no salary', 5)
    //         }
    //         // if(currentEmployee && !currentEmployee.salary){
    //         //     message.error("Assistant has no salary")
    //         // }

    //         const timeLogs = {
    //             timeIn: timeIn.unix(),
    //             partnerCode: currentEmployee.partnerCode,
    //             rfid: currentEmployee.rfid || '',
    //             employeeId: currentEmployee.id,
    //             vehicleId: '',
    //             tripId: '',
    //             timeOut: 0,
    //             status: 'pending',
    //             date: currentDate.format('MM-DD-YYYY'),
    //             creation: moment().unix(),
    //             modified: moment().unix(),
    //             email,
    //             employeeRole: currentEmployee.role,
    //             salary: currentEmployee.salary,
    //             incentives: 0,
    //         }
    //         const resp = await addDoc(collection(db, 'attendance'), timeLogs)
    //         const ref = doc(db, PERSONNEL_REPOSITORY, currentEmployee.id)
    //         await updateDoc(ref, {
    //             timeInOfTheDay: timeIn.unix(),
    //             currentAttendanceId: resp.id,
    //         })

    //         message.destroy()
    //         message.success('Successfully clocked employee in', 5)
    //         handleCancel()
    //     } else {
    //         const currentDate = moment(data.date, 'MMMM DD, YYYY')
    //         const timeIn = moment(data.timeIn, 'h:mmA')
    //             .set('M', currentDate.month())
    //             .set('D', currentDate.date())

    //         const timeOut = moment(data.timeOut, 'h:mmA')
    //             .set('M', currentDate.month())
    //             .set('D', currentDate.date())

    //         const attendanceRef = doc(
    //             db,
    //             PERSONNEL_ATTENDANCE_REPOSITORY,
    //             currentEmployee.currentAttendanceId
    //         )
    //         // const timeOut = moment(
    //         //     data.date + ` ${data.timeOut}`,
    //         //     'MMMM DD, YYYY h:mmA'
    //         // )

    //         // eslint-disable-next-line no-unreachable
    //         await updateDoc(attendanceRef, {
    //             timeIn: timeIn.unix(),
    //             timeOut: timeOut.unix(),
    //             modifiedBy: email,
    //             modified: moment().unix(),
    //         })
    //         const ref = doc(db, PERSONNEL_REPOSITORY, currentEmployee.id)
    //         await updateDoc(ref, {
    //             timeOutOfTheDay: timeOut.unix(),
    //             modifiedBy: email,
    //             modified: moment().unix(),
    //             timeInOfTheDay: 0,
    //             currentAttendanceId: '',
    //         })
    //         message.destroy()
    //         message.success('Successfully clocked employee out', 5)
    //         handleCancel()
    //     }
    // }
    // eslint-disable-next-line no-unused-vars
    const employeeTimeIn = async () => {
        // empRfid2 = 123223232, empRfid3 = 32323223, 4 = 35225856
        const employeeRfid = '2321cad23e2'
        const currentDate = moment('08-01-2023', 'MM-DD-YYYY')
        // const partnerCode = 'four'

        // Query the shifts collection for relevant shift data
        const q = query(
            collection(db, PERSONNEL_REPOSITORY),
            where('rfid', '==', employeeRfid)
        )
        const querySnapshot = await getDocs(q)
        const ret = querySnapshot.docs.map(async (docSnap) => {
            const employeeData = docSnap.data()
            if (employeeData.timeIn) {
                // const releaseDate = calculateReleaseDate(employeeData.timeIn)
                const timeLogs = {
                    timeIn: employeeData.timeIn,
                    partnerCode: employeeData.partnerCode,
                    employeeRfid,
                    employeeId: docSnap.id,
                    timeOut: currentDate.add(8, 'hours').unix(),
                    status: 'pending',
                    date: currentDate.format('MM-DD-YYYY'),
                    creation: moment().unix(),
                }
                await addDoc(collection(db, 'attendance'), timeLogs)

                await updateDoc(docSnap.ref, {
                    timeIn: 0,
                })
            } else {
                await updateDoc(docSnap.ref, {
                    timeIn: currentDate.unix(),
                })
            }
        })
        await Promise.all(ret)
    }

    const onChangeValue = (values: any, vals: any) => {
        const currentDate = moment().format('MM-DD-YYYY')
        const salary = currentEmployee.salary

        const overtimeHours = vals['overtimeHours'] || 0
        // const overtimePay = vals['overtimePay'] || 0
        const overtimePayEquation = 1.25

        const overtimePay =
            Math.round((salary / 8) * overtimePayEquation) * overtimeHours
        form.setFieldsValue({
            overtimePay,
        })
        if (values.date !== currentDate) {
            // form.setFieldsValue({
            //     timeIn: undefined,
            //     timeOut: undefined,
            // })
        }
    }

    const [status, setStatus] = useState('active')
    const [form] = ProForm.useForm()
    return (
        <>
            <div className="page-layout">
                <ModalForm
                    form={form}
                    open={openTimeInOut}
                    onFinish={handleFinishV2}
                    modalProps={{
                        onCancel: handleCancel,
                        centered: true,
                    }}
                    initialValues={{
                        date: moment(),
                    }}
                    width={300}
                    onValuesChange={onChangeValue}
                >
                    <ProFormDatePicker
                        // disabled
                        rules={[
                            {
                                required: true,
                            },
                        ]}
                        name="date"
                        label={'Date'}
                        fieldProps={{
                            format: 'MMMM DD, YYYY',
                        }}
                    />
                    <ProFormTimePicker
                        rules={[
                            {
                                required: true,
                            },
                        ]}
                        name="timeIn"
                        label={'Time In'}
                        fieldProps={{
                            format: 'h:mmA',
                            use12Hours: true,
                        }}
                    />
                    <ProFormTimePicker
                        rules={[
                            {
                                required: true,
                            },
                        ]}
                        label={'Time Out'}
                        name="timeOut"
                        fieldProps={{
                            format: 'h:mmA',
                            use12Hours: true,
                        }}
                    />
                    <ProFormDigit label={'Salary'} name="salary" />
                    <ProFormDigit label={'Incentives'} name="incentives" />
                    <ProFormDigit
                        label={'Overtime Hours'}
                        name="overtimeHours"
                    />
                    <ProFormDigit label={'Overtime Pay'} name="overtimePay" />
                </ModalForm>
                <div
                    style={{
                        padding: '16px 0',
                    }}
                >
                    <Row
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
                        wrap={false}
                    >
                        <Col>
                            <Input
                                value={toSearch}
                                autoFocus
                                onChange={(e) => handleSearch(e.target.value)}
                                allowClear
                                placeholder={'Search name/email'}
                                suffix={
                                    <Button
                                        icon={<SearchOutlined />}
                                        type="link"
                                    />
                                }
                                // addonBefore={xs ? null : <>Search name</>}
                            />
                        </Col>
                        <Col>
                            <Dropdown
                                menu={{
                                    items: employmentStatusOptions.map(
                                        (status) => ({
                                            label: status.label,
                                            key: status.value,
                                        })
                                    ),
                                    onClick: (selected) =>
                                        setStatus(selected.key),
                                    activeKey: status,
                                }}
                                trigger={['click']}
                            >
                                <FilterFilled
                                    style={{
                                        color: styles.primary,
                                        fontSize: 24,
                                    }}
                                />
                            </Dropdown>
                        </Col>
                    </Row>
                </div>
                <Table
                    cardBordered
                    scroll={{ x: 800 }}
                    dataSource={filteredMembers}
                    pagination={{
                        showTotal(total, range) {
                            return (
                                <Typography.Text>
                                    <Typography.Text type="secondary">
                                        {range[0]} - {range[1]}
                                    </Typography.Text>
                                    {' of '}
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        {total}
                                    </Typography.Text>
                                </Typography.Text>
                            )
                        },
                    }}
                    style={{
                        // padding: '0 12px 0',
                        borderRadius: 10,
                    }}
                    onChange={(pagination: any, filters: any) => {
                        // eslint-disable-next-line no-console
                        // console.log(filters);
                        localStorage.setItem(
                            'personnelFilters',
                            JSON.stringify(filters['role'])
                        )
                        setCurrentFilters(filters['role'])
                    }}
                    columns={columns}
                    toolBarRender={false}
                />
            </div>

            <br />
            <br />
            <br />
            <br />
        </>
    )
}

export default MyPersonnel
