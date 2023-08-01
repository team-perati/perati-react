import { Row, Col, Statistic } from 'antd'
import moment, { Moment } from 'moment'
import { useEffect, useState } from 'react'

const CountdownTimer = ({ date }: { date: Moment }) => {
    const [startTime, setStartTime] = useState<Moment | undefined>(undefined)
    const [elapsedTime, setElapsedTime] = useState(0)
    const [isRunning, setIsRunning] = useState(false)

    useEffect(() => {
        let interval: any

        if (isRunning) {
            interval = setInterval(() => {
                const currentTime = moment()
                const duration = moment.duration(date.diff(currentTime))
                const elapsedMilliseconds = duration.asMilliseconds()
                setElapsedTime(-elapsedMilliseconds)
            }, 10) // Update every 10 milliseconds
        } else {
            clearInterval(interval)
        }

        return () => clearInterval(interval)
    }, [isRunning, startTime, date])

    useEffect(() => {
        handleStart()
        return () => handleStop()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [date])

    const handleStart = () => {
        if (!isRunning) {
            setStartTime(date)
            setIsRunning(true)
        }
    }

    const handleStop = () => {
        setIsRunning(false)
    }

    // const handleReset = () => {
    //   setStartTime(null);
    //   setElapsedTime(0);
    //   setIsRunning(false);
    // };

    // const formatElapsedTime = (time: any) => {
    //   const duration = moment.duration(time);
    //   const hours = duration.hours().toString().padStart(2, '0');
    //   const minutes = duration.minutes().toString().padStart(2, '0');
    //   const seconds = duration.seconds().toString().padStart(2, '0');
    //   const milliseconds = Math.floor(duration.milliseconds() / 10)
    //     .toString()
    //     .padStart(2, '0');

    //   return `${hours}:${minutes}:${seconds}.${milliseconds}`;
    // };

    // eslint-disable-next-line no-console
    console.log(date)

    return (
        <Row gutter={16}>
            <Col span={12}>
                <Statistic.Countdown
                    title={'Elapsed Time'}
                    value={
                        isRunning
                            ? moment()
                                  .add(elapsedTime, 'milliseconds')
                                  .toISOString()
                            : undefined
                    }
                    format="HH:mm:ss"
                />
            </Col>
        </Row>
    )
}

export default CountdownTimer
