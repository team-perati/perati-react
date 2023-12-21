import { Card, Col, Image, Row, Statistic, Typography } from 'antd'
import React, { useEffect, useState } from 'react'
import 'react-responsive-carousel/lib/styles/carousel.min.css'
import { Carousel } from 'react-responsive-carousel'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../Home/common/Button'
import {
    ProForm,
    ProFormDigit,
    // ProFormSelect,
} from '@ant-design/pro-components'
import { StoreProduct } from '../../../domain/entities/Store'

function ProductPage() {
    const params = useParams()
    const [product, setProduct] = useState<StoreProduct | undefined>(undefined)
    const [loading, setLoading] = useState(false)
    const [quantity, setQuantity] = useState(1)
    // eslint-disable-next-line no-console
    console.log(params)
    const getProduct = async () => {
        setLoading(true)
        try {
            const resp = await fetch(
                `https://getproductinformation-azkdhzpsoa-uc.a.run.app`,
                {
                    body: new URLSearchParams({
                        productId: params.productId || '',
                    }),
                    method: 'POST',
                }
            )
            // eslint-disable-next-line no-console
            console.log(resp)
            // let responseData: any = await response()
            const data = await resp.json()
            // eslint-disable-next-line no-console
            console.log(data, resp)
            setProduct(data)
        } catch (err) {
            // eslint-disable-next-line no-console
            console.log(err)
        }
        setLoading(false)
    }
    useEffect(() => {
        if (!params.productId) return
        getProduct()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params])
    useEffect(() => {
        form.setFieldsValue({
            quantity: 1,
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    const navigate = useNavigate()
    const [form] = ProForm.useForm()
    const handleSubmit = async (data: any) => {
        // eslint-disable-next-line no-console
        console.log(data)
        const payload = {
            ...data,
            ...product,
            productId: params.productId,
            quantity,
        }
        navigate(`/store/${params.productId}/order`, {
            state: payload,
        })
    }

    return (
        <div style={{ backgroundColor: 'rgb(241, 242, 243)' }}>
            <br />
            <br />
            <Row>
                <Col span={24}>
                    <Row justify={'center'}>
                        <Col lg={16} xs={24}>
                            <Card loading={loading} bodyStyle={{ padding: 0 }}>
                                {product && (
                                    <div
                                        className="page-layout"
                                        style={{ width: '100%' }}
                                    >
                                        <br />
                                        <ProForm
                                            form={form}
                                            submitter={false}
                                            onFinish={handleSubmit}
                                        >
                                            <Row gutter={[12, 12]}>
                                                <Col span={10}>
                                                    <Carousel showArrows>
                                                        {product &&
                                                            product.images &&
                                                            product.images.map(
                                                                (url) => (
                                                                    <div
                                                                        style={{
                                                                            maxHeight: 500,
                                                                        }}
                                                                    >
                                                                        <Image
                                                                            src={
                                                                                url
                                                                            }
                                                                        />
                                                                    </div>
                                                                )
                                                            )}
                                                    </Carousel>
                                                </Col>
                                                <Col span={14}>
                                                    <div
                                                        style={{ padding: 24 }}
                                                    >
                                                        <Typography.Title>
                                                            {product?.title}
                                                        </Typography.Title>
                                                        <Typography.Paragraph
                                                            style={{
                                                                fontSize: 20,
                                                                color: 'rgba(63, 63, 70, 1)',
                                                                fontWeight: 400,
                                                            }}
                                                        >
                                                            {
                                                                product?.description
                                                            }
                                                        </Typography.Paragraph>
                                                        <Row
                                                            align={'middle'}
                                                            gutter={[24, 24]}
                                                        >
                                                            {/* <Col span={12}>
                                                            <Row
                                                                align={'middle'}
                                                                gutter={[
                                                                    12, 12,
                                                                ]}
                                                            >
                                                                <Col span={12}>
                                                                    <ProFormSelect
                                                                        name="color"
                                                                        rules={[
                                                                            {
                                                                                required:
                                                                                    true,
                                                                                message:
                                                                                    'Required',
                                                                            },
                                                                        ]}
                                                                        label={
                                                                            <Typography.Paragraph type="secondary">
                                                                                Variant
                                                                            </Typography.Paragraph>
                                                                        }
                                                                        fieldProps={{
                                                                            size: 'large',
                                                                        }}
                                                                        style={{
                                                                            width: '100%',
                                                                        }}
                                                                        options={[
                                                                            {
                                                                                label: 'N/A',
                                                                                value: 'n/a',
                                                                            },
                                                                        ]}
                                                                    />
                                                                </Col>
                                                                <Col span={12}>
                                                                    <ProFormSelect
                                                                        name="size"
                                                                        label={
                                                                            <Typography.Paragraph type="secondary">
                                                                                Size
                                                                            </Typography.Paragraph>
                                                                        }
                                                                        fieldProps={{
                                                                            size: 'large',
                                                                        }}
                                                                        style={{
                                                                            width: '100%',
                                                                        }}
                                                                        options={[
                                                                            {
                                                                                label: 'N/A',
                                                                                value: 'n/a',
                                                                            },
                                                                        ]}
                                                                        rules={[
                                                                            {
                                                                                required:
                                                                                    true,
                                                                                message:
                                                                                    'Required',
                                                                            },
                                                                        ]}
                                                                    />
                                                                </Col>
                                                            </Row>
                                                        </Col> */}
                                                            <Col span={12}>
                                                                <Card>
                                                                    <Row
                                                                        align={
                                                                            'middle'
                                                                        }
                                                                        justify={
                                                                            'end'
                                                                        }
                                                                    >
                                                                        <Col
                                                                            span={
                                                                                12
                                                                            }
                                                                        >
                                                                            <ProFormDigit
                                                                                name="quantity"
                                                                                label={
                                                                                    <Typography.Paragraph type="secondary">
                                                                                        Quantity
                                                                                    </Typography.Paragraph>
                                                                                }
                                                                                fieldProps={{
                                                                                    style: {
                                                                                        width: '70%',
                                                                                    },
                                                                                    size: 'large',
                                                                                    value: quantity,
                                                                                    onChange:
                                                                                        (
                                                                                            val
                                                                                        ) =>
                                                                                            setQuantity(
                                                                                                (val as number) ||
                                                                                                    0
                                                                                            ),
                                                                                }}
                                                                                placeholder={
                                                                                    '0'
                                                                                }
                                                                                rules={[
                                                                                    {
                                                                                        required:
                                                                                            true,
                                                                                        message:
                                                                                            'Required',
                                                                                    },
                                                                                ]}
                                                                            />
                                                                        </Col>
                                                                        <Col
                                                                            span={
                                                                                12
                                                                            }
                                                                        >
                                                                            <Typography.Text
                                                                                style={{
                                                                                    fontSize:
                                                                                        '1.875rem',
                                                                                    fontWeight:
                                                                                        'bold',
                                                                                }}
                                                                            >
                                                                                <Statistic
                                                                                    value={
                                                                                        quantity *
                                                                                        product.price
                                                                                    }
                                                                                    precision={
                                                                                        2
                                                                                    }
                                                                                    prefix={
                                                                                        '₱'
                                                                                    }
                                                                                    valueStyle={{
                                                                                        fontSize: 30,
                                                                                    }}
                                                                                />
                                                                            </Typography.Text>
                                                                        </Col>
                                                                    </Row>
                                                                </Card>
                                                            </Col>
                                                        </Row>
                                                        <br />
                                                        <Button
                                                            type="submit"
                                                            htmlType="submit"
                                                        >
                                                            BUY NOW
                                                        </Button>
                                                    </div>
                                                </Col>
                                            </Row>
                                        </ProForm>
                                    </div>
                                )}
                            </Card>
                        </Col>
                    </Row>
                </Col>
            </Row>
        </div>
    )
}

export default ProductPage
