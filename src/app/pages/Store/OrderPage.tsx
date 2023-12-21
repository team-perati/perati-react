import React, { useEffect, useState } from 'react'
import {
    MDBBtn,
    MDBCard,
    MDBCardBody,
    MDBCardFooter,
    MDBCardHeader,
    MDBCardImage,
    // MDBCheckbox,
    MDBCol,
    MDBInput,
    MDBListGroup,
    MDBListGroupItem,
    MDBRow,
    MDBTextArea,
    MDBTypography,
} from 'mdb-react-ui-kit'
import { Button, Col, Row, Spin } from 'antd'
import { LeftOutlined } from '@ant-design/icons'
import { useLocation, useNavigate } from 'react-router-dom'
import { StoreProduct } from '../../../domain/entities/Store'

function OrderPage() {
    const navigate = useNavigate()
    const back = () => {
        navigate(-1)
    }
    const [data, setData] = useState<StoreProduct | null>(null)
    const location = useLocation()
    // eslint-disable-next-line no-console
    console.log(location)

    useEffect(() => {
        if (!location.state) return
        setData(location.state)
    }, [location])
    return (
        <div className="mx-auto mt-5" style={{ maxWidth: '900px' }}>
            {data ? (
                <MDBCard>
                    <MDBCardHeader className="py-3">
                        <Row>
                            <Col>
                                <Button onClick={back} type="link" size="large">
                                    <LeftOutlined style={{ fontSize: 24 }} />
                                </Button>
                            </Col>
                            <Col>
                                <MDBTypography tag="h2" className="mb-0">
                                    {data.title}
                                </MDBTypography>
                            </Col>
                        </Row>
                    </MDBCardHeader>
                </MDBCard>
            ) : (
                <Spin />
            )}
            <br />
            {data && (
                <MDBRow>
                    <MDBCol md="7" className="mb-4">
                        <MDBCard className="mb-4">
                            <MDBCardHeader className="py-3">
                                <MDBTypography tag="h5" className="mb-0">
                                    Contact Information
                                </MDBTypography>
                            </MDBCardHeader>
                            <MDBCardBody>
                                <form>
                                    <MDBRow className="mb-4">
                                        <MDBCol>
                                            <MDBInput
                                                label="First name"
                                                type="text"
                                            />
                                        </MDBCol>
                                        <MDBCol>
                                            <MDBInput
                                                label="Last name"
                                                type="text"
                                            />
                                        </MDBCol>
                                    </MDBRow>

                                    <MDBInput
                                        label="Address"
                                        type="text"
                                        className="mb-4"
                                    />
                                    <MDBInput
                                        label="Email"
                                        type="text"
                                        className="mb-4"
                                    />
                                    <MDBInput
                                        label="Phone"
                                        type="text"
                                        className="mb-4"
                                    />
                                    <MDBTextArea
                                        label="Additional information"
                                        rows={4}
                                        className="mb-4"
                                    />

                                    {/* <div className="d-flex justify-content-center">
                                    <MDBCheckbox
                                        name="flexCheck"
                                        value=""
                                        id="flexCheckChecked"
                                        label="Create an account?"
                                        defaultChecked
                                    />
                                </div> */}
                                </form>
                            </MDBCardBody>
                        </MDBCard>
                    </MDBCol>

                    <MDBCol md="5" className="mb-4 position-statics">
                        <MDBCard className="mb-4">
                            <MDBCardHeader className="py-3">
                                <MDBTypography
                                    tag="h5"
                                    className="mb-0 text-font"
                                >
                                    1 item{' '}
                                </MDBTypography>
                            </MDBCardHeader>
                            <MDBCardBody>
                                <MDBRow>
                                    <MDBCol md="4">
                                        <MDBCardImage
                                            src="https://mdbcdn.b-cdn.net/img/Photos/Horizontal/E-commerce/Vertical/12a.webp"
                                            className="rounded-3"
                                            style={{ width: '100px' }}
                                            alt="Blue Jeans Jacket"
                                        />
                                    </MDBCol>
                                    <MDBCol md="6" className="ms-3">
                                        <span className="mb-0 text-price">
                                            ₱{data.price} / each
                                        </span>
                                        <p className="mb-0 text-descriptions">
                                            {data.collection}{' '}
                                        </p>
                                        <p className="text-descriptions mt-0">
                                            Qty:{' '}
                                            <span className="text-descriptions fw-bold">
                                                {data?.quantity}
                                            </span>
                                        </p>
                                    </MDBCol>
                                </MDBRow>
                            </MDBCardBody>
                            <MDBCardFooter className="mt-4">
                                <MDBListGroup flush>
                                    <MDBListGroupItem className="d-flex justify-content-between align-items-center border-0 px-0 pb-0 text-muted">
                                        Subtotal
                                        <span>
                                            ₱{data?.price * data?.quantity}
                                        </span>
                                    </MDBListGroupItem>
                                    <MDBListGroupItem className="d-flex justify-content-between align-items-center border-0  px-0 fw-bold text-uppercase">
                                        Total to pay
                                        <span>
                                            ₱{data?.price * data?.quantity}
                                        </span>
                                    </MDBListGroupItem>
                                </MDBListGroup>
                            </MDBCardFooter>
                        </MDBCard>

                        <MDBBtn size="lg" block>
                            Make purchase
                        </MDBBtn>
                    </MDBCol>
                </MDBRow>
            )}
        </div>
    )
}

export default OrderPage
