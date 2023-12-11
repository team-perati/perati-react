/* eslint-disable no-unused-vars */
/* eslint-disable no-console */
import React, { useEffect, useState } from 'react'
import {
    Modal,
    Row,
    Col,
    Typography,
    Select,
    Divider,
    Button,
    Spin,
    notification,
} from 'antd'
// import { GetBookedStudents, SendFileToStudents } from "@/app/redux/tutors/tutors.actions"
import { EachFileProps } from './PreviewFilesModal'
import { fileTypeSplitter, iconCheckerHandler } from './filesHelper'
// import { iconCheckerHandler, fileTypeSplitter } from "@/components/Protected/Tutor/Files/filesHelper"
// import { GetCoursesRealtime } from "@/app/redux/course/createcourse.actions"

interface SendFileModalProps {
    uid: string
    sendModal: boolean
    cancelSendModal: () => void
    sendFileData: EachFileProps
    courses: string[]
}

const { Text } = Typography
const { Option } = Select

const SendFileModal = ({
    uid,
    sendModal,
    cancelSendModal,
    sendFileData,
    courses,
}: SendFileModalProps) => {
    const [selectedCourse, setSelectedCourse] = useState('')
    const [selectedCourseName, setSelectedCourseName] = useState('')
    const [allStudentsForSelectedCourse, setAllStudentsForSelectedCourse] =
        useState([])
    const [sendSelectedStudents, setSendSelectedStudents] = useState<any>([])
    const [loaded, setLoaded] = useState(false)
    const [tutorCourses, setTutorCourses] = useState([])
    const [overAllLoading, setOverAllLoading] = useState(false)

    const onSendFileHandler = async () => {
        setOverAllLoading(true)
        const studUidRef = allStudentsForSelectedCourse.map(
            (studRef: { id: string; email: string }) => {
                if (sendSelectedStudents.includes(studRef.email)) {
                    return studRef.id
                } else {
                    return undefined
                }
            }
        )

        const promsResp = await Promise.all(studUidRef)
        const filtered = promsResp.filter((f) => f !== undefined)

        const payloads = {
            studentUids: filtered,
            file: sendFileData,
            courseId: selectedCourse,
            tutorId: uid,
            course: selectedCourseName,
        }
        console.log(payloads)

        // const sendResp = await SendFileToStudents(payloads)
        // if (sendResp === "success") {
        //     notification.success({
        //         message: "File sent successfully",
        //         duration: 3
        //     })
        //     setOverAllLoading(false)
        //     cancelSendModal()
        // } else {
        //     notification.error({
        //         message: `Something went wrong. ${sendResp}`,
        //         duration: 5
        //     })
        //     setOverAllLoading(false)
        // }
    }

    const cancelHandler = () => {
        if (!overAllLoading) {
            cancelSendModal()
        }
    }

    useEffect(() => {
        if (selectedCourse) {
            setLoaded(false)
            const getBookStudent = async () => {
                const payload = {
                    uid,
                    courseId: selectedCourse,
                }
                console.log(payload)

                // const resp = await GetBookedStudents(payload)
                // setAllStudentsForSelectedCourse(resp)
                // setLoaded(true)
            }
            getBookStudent()
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedCourse])

    const onSelectCourseHandler = (value: string) => {
        try {
            const splitted = value.split('@@@@')
            setSelectedCourse(splitted[0])
            setSelectedCourseName(splitted[1])
        } catch (err) {
            return notification.error({
                message: 'Something went wrong.',
                duration: 5,
            })
        }
    }

    useEffect(() => {
        const payload = {
            uid,
            courses,
        }
        console.log(payload)

        // GetCoursesRealtime(payload, (callback: any) => {
        //     if (callback.length > 0) {
        //         setTutorCourses(callback)
        //     }
        // })

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [uid, courses])

    return (
        <Modal
            title={<b>Send file</b>}
            visible={sendModal}
            footer={null}
            onCancel={cancelHandler}
            closeIcon={false}
            closable={false}
        >
            <Row style={{ marginBottom: '5px' }}>
                <Col>
                    <Text style={{ fontWeight: 500, fontSize: '16px' }}>
                        Course:
                    </Text>
                </Col>
            </Row>
            <Row>
                <Col span="24">
                    <Select
                        showSearch
                        placeholder="Select course"
                        optionFilterProp="children"
                        onChange={(value) => onSelectCourseHandler(value)}
                        filterOption={(input, option) =>
                            (option!.children as unknown as string)
                                .toLowerCase()
                                .includes(input.toLowerCase())
                        }
                        style={{ width: '100%' }}
                        size="large"
                        disabled={overAllLoading}
                    >
                        {tutorCourses.map((eachCourse: any) => (
                            <Option
                                key={eachCourse.courseId}
                                value={`${eachCourse.courseId}@@@@${eachCourse.courseName}`}
                            >
                                {eachCourse.courseName}
                            </Option>
                        ))}
                    </Select>
                </Col>
            </Row>

            {selectedCourse && !loaded && (
                <>
                    <br />
                    <Row>
                        <Col style={{ marginRight: '8px' }}>
                            <Text>Getting students. . .</Text>
                        </Col>
                        <Col>
                            <Spin />
                        </Col>
                    </Row>
                </>
            )}
            {selectedCourse && loaded && (
                <>
                    <br />
                    <Row style={{ marginBottom: '5px' }}>
                        <Col>
                            <Text style={{ fontWeight: 500, fontSize: '16px' }}>
                                Send to students:
                            </Text>
                        </Col>
                    </Row>
                    <Row>
                        <Col span="24">
                            <Select
                                mode="multiple"
                                style={{ width: '100%' }}
                                placeholder="Multiple select"
                                onChange={(value) =>
                                    setSendSelectedStudents(value)
                                }
                                optionLabelProp="label"
                                size="large"
                                allowClear
                                disabled={overAllLoading}
                            >
                                {/* {allStudentsForSelectedCourse.map((stud) => (
                                    <Option key={stud.id} value={stud.email}>
                                        {stud.fullName || stud.email}
                                    </Option>
                                ))} */}
                            </Select>
                        </Col>
                    </Row>
                </>
            )}
            <br />
            <Divider />
            {sendFileData && (
                <Row style={{ margin: '20px 0px 15px 0px' }} align="middle">
                    <Col style={{ marginRight: '5px' }}>
                        {iconCheckerHandler(sendFileData.type)}
                    </Col>
                    <Col>
                        <Row>
                            <Col>
                                <Text
                                    style={{
                                        fontWeight: 600,
                                        fontSize: '16px',
                                    }}
                                >
                                    {sendFileData.name}
                                </Text>
                            </Col>
                        </Row>
                        <Row>
                            <Col>{fileTypeSplitter(sendFileData.type)}</Col>
                        </Row>
                    </Col>
                </Row>
            )}

            <Row justify="end">
                <Button
                    type="primary"
                    style={{ padding: '3px 20px' }}
                    onClick={onSendFileHandler}
                    loading={overAllLoading}
                    disabled={
                        !selectedCourse || sendSelectedStudents.length === 0
                    }
                >
                    Send
                </Button>
            </Row>
        </Modal>
    )
}

export default SendFileModal
