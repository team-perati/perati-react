import { useAppSelector } from '../../../app/store'
import { ProCard } from '@ant-design/pro-components'
import { Row, Col, Button, Grid, Statistic } from 'antd'
import { useState } from 'react'
import { MdPerson } from 'react-icons/md'
import { shallowEqual } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import PayrollContainer from './Payroll/PayrollContainer'
import MyPersonnel from '../My/MyTeam'
// import { Trip } from '@/domain/entities/Transport'

const PersonnelContainer = () => {
    const { xs } = Grid.useBreakpoint()
    const { styles, totalPersonnel } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.auth.user.partnerCode,
            totalPersonnel: state.team.selectedTeamData.totalPersonnel,
        }),
        shallowEqual
    )
    const [showPayroll, setShowPayroll] = useState({
        show: false,
        data: undefined,
    })
    const handleClosePayroll = () => {
        setShowPayroll({
            show: false,
            data: undefined,
        })
    }
    const navigate = useNavigate()
    const handleNewDriver = (e: any) => {
        e.preventDefault()
        e.stopPropagation()
        navigate(`new-personnel`)
    }

    //    function getSalaryReleaseDate(month: number, day: number) {
    //         const releaseDate = moment().month(month).date(day)

    //         // If the release date falls on a weekend (Saturday or Sunday), move it to the nearest Friday
    //         if (releaseDate.isoWeekday() === 6) {
    //             return releaseDate.subtract(1, 'days')
    //         } else if (releaseDate.isoWeekday() === 7) {
    //             return releaseDate.subtract(2, 'days')
    //         }

    //         return releaseDate
    //     }

    // function calculateTotalPayrollAmount(
    //     total: number,
    //     hourlyRate: number
    // ): number {
    //     return total * hourlyRate
    // }
    // function calculateReleaseDate(attendanceDate: number) {
    //     // Parse the attendance date using Moment.js
    //     const attendanceMoment = moment.unix(attendanceDate);

    //     // Get the day of the month
    //     const dayOfMonth = attendanceMoment.date();

    //     // Calculate the number of days until the next release date (either 15th or 30th)
    //     let daysUntilRelease;
    //     if (dayOfMonth <= 15) {
    //         daysUntilRelease = 15 - dayOfMonth;
    //     } else {
    //         daysUntilRelease = 30 - dayOfMonth;
    //     }

    //     // Calculate the next release date based on the attendance date
    //     const nextReleaseDate = moment(attendanceMoment).add(daysUntilRelease, 'days');

    //     // Return the next release date
    //     return nextReleaseDate.format('YYYY-MM-DD');
    //   }

    // eslint-disable-next-line no-unused-vars

    // function calculateNetPay(numberOfDays: number, hourlyRate: number, is15th: boolean) {

    //     const monthlyIncome = hourlyRate * 8 * numberOfDays; // Assuming 20 working days in a month

    //     // Govt. deductions
    //     const philHealth = monthlyIncome * 0.045 / 2;
    //     const sss = monthlyIncome < 20000 ? (monthlyIncome * 0.045 / 2) : 900;
    //     const pagIbig = 100;
    //     // if 15th, employers pay for the tax
    //     const totalDeductions = is15th ? 0 : philHealth + sss + pagIbig;
    //     const netPay = monthlyIncome - totalDeductions;
    //     const sssEmployer = monthlyIncome < 20000 ? monthlyIncome * 0.095 : 1900
    //     const pagIbigEmployer = 100
    //     const philHealthEmployer = philHealth
    //     const totalEmployerLiabilities = sssEmployer + pagIbigEmployer + philHealthEmployer
    //     return {
    //         netPay: netPay,
    //         // if 15th, employers pay for the tax
    //         totalDeductions: is15th ? 0 : totalDeductions,
    //         // if 15th, employers pay for the tax
    //         totalEmployerLiabilities: is15th ? totalEmployerLiabilities : 0,
    //         philHealthDeductions: philHealth,
    //         sssDeductions: sss,
    //         grossPay: monthlyIncome,
    //         pagIbigDeductions: pagIbig,
    //     };
    // }
    // Cloud Function to generate payroll list for each payroll period

    // eslint-disable-next-line no-unused-vars

    return (
        <div>
            {showPayroll.show && (
                <PayrollContainer
                    onCancel={handleClosePayroll}
                    data={showPayroll.data}
                />
            )}

            <div className="page-layout">
                <ProCard.Group direction={xs ? 'column' : 'row'}>
                    <ProCard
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
                                    New Employee
                                </Button>
                            </Col>
                        </Row>
                    </ProCard>

                    <ProCard
                        style={{
                            maxHeight: 100,
                            cursor: 'pointer',
                        }}
                        bodyStyle={{
                            maxHeight: 100,
                            padding: 16,
                        }}
                        // onClick={handleNewDriver}
                        colSpan={xs ? 100 : '200px'}
                    ></ProCard>
                    <ProCard
                        bordered
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                        subTitle={<div></div>}
                        title={'Total Employee'}
                    >
                        <Statistic
                            value={totalPersonnel || 0}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                            // valueRender={(node) => {
                            //     return (
                            //         <Row>
                            //             <Col>{node}</Col>
                            //             <Col>
                            //                 <Button
                            //                     type="link"
                            //                     onClick={() => navigate('all')}
                            //                 >
                            //                     View All
                            //                 </Button>
                            //             </Col>
                            //         </Row>
                            //     )
                            // }}
                        />
                    </ProCard>
                    {/* <ProCard
                        hoverable
                        bordered
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                            textAlign: 'center'
                        }}
                    >
                        <Statistic
                            title={
                                <Typography.Title level={5}>
                                    Total Drivers
                                </Typography.Title>
                            }
                            value={0}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                        />
                    </ProCard> */}
                    <ProCard
                        bordered
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                        subTitle={<div></div>}
                        title={'Issued Payslips Amount'}
                    >
                        <Statistic
                            value={0}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                            prefix="₱"
                            precision={2}
                        />
                    </ProCard>
                </ProCard.Group>
            </div>
            <br />
            <MyPersonnel />
        </div>
    )
}

export default PersonnelContainer
