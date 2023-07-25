import { useAppSelector } from '../../../app/store'
import { ProCard } from '@ant-design/pro-components'
import { Row, Col, Button, Grid } from 'antd'
import { MdPerson } from 'react-icons/md'
import { shallowEqual } from 'react-redux'
import { useNavigate } from 'react-router-dom'

const PersonnelContainer = () => {
    const { xs } = Grid.useBreakpoint()
    const { styles } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    const navigate = useNavigate()
    const handleNewDriver = (e: any) => {
        e.preventDefault()
        e.stopPropagation()
        navigate(`new-driver`)
    }
    return (
        <div className="page-layout">
            <ProCard.Group direction={'row'}>
                <ProCard
                    hoverable
                    style={{
                        maxHeight: 100,
                        cursor: 'pointer',
                    }}
                    bodyStyle={{
                        maxHeight: 100,
                        padding: 16,
                    }}
                    onClick={handleNewDriver}
                    colSpan={xs ? 100 : '200px'}
                >
                    <Row justify={'center'} align={'middle'}>
                        <Col>
                            <MdPerson
                                style={{
                                    fontSize: xs ? 16 : 28,
                                    color: styles.primary,
                                }}
                            />
                        </Col>
                    </Row>
                    <Row justify={'center'} align={'middle'}>
                        <Col>
                            <Button
                                style={{
                                    color: styles.primary,
                                    fontSize: xs ? 16 : 20,
                                    padding: 0,
                                }}
                                type={'text'}
                                onClick={handleNewDriver}
                            >
                                New Personnel
                            </Button>
                        </Col>
                    </Row>
                </ProCard>
            </ProCard.Group>
        </div>
    )
}

export default PersonnelContainer
