import '../index.css'
import React, { useEffect, useRef } from 'react'
import { Carousel, Col, Dropdown, Menu, Row, Typography } from 'antd'
import { keyValueDates } from '../utils'
// import { LeftOutlined, RightOutlined } from '@ant-design/icons'
// import { useAppSelector } from '../../../../store'

const contentStyle: React.CSSProperties = {
    color: '#fff',
    height: '50px',
}
const textStyle: React.CSSProperties = {
    color: '#fff',
    margin: 0,
}
// const iconStyle: React.CSSProperties = {
//     fontSize: 16,
// }
interface MonthSelectionProps {
    setCurrentMonth: (payload: number) => void
    current: any
}
function MonthSelection({ current, setCurrentMonth }: MonthSelectionProps) {
    // const styles = useAppSelector((state) => state.styles)
    const carRef = useRef<any>()
    const afterChange: any = (page: number) => {
        setCurrentMonth(page)
        carRef.current.goTo(page)
    }

    useEffect(() => {
        afterChange(current)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [current])
    return (
        <Carousel
            initialSlide={current}
            dots={false}
            ref={carRef}
            style={{ width: '100px' }}
            afterChange={afterChange}
        >
            {keyValueDates.map((dateVal: any) => {
                return (
                    <div key={dateVal.value}>
                        <div style={contentStyle}>
                            <Row
                                style={{
                                    height: '100%',
                                }}
                                justify={'center'}
                                align={'middle'}
                            >
                                <Col>
                                    <Dropdown
                                        placement={'topCenter'}
                                        overlay={
                                            <Menu
                                                activeKey={dateVal.label}
                                                // theme={'dark'}
                                            >
                                                {keyValueDates.map(
                                                    (keyValue, idx: number) => (
                                                        <Menu.Item
                                                            className={
                                                                'month-menu-item'
                                                            }
                                                            key={keyValue.label}
                                                            style={{
                                                                // backgroundColor:
                                                                //     dateVal.label ===
                                                                //     keyValue.label
                                                                //         ? styles.primary
                                                                //         : 'unset',
                                                                // color:
                                                                //     dateVal.label ===
                                                                //     keyValue.label
                                                                //         ? 'white'
                                                                //         : 'unset',
                                                                textAlign:
                                                                    'center',
                                                            }}
                                                            onClick={() =>
                                                                afterChange(idx)
                                                            }
                                                        >
                                                            {keyValue.label}
                                                        </Menu.Item>
                                                    )
                                                )}
                                            </Menu>
                                        }
                                        trigger={['click']}
                                    >
                                        <Typography.Title
                                            level={3}
                                            style={{
                                                ...textStyle,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            {dateVal.label}
                                        </Typography.Title>
                                    </Dropdown>
                                </Col>
                            </Row>
                        </div>
                    </div>
                )
            })}
        </Carousel>
        // <Row
        //     style={{
        //         height: '100%',
        //         background: styles.primary,
        //         width: '100%',
        //     }}
        //     justify={'center'}
        //     align={'middle'}
        // >
        //     {/*<Col>*/}
        //     {/*    <Button*/}
        //     {/*        icon={*/}
        //     {/*            <LeftOutlined*/}
        //     {/*                style={{*/}
        //     {/*                    ...iconStyle,*/}
        //     {/*                    color: styles.primary,*/}
        //     {/*                }}*/}
        //     {/*            />*/}
        //     {/*        }*/}
        //     {/*        onClick={() =>*/}
        //     {/*            carRef && carRef.current && carRef.current.prev()*/}
        //     {/*        }*/}
        //     {/*    />*/}
        //     {/*</Col>*/}
        //     <Col>
        //
        //     </Col>
        //
        //     {/*<Col>*/}
        //     {/*    <Button*/}
        //     {/*        icon={*/}
        //     {/*            <RightOutlined*/}
        //     {/*                style={{*/}
        //     {/*                    ...iconStyle,*/}
        //     {/*                    color: styles.primary,*/}
        //     {/*                }}*/}
        //     {/*            />*/}
        //     {/*        }*/}
        //     {/*        onClick={() =>*/}
        //     {/*            carRef && carRef.current && carRef.current.next()*/}
        //     {/*        }*/}
        //     {/*    />*/}
        //     {/*</Col>*/}
        // </Row>
    )
}

export default MonthSelection
