import { PlusOutlined } from "@ant-design/icons";
import { ProFormDatePicker } from "@ant-design/pro-components";
import { Row, Col, Button, Input, message, Upload, } from "antd";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import moment from "moment";
import { useEffect, useState } from "react";
import { FaTrash } from "react-icons/fa";
import { shallowEqual } from "react-redux";
import { storage } from "../../../boot";
import { updateTeam } from "../../../redux/team/team.action";
import { useAppDispatch, useAppSelector } from "../../../store";
import { SettingsTitle, SettingsDescription } from "./template";

const Branch = () => {
    const dispatch = useAppDispatch()
    const [loading, setLoading] = useState(false)

    const {
        activeTeam,
        styles,
        currentTeamPermission,
        address,
        name,
        contactInfo,
        email,
        phone,
        retainedEarnings,
        vision,
        mission,
        coreValuesTeam,
        registrationNumber,
        registrationDate,
        socialGoalsTeam,
        logoUrl,
        headline
    } = useAppSelector(
        (state) => ({
            address: state.team.selectedTeamData.address || '',
            logoUrl: state.team.selectedTeamData.logoUrl || '',
            headline: state.team.selectedTeamData.headline || '',
            coreValuesTeam: state.team.selectedTeamData.coreValues || ["", "", ""],
            socialGoalsTeam: state.team.selectedTeamData.socialGoals || ["", "", ""],
            name: state.team.selectedTeamData.name || '',
            contactInfo: state.team.selectedTeamData.contactInfo || '',
            registrationNumber: state.team.selectedTeamData.registrationNumber || '',
            registrationDate: state.team.selectedTeamData.registrationDate || moment().unix(),
            vision: state.team.selectedTeamData.vision || '',
            mission: state.team.selectedTeamData.mission || '',
            email: state.team.selectedTeamData.email || '',
            phone: state.team.selectedTeamData.phone || '',
            retainedEarnings: state.team.selectedTeamData.retainedEarnings || 0,
            styles: state.styles,
            currentTeamPermission: state.team.currentTeamPermission,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )

    const [values, setValues] = useState<{
        address: string;
        name: string;
        contactInfo: string;
        email: string;
        phone: string;
        retainedEarnings: number
        mission: string;
        vision: string;
        coreValues: string[];
        registrationNumber: string
        registrationDate: number
        headline: string
    }>({
        address,
        name,
        contactInfo,
        email,
        phone,
        retainedEarnings,
        mission: '',
        vision: '',
        headline: '',
        registrationNumber: '',
        registrationDate: 0,
        coreValues: ["", "", ""]
    })
    const handleValuesChange = (name: string, val: any) => {
        setValues({
            ...values,
            [name]: val
        })
    }
    const [coreValues, setCoreValues] = useState(['', '', ''])
    const [socialGoals, setSocialGoals] = useState(['', '', ''])
    const handleCoreValuesChange = (val: any, idx: number) => {
        const newVals = [...coreValues]
        newVals[idx] = val
        setCoreValues(newVals)
    }
    const handleSocialGoalsChange = (val: any, idx: number) => {
        const newVals = [...socialGoals]
        newVals[idx] = val
        setSocialGoals(newVals)
    }

    const addCoreValue = () => {
        setCoreValues([...coreValues, ""])
    }

    const handleSave = async () => {

        setLoading(true)
        await dispatch(
            updateTeam(
                {
                    ...values,
                    coreValues,
                    socialGoals,
                    id: activeTeam
                }
            )
        )
        message.success('Successfully updated branch settings.')
        setLoading(false)
    }
    useEffect(() => {
        setSocialGoals(socialGoalsTeam)
        setCoreValues(coreValuesTeam)
        const time = setTimeout(() => {
            setValues({
                address,
                name,
                contactInfo,
                email,
                phone,
                retainedEarnings,
                vision,
                mission,
                coreValues: [],
                registrationNumber,
                registrationDate,
                headline
            })
        }, (3000))

        return () => clearTimeout(time)
    }, [address, name, headline, contactInfo, email, phone, retainedEarnings, vision, mission, registrationNumber, registrationDate, socialGoalsTeam, coreValuesTeam])
    const [fileUrl, setFileUrl] = useState('')

    const handleUploadChange = async (files: any) => {
        // eslint-disable-next-line no-console
        console.log(files);

        const logoRef = ref(storage, `/${activeTeam}/${moment().unix()}/${files.file.name}`);
        const uploadTask = uploadBytesResumable(logoRef, files.file.originFileObj)
        uploadTask.on('state_changed',
            (snapshot) => {
                // Observe state change events such as progress, pause, and resume
                // Get task progress, including the number of bytes uploaded and the total number of bytes to be uploaded
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                // eslint-disable-next-line no-console
                console.log('Upload is ' + progress + '% done');
                switch (snapshot.state) {
                    case 'paused':
                        // eslint-disable-next-line no-console
                        console.log('Upload is paused');
                        break;
                    case 'running':
                        // eslint-disable-next-line no-console
                        console.log('Upload is running');
                        break;
                }
            },
            (error) => {
                // Handle unsuccessful uploads
            },
            () => {
                // Handle successful uploads on complete
                // For instance, get the download URL: https://firebasestorage.googleapis.com/...
                getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
                    // eslint-disable-next-line no-console
                    console.log('File available at', downloadURL);
                    setFileUrl(downloadURL)
                });
            }
        );
    }

    useEffect(() => {

        const time = setTimeout(() => {
            dispatch(updateTeam({
                logoUrl: fileUrl,
                id: activeTeam
            }))
        }, 1000)

        return () => clearTimeout(time)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fileUrl])

    useEffect(() => {
        if (!logoUrl) return
        setFileUrl(logoUrl)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [logoUrl])
    // eslint-disable-next-line no-console
    console.log(logoUrl, fileUrl);

    return (
        <>
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Logo</SettingsTitle>
                            <SettingsDescription>
                                Image to be displayed in landing page.
                            </SettingsDescription>
                            <img
                                style={{
                                    width: "auto",
                                    maxHeight: 200,
                                    border: "1px solid #f3f3f3"
                                }}
                                src={fileUrl}
                                alt={"logo company"}
                            // src={"https://skillings-bucket-sea.s3.ap-southeast-1.amazonaws.com/company/1j1tifokn"}
                            />
                            <br />
                            <Row>
                                <Upload
                                    multiple={false}
                                    accept="image/*"
                                    onChange={handleUploadChange} listType={'picture'}
                                    showUploadList={false}
                                >
                                    <Button>
                                        <PlusOutlined /> {fileUrl ? "Replace" : "Upload"}
                                    </Button>
                                </Upload>
                            </Row>
                        </Col>
                    </Row>
                </div>

            </div>

            <br />
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Name</SettingsTitle>
                            <SettingsDescription>
                                The name or identifier of the branch.
                            </SettingsDescription>
                            <Input
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                style={{
                                    width: "50%",
                                }}
                                value={values.name}
                                onChange={(e) => handleValuesChange('name', e.target.value)}
                            />
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>

                    <Row justify={'space-between'} wrap={false}>
                        <Col>

                        </Col>
                        <Col>
                            {currentTeamPermission.role === 'viewer' ||
                                currentTeamPermission.status !== 'accepted' ? (
                                <Button disabled>Save</Button>
                            ) : (
                                <Button
                                    loading={loading}
                                    onClick={handleSave}
                                    style={{
                                        backgroundColor: styles.primary,
                                        color: 'white',
                                    }}
                                >
                                    Save
                                </Button>
                            )}
                        </Col>
                    </Row>
                </div>
            </div>


            <br />
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Headline</SettingsTitle>
                            <SettingsDescription>
                                Text to be displayed below the name of the cooperative.
                            </SettingsDescription>
                            <Input
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                style={{
                                    width: "50%",
                                }}
                                value={values.headline}
                                onChange={(e) => handleValuesChange('headline', e.target.value)}
                            />
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>

                    <Row justify={'space-between'} wrap={false}>
                        <Col>

                        </Col>
                        <Col>
                            {currentTeamPermission.role === 'viewer' ||
                                currentTeamPermission.status !== 'accepted' ? (
                                <Button disabled>Save</Button>
                            ) : (
                                <Button
                                    loading={loading}
                                    onClick={handleSave}
                                    style={{
                                        backgroundColor: styles.primary,
                                        color: 'white',
                                    }}
                                >
                                    Save
                                </Button>
                            )}
                        </Col>
                    </Row>
                </div>
            </div>

            <br />
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Address</SettingsTitle>
                            <SettingsDescription>
                                The physical address of the branch.
                            </SettingsDescription>
                            <Input.TextArea
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                value={values.address}
                                onChange={(e) => handleValuesChange('address', e.target.value)}
                            />
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>

                    <Row justify={'space-between'} wrap={false}>
                        <Col>

                        </Col>
                        <Col>
                            {currentTeamPermission.role === 'viewer' ||
                                currentTeamPermission.status !== 'accepted' ? (
                                <Button disabled>Save</Button>
                            ) : (
                                <Button
                                    loading={loading}
                                    onClick={handleSave}
                                    style={{
                                        backgroundColor: styles.primary,
                                        color: 'white',
                                    }}
                                >
                                    Save
                                </Button>
                            )}
                        </Col>
                    </Row>
                </div>
            </div>


            <br />
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Registration Number</SettingsTitle>
                            <Input.TextArea
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                value={values.registrationNumber}
                                onChange={(e) => handleValuesChange('registrationNumber', e.target.value)}
                            />
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>

                    <Row justify={'space-between'} wrap={false}>
                        <Col>

                        </Col>
                        <Col>
                            {currentTeamPermission.role === 'viewer' ||
                                currentTeamPermission.status !== 'accepted' ? (
                                <Button disabled>Save</Button>
                            ) : (
                                <Button
                                    loading={loading}
                                    onClick={handleSave}
                                    style={{
                                        backgroundColor: styles.primary,
                                        color: 'white',
                                    }}
                                >
                                    Save
                                </Button>
                            )}
                        </Col>
                    </Row>
                </div>
            </div>


            <br />
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Registration Date</SettingsTitle>
                            <ProFormDatePicker
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                fieldProps={{
                                    value: moment.unix(values.registrationDate),
                                    onChange: (e) => handleValuesChange('registrationDate', e?.unix())
                                }}
                            // onChange={(e) => handleValuesChange('registrationDate', e.target.value)}
                            />
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>

                    <Row justify={'space-between'} wrap={false}>
                        <Col>

                        </Col>
                        <Col>
                            {currentTeamPermission.role === 'viewer' ||
                                currentTeamPermission.status !== 'accepted' ? (
                                <Button disabled>Save</Button>
                            ) : (
                                <Button
                                    loading={loading}
                                    onClick={handleSave}
                                    style={{
                                        backgroundColor: styles.primary,
                                        color: 'white',
                                    }}
                                >
                                    Save
                                </Button>
                            )}
                        </Col>
                    </Row>
                </div>
            </div>

            <br />
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Contact Info</SettingsTitle>
                            <SettingsDescription>
                                Contact information for the branch (phone, email, etc.)
                            </SettingsDescription>
                            <Row><SettingsTitle level={5}>Phone</SettingsTitle></Row>
                            <Row>
                                <Input
                                    disabled={
                                        currentTeamPermission.role === 'viewer' ||
                                        currentTeamPermission.status !== 'accepted'
                                    }
                                    size={'large'}
                                    style={{
                                        width: 200,
                                    }}
                                    value={values.phone}
                                    onChange={(e) => handleValuesChange('phone', e.target.value)}
                                />
                            </Row>
                            <Row><SettingsTitle level={5}>Email</SettingsTitle></Row>
                            <Row>
                                <Input
                                    disabled={
                                        currentTeamPermission.role === 'viewer' ||
                                        currentTeamPermission.status !== 'accepted'
                                    }
                                    size={'large'}
                                    style={{
                                        width: 200,
                                    }}
                                    value={values.email}
                                    onChange={(e) => handleValuesChange('email', e.target.value)}
                                />
                            </Row>
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>

                    <Row justify={'space-between'} wrap={false}>
                        <Col>

                        </Col>
                        <Col>
                            {currentTeamPermission.role === 'viewer' ||
                                currentTeamPermission.status !== 'accepted' ? (
                                <Button disabled>Save</Button>
                            ) : (
                                <Button
                                    loading={loading}
                                    onClick={handleSave}
                                    style={{
                                        backgroundColor: styles.primary,
                                        color: 'white',
                                    }}
                                >
                                    Save
                                </Button>
                            )}
                        </Col>
                    </Row>
                </div>
            </div>
            {/* <br />
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Retained Earnings</SettingsTitle>
                            <SettingsDescription>
                                The minimum required balance for savings accounts.
                            </SettingsDescription>
                            <InputNumber
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                style={{
                                    width: 200,
                                }}
                                value={values.retainedEarnings}
                                addonAfter={'%'}
                                onChange={(e) => handleValuesChange('retainedEarnings', e)}
                            />
                        </Col>
                    </Row>
                </div>

                <br />
                <div className={'settings-card-footer'}>

                    <Row justify={'space-between'} wrap={false}>
                        <Col>

                        </Col>
                        <Col>
                            {currentTeamPermission.role === 'viewer' ||
                                currentTeamPermission.status !== 'accepted' ? (
                                <Button disabled>Save</Button>
                            ) : (
                                <Button
                                    loading={loading}
                                    onClick={handleSave}
                                    style={{
                                        backgroundColor: styles.primary,
                                        color: 'white',
                                    }}
                                >
                                    Save
                                </Button>
                            )}
                        </Col>
                    </Row>
                </div>
            </div> */}
            <br />
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Website</SettingsTitle>
                            <SettingsDescription>
                                Public facing information of the branch.
                            </SettingsDescription>

                            <Row><SettingsTitle level={5}>Vision</SettingsTitle></Row>
                            <Row>

                                <Input.TextArea
                                    disabled={
                                        currentTeamPermission.role === 'viewer' ||
                                        currentTeamPermission.status !== 'accepted'
                                    }
                                    size={'large'}
                                    value={values.vision}
                                    onChange={(e) => handleValuesChange('vision', e.target.value)}
                                />
                            </Row>
                            <br />
                            <Row><SettingsTitle level={5}>Mission</SettingsTitle></Row>
                            <Row>
                                <Input.TextArea
                                    disabled={
                                        currentTeamPermission.role === 'viewer' ||
                                        currentTeamPermission.status !== 'accepted'
                                    }
                                    size={'large'}
                                    value={values.mission}
                                    onChange={(e) => handleValuesChange('mission', e.target.value)}
                                />
                            </Row>
                            <br />
                            <Row><SettingsTitle level={5}>Core Values</SettingsTitle></Row>
                            {coreValues && coreValues.map((value, idx) => (
                                <Row align='middle' style={{ marginBottom: 10 }} wrap={false}>
                                    <Col span={22}>
                                        <Input
                                            disabled={
                                                currentTeamPermission.role === 'viewer' ||
                                                currentTeamPermission.status !== 'accepted'
                                            }
                                            size={'large'}
                                            style={{
                                                width: "100%",
                                            }}
                                            value={value}
                                            onChange={(e) => handleCoreValuesChange(e.target.value, idx)}
                                        />
                                    </Col>
                                    <Col span={2}>
                                        <Button size="small" type="text" onClick={() => {
                                            const newVals = [...coreValues]
                                            newVals.splice(idx, 1)
                                            setCoreValues(newVals)
                                        }} icon={<FaTrash style={{ color: "red" }} />} />
                                    </Col>
                                </Row>
                            ))}

                            <Button icon={<PlusOutlined />} onClick={addCoreValue}>

                                Add More
                            </Button>
                            <br />
                            <br />
                            <Row><SettingsTitle level={5}>Social Goals</SettingsTitle></Row>
                            {socialGoals && socialGoals.map((value, idx) => (
                                <Row align='middle' style={{ marginBottom: 10 }} wrap={false}>
                                    <Col span={22}>
                                        <Input
                                            disabled={
                                                currentTeamPermission.role === 'viewer' ||
                                                currentTeamPermission.status !== 'accepted'
                                            }
                                            size={'large'}
                                            style={{
                                                width: "100%",
                                            }}
                                            value={value}
                                            onChange={(e) => handleSocialGoalsChange(e.target.value, idx)}
                                        />
                                    </Col>
                                    <Col span={2}>
                                        <Button size="small" type="text" onClick={() => {
                                            const newVals = [...socialGoals]
                                            newVals.splice(idx, 1)
                                            setSocialGoals(newVals)
                                        }} icon={<FaTrash style={{ color: "red" }} />} />
                                    </Col>
                                </Row>
                            ))}

                            <Button icon={<PlusOutlined />} onClick={() => {
                                setSocialGoals([...socialGoals, ''])
                            }}>

                                Add More
                            </Button>
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>

                    <Row justify={'space-between'} wrap={false}>
                        <Col>

                        </Col>
                        <Col>
                            {currentTeamPermission.role === 'viewer' ||
                                currentTeamPermission.status !== 'accepted' ? (
                                <Button disabled>Save</Button>
                            ) : (
                                <Button
                                    loading={loading}
                                    onClick={handleSave}
                                    style={{
                                        backgroundColor: styles.primary,
                                        color: 'white',
                                    }}
                                >
                                    Save
                                </Button>
                            )}
                        </Col>
                    </Row>
                </div>
            </div>
        </>
    );
}

export default Branch;