import { ArrowLeftOutlined } from "@ant-design/icons";
import { ProForm, ProFormDatePicker, ProFormText } from "@ant-design/pro-components";
import { Button, Card, Col, message, Row } from "antd";
import { addDoc, collection } from "firebase/firestore";
import moment from "moment";
import { useState } from "react";
import { shallowEqual } from "react-redux";
import { useNavigate } from "react-router-dom";
import { VEHICLE_REPOSITORY } from "../../../data/repositories/constants";
import { Vehicle } from "../../../domain/entities/Transport";
import { db } from "../../boot";
import { useAppSelector } from "../../store";

const VehicleContainer = () => {
    const [form] = ProForm.useForm()
    const [loading, setLoading] = useState(false)
    const { styles, activeTeam, email } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,

        }),
        shallowEqual
    )
    const navigate = useNavigate()


    const handleFinish = async (data: Vehicle) => {
        setLoading(true)
        const payload: Vehicle = {
            serviceStartDate: moment(data.serviceStartDate).unix(),
            partnerCode: activeTeam,

            creation: moment().unix(),
            modified: moment().unix(),
            modifiedBy: email,
            isRemoved: false,
            running: false,
            title: data.title,
            plate: data.plate,
            routeName: data.routeName
        }
        // eslint-disable-next-line no-console
        console.log(payload);
        await addDoc(
            collection(db, VEHICLE_REPOSITORY),
            payload
        )
        // await dispatch(addExpense(payload))
        form.resetFields()
        message.success('Expense successfully added')
        setLoading(false)
        navigate(-1)
    }

    return (
        <div style={{ paddingTop: 24 }}>
            <Card

                title={
                    <Row>
                        <Col span={8}>
                            <Button
                                type="text"
                                onClick={() => navigate(-1)}
                            >
                                <ArrowLeftOutlined style={{ fontSize: 18 }} />
                            </Button>
                        </Col>
                        <Col span={8}>New Vehicle</Col>
                        <Col span={8}></Col>
                    </Row>
                }
            >
                <ProForm<Vehicle>
                    form={form}
                    onFinish={handleFinish}
                    // initialValues={{
                    //     ...memberStateInitialValues,
                    //     startDate: moment(),
                    // }}
                    // onValuesChange={onValuesChange}
                    autoFocusFirstInput
                    submitter={false}
                >
                    <ProFormText
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        label="Title"
                        name="title"
                        width={'md'}
                    />
                    <ProFormText
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        label="Plate No."
                        name="plate"
                        width={'md'}
                    />

                    <ProFormText
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        label={'Route Name'}
                        name="routeName"
                        width={'md'}
                    />
                    {/* <ProFormText
                        label={'Phone Number'}
                        name="phoneNumber"
                        width={'md'}
                    /> */}
                    <ProFormDatePicker
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        name={'serviceStartDate'}
                        label="Service Start Date"
                    />
                    {/* <ProFormCheckbox.Group
                        name="sendEmail"
                        layout="horizontal"
                        options={['Send email invitation']}
                    /> */}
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
                        </Col>
                    </Row>
                </ProForm>
            </Card>
        </div>
    );
}

export default VehicleContainer;