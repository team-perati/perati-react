import {
    ArrowLeftOutlined,
    InfoCircleOutlined,
    LoadingOutlined,
    PlusOutlined,
    UploadOutlined,
} from '@ant-design/icons'
import {
    ProForm,
    ProFormDatePicker,
    ProFormDigit,
    ProFormSelect,
    ProFormText,
    ProFormTextArea,
} from '@ant-design/pro-components'
import {
    Button,
    Card,
    Col,
    Grid,
    Image,
    message,
    Row,
    Tooltip,
    Typography,
    Upload,
    UploadProps,
} from 'antd'
import { addDoc, collection, doc, setDoc, updateDoc } from 'firebase/firestore'
import moment from 'moment'
import { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
    PERSONNEL_REPOSITORY,
    TEAM_REPOSITORY,
    employmentStatusOptions,
} from '../../../data/repositories/constants'
import { Personnel } from '../../../domain/entities/Transport'
import { auth, db, storage } from '../../boot'
import { useAppDispatch, useAppSelector } from '../../store'
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage'
import PhoneInputWithCountrySelect from 'react-phone-number-input'
import 'react-phone-number-input/style.css'
import { memberStateInitialValues } from '../Member/UpdateMember'
// import { addTeamMember } from '@/app/redux/team/team.action'
import { updateTeamState } from '../../redux/team/team.slice'
import {
    EmailAuthProvider,
    reauthenticateWithCredential,
    updatePassword,
} from 'firebase/auth'
const DriverContainer = () => {
    const [form] = ProForm.useForm()
    const [passForm] = ProForm.useForm()
    const [loading, setLoading] = useState(false)
    const [isEdit, setIsEdit] = useState(false)
    const [isPersonal, setIsPersonal] = useState(false)
    const { styles, activeTeam, email, currentTeamMembers } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
            currentTeamMembers: state.team.currentTeamMembers,
        }),
        shallowEqual
    )
    const navigate = useNavigate()

    const handleUpdate = async () => {
        await form.validateFields()
        form.submit()
    }
    const dispatch = useAppDispatch()

    const handlePassForm = async (data: any) => {
        const credential = EmailAuthProvider.credential(
            email,
            data.currentPassword
        )

        // Prompt the user to re-provide their sign-in credentials
        const user = auth.currentUser
        if (!user) return
        try {
            const response = await reauthenticateWithCredential(
                user,
                credential
            )
            await updatePassword(response.user, data.newPassword)
            message.destroy()
            message.success('Password updated successfully', 5)
            passForm.resetFields()
        } catch (err) {
            if (err instanceof Error) {
                message.error(err.message)
            } else {
                message.error('An unknown error occurred.')
            }
        }
    }
    const handleFinish = async (data: any) => {
        setLoading(true)

        const payload: any = {
            ...memberStateInitialValues,
            ...data,
            isPWD: data.isPWD || false,
            isSeniorCitizen: data.isSeniorCitizen || false,
            startDate: moment(data.startDate).unix(),
            birthdate: moment(data.birthdate).unix(),
            partnerCode: activeTeam,
            creation: moment().unix(),
            modified: moment().unix(),
            modifiedBy: email,
            isRemoved: false,
            displayName: data.firstName + ' ' + data.lastName,
            regularLeaveDays: data.regularLeaveDays || 12,
            parentLeaveDays:
                data.parentLeaveDays || data.gender === 'male' ? 7 : 78,
            activeTeam,
            myTeams: [activeTeam],
            type: 'admin',
        }
        if (!payload.status) {
            payload.status = 'active'
        }
        if (!isEdit) {
            const respData = await addDoc(
                collection(db, PERSONNEL_REPOSITORY),
                payload
            )

            payload.memberId = respData.id
            payload.id = respData.id
            await setDoc(
                doc(db, TEAM_REPOSITORY, activeTeam, 'members', respData.id),
                payload
            )
            // const res = await addTeamMember(payload, activeTeam)
            // message.success('successfully added member')
            setLoading(false)
            form.resetFields()
            // if (typeof res === 'string') {
            // }
            dispatch(
                updateTeamState({
                    currentTeamMembers: [...currentTeamMembers, payload],
                })
            )
        } else {
            // eslint-disable-next-line
            const { creation, ...rest } = payload
            await updateDoc(
                doc(db, PERSONNEL_REPOSITORY, params.personnelId as string),
                rest
            )
        }

        // await dispatch(addExpense(payload))
        form.resetFields()
        const msg = isEdit
            ? 'Employee successfully updated'
            : 'Employee successfully added'
        message.destroy()
        message.success(msg)
        setLoading(false)
        navigate(-1)
    }
    const params = useParams()
    const location = useLocation()
    useEffect(() => {
        if (!params.personnelId || !location.state) return
        form.setFieldsValue({
            ...location.state,
            birthdate: moment.unix(location.state.birthdate),
            startDate: moment.unix(location.state.startDate),
        })
        if (location.state.phone) {
            setValue(location.state.phone)
        }
        if (location.state.idUrl) {
            setImageUrl(location.state.idUrl)
        }
        setIsEdit(true)
        if (location.search && location.search.includes('personal')) {
            setIsPersonal(true)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params, location])
    const [imageUrl, setImageUrl] = useState<string>()

    const getBase64 = (img: any, callback: (url: string) => void) => {
        const reader = new FileReader()
        reader.addEventListener('load', () => callback(reader.result as string))
        reader.readAsDataURL(img)
    }

    const beforeUpload = (file: any) => {
        const isJpgOrPng =
            file.type === 'image/jpeg' || file.type === 'image/png'
        if (!isJpgOrPng) {
            message.error('You can only upload JPG/PNG file!')
        }
        const isLt2M = file.size / 1024 / 1024 < 2
        if (!isLt2M) {
            message.error('Image must smaller than 2MB!')
        }
        return isJpgOrPng && isLt2M
    }
    const handleUploadChange = async (files: any) => {
        const logoRef = ref(
            storage,
            `/${activeTeam}/personnel/${moment().unix()}/${files.file.name}`
        )
        const uploadTask = uploadBytesResumable(
            logoRef,
            files.file.originFileObj
        )
        uploadTask.on(
            'state_changed',
            (snapshot) => {
                // Observe state change events such as progress, pause, and resume
                // Get task progress, including the number of bytes uploaded and the total number of bytes to be uploaded
                switch (snapshot.state) {
                    case 'paused':
                        // eslint-disable-next-line no-console
                        console.log('Upload is paused')
                        break
                    case 'running':
                        // eslint-disable-next-line no-console
                        console.log('Upload is running')
                        break
                }
            },
            (error) => {
                // Handle unsuccessful uploads
                setLoading(false)
            },
            () => {
                // Handle successful uploads on complete
                // For instance, get the download URL: https://firebasestorage.googleapis.com/...
                getDownloadURL(uploadTask.snapshot.ref).then(
                    async (downloadURL) => {
                        setImageUrl(downloadURL)
                        setLoading(false)
                        await updateDoc(
                            doc(
                                db,
                                PERSONNEL_REPOSITORY,
                                params.personnelId as string
                            ),
                            {
                                idUrl: downloadURL,
                            }
                        )
                    }
                )
            }
        )
    }
    const handleChange: UploadProps['onChange'] = (info: any) => {
        if (info.file.status === 'uploading') {
            setLoading(true)
            handleUploadChange(info)
            return
        }
        if (info.file.status === 'done') {
            // Get this url from response in real world.
            getBase64(info.file.originFileObj as any, (url) => {
                setLoading(false)
                setImageUrl(url)
            })
        }
    }
    const uploadButton = (
        <div>
            {loading ? <LoadingOutlined /> : <PlusOutlined />}
            <div style={{ marginTop: 8 }}>Upload</div>
        </div>
    )

    const { xs } = Grid.useBreakpoint()
    const [value, setValue] = useState('')
    const [gender, setGender] = useState('')
    const [position, setPosition] = useState('')
    const handleSelectGender = (gender: any) => {
        setGender(gender)
    }
    const onSelectPosition = (position: any) => {
        setPosition(position)
    }
    return (
        <div
            style={{
                paddingTop: 24,
                maxWidth: 936,
                width: xs ? '100%' : undefined,
            }}
        >
            <Row gutter={[12, 12]}>
                <Col span={isEdit ? 16 : undefined}>
                    <Card
                        bodyStyle={{}}
                        title={
                            <Row>
                                <Col span={8}>
                                    <Button
                                        type="link"
                                        onClick={() => navigate(-1)}
                                    >
                                        <ArrowLeftOutlined
                                            style={{ fontSize: 18 }}
                                        />
                                    </Button>
                                </Col>
                                {isPersonal ? (
                                    <Col span={8}>Update Information</Col>
                                ) : (
                                    <Col span={8}>
                                        {isEdit ? 'Update' : 'New'} Employee
                                    </Col>
                                )}
                                <Col span={8}></Col>
                            </Row>
                        }
                    >
                        <ProForm<Personnel>
                            form={form}
                            onFinish={handleFinish}
                            initialValues={{}}
                            // onValuesChange={onValuesChange}
                            autoFocusFirstInput
                            submitter={false}
                        >
                            <ProForm.Item
                                label={
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        Employee Information
                                    </Typography.Text>
                                }
                            >
                                <Row gutter={[12, 12]}>
                                    <Col span={8}>
                                        <ProFormText
                                            rules={[
                                                {
                                                    required: true,
                                                },
                                            ]}
                                            label="First Name"
                                            name="firstName"
                                        />
                                    </Col>
                                    <Col span={8}>
                                        <ProFormText
                                            rules={[
                                                {
                                                    required: true,
                                                },
                                            ]}
                                            label="Last Name"
                                            name="lastName"
                                        />
                                    </Col>
                                    <Col span={8}>
                                        <ProFormText
                                            label="Middle Name"
                                            name="middleName"
                                        />
                                    </Col>
                                </Row>

                                <Row gutter={[12, 12]}>
                                    <Col span={12}>
                                        <ProFormDatePicker
                                            rules={[
                                                {
                                                    required: true,
                                                },
                                            ]}
                                            name="birthdate"
                                            label={'Birth Date'}
                                            fieldProps={{
                                                style: {
                                                    width: '100%',
                                                },
                                            }}
                                        />
                                    </Col>
                                    <Col span={12}>
                                        <ProFormSelect
                                            rules={[
                                                {
                                                    required: true,
                                                },
                                            ]}
                                            options={[
                                                {
                                                    label: 'Male',
                                                    value: 'male',
                                                },
                                                {
                                                    label: 'Female',
                                                    value: 'female',
                                                },
                                            ]}
                                            name="gender"
                                            label={'Gender'}
                                            fieldProps={{
                                                onSelect: handleSelectGender,
                                            }}
                                        />
                                    </Col>
                                </Row>
                                <Row gutter={[12, 12]}>
                                    <Col span={12}>
                                        <ProFormText
                                            rules={[
                                                {
                                                    required: true,
                                                },
                                            ]}
                                            label={'Phone Number'}
                                            name="phone"
                                        >
                                            <PhoneInputWithCountrySelect
                                                placeholder="Enter phone number"
                                                value={value}
                                                name="phone"
                                                international
                                                defaultCountry="PH"
                                                className="ant-input"
                                                style={{ border: 'none' }}
                                                countryCallingCodeEditable={
                                                    false
                                                }
                                                onChange={(number) => {
                                                    setValue(number || '')
                                                    form.setFieldsValue({
                                                        phone: number,
                                                    })
                                                }}
                                            />
                                        </ProFormText>
                                    </Col>
                                    <Col span={12}>
                                        <ProFormText
                                            rules={[
                                                {
                                                    required: true,
                                                    type: 'email',
                                                },
                                            ]}
                                            label={'Email'}
                                            name="email"
                                        />
                                    </Col>
                                </Row>
                                <ProFormTextArea
                                    rules={[
                                        {
                                            required: true,
                                        },
                                    ]}
                                    label={'Address'}
                                    name="address"
                                />

                                <Row gutter={[12, 12]}>
                                    <Col span={12}>
                                        <ProFormSelect
                                            rules={[
                                                {
                                                    required: true,
                                                },
                                            ]}
                                            options={[
                                                {
                                                    label: 'Single',
                                                    value: 'single',
                                                },
                                                {
                                                    label: 'Maried',
                                                    value: 'maried',
                                                },
                                                {
                                                    label: 'Widowed',
                                                    value: 'widowed',
                                                },
                                                {
                                                    label: 'Divorced',
                                                    value: 'divorced',
                                                },
                                                {
                                                    label: 'Separated',
                                                    value: 'separated',
                                                },
                                            ]}
                                            label={'Civil Status'}
                                            name="maritalStatus"
                                        />
                                    </Col>
                                    <Col span={12}>
                                        <ProFormText
                                            label={'TIN Number'}
                                            name="tinNumber"
                                        />
                                    </Col>
                                </Row>

                                <Row gutter={[12, 12]}>
                                    <Col span={12}>
                                        <ProFormText
                                            label={
                                                'Highest Educational Attainment'
                                            }
                                            name="highestEducationalAttainment"
                                        />
                                    </Col>
                                    <Col span={12}>
                                        {!isPersonal && (
                                            <ProFormDigit
                                                name={'accountNumber'}
                                                label="Employee No."
                                                fieldProps={{
                                                    style: {
                                                        width: '100%',
                                                    },
                                                }}
                                            />
                                        )}
                                    </Col>
                                </Row>

                                <Row>
                                    <Col span={12}></Col>
                                </Row>
                            </ProForm.Item>

                            {/* <ProFormDatePicker
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required.',
                                    },
                                ]}
                                name={'startDate'}
                                label="Start Date"
                                width={'sm'}
                            /> */}
                            {/* <ProFormCheckbox name="isPWD">
                                Person With Disablity (PWD)
                            </ProFormCheckbox> */}

                            {!isPersonal && (
                                <ProForm.Item
                                    label={
                                        <Typography.Text
                                            style={{ fontWeight: 'bold' }}
                                        >
                                            Employment Information
                                        </Typography.Text>
                                    }
                                >
                                    <Row gutter={[12, 12]}>
                                        <Col span={12}>
                                            <ProFormDigit
                                                rules={[
                                                    {
                                                        required: true,
                                                    },
                                                ]}
                                                name={'salary'}
                                                label="Daily Salary"
                                                fieldProps={{
                                                    style: {
                                                        width: '100%',
                                                    },
                                                }}
                                            />
                                        </Col>
                                        <Col span={12}>
                                            <ProFormDatePicker
                                                rules={[
                                                    {
                                                        required: true,
                                                    },
                                                ]}
                                                name={'startDate'}
                                                label="Start Date"
                                                fieldProps={{
                                                    style: {
                                                        width: '100%',
                                                    },
                                                }}
                                            />
                                        </Col>
                                    </Row>
                                    <Row gutter={[12, 12]}>
                                        <Col span={12}>
                                            <ProFormSelect
                                                rules={[
                                                    {
                                                        required: true,
                                                    },
                                                ]}
                                                options={[
                                                    {
                                                        value: 'accounting_manager',
                                                        label: 'Accounting Manager',
                                                    },
                                                    {
                                                        value: 'administrative_staff',
                                                        label: 'Administrative Staff',
                                                    },
                                                    {
                                                        value: 'chairman',
                                                        label: 'Chairman',
                                                    },
                                                    {
                                                        value: 'assistant',
                                                        label: 'Conductor/Assistant',
                                                    },
                                                    {
                                                        value: 'data_analyst',
                                                        label: 'Data Analyst',
                                                    },
                                                    {
                                                        value: 'dispatcher',
                                                        label: 'Dispatcher',
                                                    },
                                                    {
                                                        value: 'driver',
                                                        label: 'Driver',
                                                    },
                                                    {
                                                        value: 'finance_officer',
                                                        label: 'Finance Officer',
                                                    },
                                                    {
                                                        value: 'general_manager',
                                                        label: 'General Manager',
                                                    },
                                                    {
                                                        value: 'hr_manager',
                                                        label: 'HR Manager',
                                                    },
                                                    {
                                                        value: 'it_support',
                                                        label: 'IT Support',
                                                    },
                                                    {
                                                        value: 'liason',
                                                        label: 'Liason',
                                                    },
                                                    {
                                                        value: 'maintenance_staff',
                                                        label: 'Maintenance Staff',
                                                    },
                                                    {
                                                        value: 'mechanic',
                                                        label: 'Mechanic',
                                                    },
                                                    {
                                                        value: 'regular_member',
                                                        label: 'Regular Member',
                                                    },
                                                    {
                                                        value: 'secretary',
                                                        label: 'Secretary',
                                                    },
                                                    {
                                                        value: 'taxi_operator',
                                                        label: 'Taxi Operator',
                                                    },
                                                    {
                                                        value: 'ticketing_staff',
                                                        label: 'Ticketing Staff',
                                                    },
                                                    {
                                                        value: 'public_assistant_officer',
                                                        label: 'Public Assistant Officer',
                                                    },
                                                    {
                                                        value: 'puj_operator',
                                                        label: 'PUJ Operator',
                                                    },
                                                    {
                                                        value: 'washer',
                                                        label: 'Washer',
                                                    },
                                                    // {
                                                    //     value: 'operations_manager',
                                                    //     label: 'Operations Manager',
                                                    // },
                                                    // {
                                                    //     value: 'customer_service_representative',
                                                    //     label: 'Customer Service Representative',
                                                    // },
                                                    // {
                                                    //     value: 'marketing_sales',
                                                    //     label: 'Marketing and Sales',
                                                    // },
                                                ]}
                                                name="role"
                                                label={'Position'}
                                                fieldProps={{
                                                    onSelect: onSelectPosition,
                                                }}
                                            />
                                        </Col>
                                        <Col span={12}>
                                            <ProFormSelect
                                                rules={[
                                                    {
                                                        required: true,
                                                    },
                                                ]}
                                                options={
                                                    employmentStatusOptions
                                                }
                                                initialValue={'probationary'}
                                                name="employmentStatus"
                                                label={'Status'}
                                            />
                                        </Col>
                                    </Row>
                                    {position === 'driver' ? (
                                        <Row gutter={[12, 12]}>
                                            <Col span={12}>
                                                <ProFormText
                                                    rules={[
                                                        {
                                                            required: true,
                                                        },
                                                    ]}
                                                    label={"Driver's License"}
                                                    name="license"
                                                />
                                            </Col>
                                            <Col span={12}>
                                                <ProFormText
                                                    rules={[
                                                        {
                                                            required: true,
                                                        },
                                                    ]}
                                                    label={'License Code'}
                                                    name="licenseCode"
                                                />
                                            </Col>
                                        </Row>
                                    ) : null}
                                    <Row gutter={[12, 12]}>
                                        <Col span={12}>
                                            <ProFormSelect
                                                rules={[
                                                    {
                                                        required: true,
                                                    },
                                                ]}
                                                name={'contractTerm'}
                                                label="Type"
                                                fieldProps={{
                                                    style: {
                                                        width: '100%',
                                                    },
                                                }}
                                                options={[
                                                    {
                                                        value: 'indefinite',
                                                        label: 'Indefinite or Permanent',
                                                    },
                                                    {
                                                        value: 'fixed-term',
                                                        label: 'Fixed-Term',
                                                    },
                                                    {
                                                        value: 'probationary',
                                                        label: 'Probationary',
                                                    },
                                                    {
                                                        value: 'casual',
                                                        label: 'Casual or Temporary',
                                                    },
                                                    {
                                                        value: 'part-time',
                                                        label: 'Part-Time',
                                                    },
                                                    {
                                                        value: 'job-order',
                                                        label: 'Job Order',
                                                    },
                                                    {
                                                        value: 'agency',
                                                        label: 'Agency',
                                                    },
                                                ]}
                                            />
                                        </Col>
                                        <Col span={12}>
                                            <ProFormDigit
                                                name={
                                                    'monthlyShareCapitalDeductions'
                                                }
                                                label="Monthly Share Capital Deductions"
                                                fieldProps={{
                                                    style: {
                                                        width: '100%',
                                                    },
                                                }}
                                            />
                                        </Col>
                                    </Row>
                                </ProForm.Item>
                            )}
                            {!isPersonal && (
                                <ProForm.Item
                                    label={
                                        <Typography.Text
                                            style={{ fontWeight: 'bold' }}
                                        >
                                            Employment Benefits (
                                            <Typography.Text type="secondary">
                                                Leave blank if not yet available
                                            </Typography.Text>
                                            )
                                        </Typography.Text>
                                    }
                                >
                                    {!isPersonal && (
                                        <Row gutter={[12, 12]}>
                                            <Col span={8}>
                                                <ProFormDigit
                                                    name={'sickLeaveBalance'}
                                                    label="Sick Leave Balance"
                                                    fieldProps={{
                                                        style: {
                                                            width: '100%',
                                                        },
                                                    }}
                                                />
                                            </Col>
                                            <Col span={8}>
                                                <ProFormDigit
                                                    name={'vacationLeaveBalance'}
                                                    label="Sick Leave Balance"
                                                    fieldProps={{
                                                        style: {
                                                            width: '100%',
                                                        },
                                                    }}
                                                />
                                            </Col>
                                            {gender === 'male' ? (
                                                <Col span={8}>
                                                    <ProFormDigit
                                                        name={
                                                            'paternityLeaveBalance'
                                                        }
                                                        label="Paternity Leave Balance"
                                                        fieldProps={{
                                                            style: {
                                                                width: '100%',
                                                            },
                                                        }}
                                                    />
                                                </Col>
                                            ) : (
                                                <Col span={8}>
                                                    <ProFormDigit
                                                        name={
                                                            'maternityLeaveBalance'
                                                        }
                                                        label="Maternity Leave Balance"
                                                        fieldProps={{
                                                            style: {
                                                                width: '100%',
                                                            },
                                                        }}
                                                    />
                                                </Col>
                                            )}
                                        </Row>
                                    )}
                                    <ProFormText
                                        name="sss"
                                        width={'md'}
                                        label={
                                            <div>
                                                SSS Member I.D{' '}
                                                <Tooltip
                                                    color={styles.primary}
                                                    title={
                                                        <div>
                                                            <Typography.Text
                                                                style={{
                                                                    fontWeight:
                                                                        'bold',
                                                                    color: 'white',
                                                                }}
                                                            >
                                                                Below ₱20,000:
                                                            </Typography.Text>
                                                            <br />
                                                            4.5% of monthly Income.
                                                            <br />
                                                            Employer 9.5%
                                                            <br />
                                                            <Typography.Text
                                                                style={{
                                                                    fontWeight:
                                                                        'bold',
                                                                    color: 'white',
                                                                }}
                                                            >
                                                                Above ₱20,000:
                                                            </Typography.Text>{' '}
                                                            <br />
                                                            Employee ₱900. <br />
                                                            Employer ₱1900.
                                                        </div>
                                                    }
                                                >
                                                    <InfoCircleOutlined
                                                        style={{
                                                            fontSize: 16,
                                                            marginLeft: 6,
                                                            color: styles.primary,
                                                            fontWeight: 'bold',
                                                        }}
                                                    />
                                                </Tooltip>
                                            </div>
                                        }
                                    />

                                    <ProFormText
                                        name="philhealth"
                                        width={'md'}
                                        label={
                                            <div>
                                                PhilHealth I.D Number{' '}
                                                <Tooltip
                                                    color={styles.primary}
                                                    title="4.5% of monthly income."
                                                >
                                                    <InfoCircleOutlined
                                                        style={{
                                                            fontSize: 16,
                                                            marginLeft: 6,
                                                            color: styles.primary,
                                                            fontWeight: 'bold',
                                                        }}
                                                    />
                                                </Tooltip>
                                            </div>
                                        }
                                    />

                                    <ProFormText
                                        label={
                                            <div>
                                                Pag-IBIG MID Number{' '}
                                                <Tooltip
                                                    color={styles.primary}
                                                    title="₱100 employee. ₱100 employer"
                                                >
                                                    <InfoCircleOutlined
                                                        style={{
                                                            fontSize: 16,
                                                            marginLeft: 6,
                                                            color: styles.primary,
                                                            fontWeight: 'bold',
                                                        }}
                                                    />
                                                </Tooltip>
                                            </div>
                                        }
                                        name="pagibig"
                                        width={'md'}
                                    />
                                </ProForm.Item>
                            )}
                            <ProForm.Item
                                label={
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        In case of Emergency
                                    </Typography.Text>
                                }
                            >
                                <Row gutter={[12, 12]}>
                                    <Col span={12}>
                                        <ProFormText
                                            label={'Contact Name'}
                                            name="emergencyName"
                                        />
                                    </Col>
                                    <Col span={12}>
                                        <ProFormText
                                            label={'Contact Number'}
                                            name="emergencyPhone"
                                        />
                                    </Col>
                                </Row>

                                <ProFormTextArea
                                    label={'Contact Address'}
                                    name="emergencyContactAddress"
                                />
                            </ProForm.Item>
                            <Row gutter={[24, 24]}>
                                <Col span={12}>
                                    <Button
                                        size="large"
                                        loading={loading}
                                        // disabled={password.length > 1 && email.length > 1 ? false : true}
                                        style={{
                                            fontWeight: 'bold',
                                            width: '100%',
                                        }}
                                        onClick={() => navigate(-1)}
                                    >
                                        Cancel
                                    </Button>
                                </Col>
                                <Col span={12}>
                                    {isEdit ? (
                                        <Button
                                            size="large"
                                            loading={loading}
                                            // disabled={password.length > 1 && email.length > 1 ? false : true}
                                            style={{
                                                fontWeight: 'bold',
                                                width: '100%',
                                                color: 'white',
                                                backgroundColor: styles.primary,
                                            }}
                                            onClick={handleUpdate}
                                        >
                                            Update
                                        </Button>
                                    ) : (
                                        <Button
                                            htmlType="submit"
                                            size="large"
                                            loading={loading}
                                            // disabled={password.length > 1 && email.length > 1 ? false : true}
                                            style={{
                                                fontWeight: 'bold',
                                                width: '100%',
                                                color: 'white',
                                                backgroundColor: styles.primary,
                                            }}
                                        >
                                            Submit
                                        </Button>
                                    )}
                                </Col>
                            </Row>
                        </ProForm>
                    </Card>
                </Col>
                {isEdit && (
                    <Col span={8}>
                        <Card headStyle={{ height: 64 }}>
                            <Row>
                                <Col span={14}>
                                    <Card.Meta
                                        title="Picture"
                                        description="Photo identification"
                                    />
                                </Col>
                                <Col span={10}>
                                    {imageUrl ? (
                                        <div>
                                            <Image
                                                src={imageUrl}
                                                alt="avatar"
                                                style={{ width: '100%' }}
                                            />
                                            <Upload
                                                showUploadList={false}
                                                beforeUpload={beforeUpload}
                                                multiple={false}
                                                customRequest={() => null}
                                                onChange={handleChange}
                                            >
                                                <Button
                                                    type="text"
                                                    icon={<UploadOutlined />}
                                                >
                                                    Replace
                                                </Button>
                                            </Upload>
                                        </div>
                                    ) : (
                                        <div>
                                            <Upload
                                                name="avatar"
                                                listType="picture-card"
                                                className="avatar-uploader"
                                                showUploadList={false}
                                                beforeUpload={beforeUpload}
                                                multiple={false}
                                                customRequest={() => null}
                                                onChange={handleChange}
                                            >
                                                {uploadButton}
                                            </Upload>
                                        </div>
                                    )}
                                </Col>
                            </Row>
                        </Card>
                        {isPersonal && (
                            <>
                                <br />
                                <Card title={'Change Password'}>
                                    <ProForm
                                        form={passForm}
                                        onFinish={handlePassForm}
                                    >
                                        <ProFormText.Password
                                            name="currentPassword"
                                            label="Current Password"
                                            rules={[
                                                {
                                                    required: true,
                                                    message:
                                                        'Please enter your current password',
                                                },
                                            ]}
                                        />
                                        <ProFormText.Password
                                            name="newPassword"
                                            label="New Password"
                                            rules={[
                                                {
                                                    required: true,
                                                    message:
                                                        'Please enter your new password',
                                                },
                                                {
                                                    min: 8,
                                                    message:
                                                        'Password must be at least 8 characters',
                                                },
                                            ]}
                                        />
                                        <ProFormText.Password
                                            name="confirmNewPassword"
                                            label="Confirm New Password"
                                            dependencies={['newPassword']}
                                            rules={[
                                                {
                                                    required: true,
                                                    message:
                                                        'Please confirm your new password',
                                                },
                                                ({ getFieldValue }) => ({
                                                    validator(_, value) {
                                                        if (
                                                            !value ||
                                                            getFieldValue(
                                                                'newPassword'
                                                            ) === value
                                                        ) {
                                                            return Promise.resolve()
                                                        }
                                                        return Promise.reject(
                                                            new Error(
                                                                'New passwords do not match'
                                                            )
                                                        )
                                                    },
                                                }),
                                            ]}
                                        />
                                    </ProForm>
                                </Card>
                            </>
                        )}
                    </Col>
                )}
            </Row>
        </div>
    )
}

export default DriverContainer
