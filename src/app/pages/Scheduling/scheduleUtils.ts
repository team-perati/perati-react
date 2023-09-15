import { PERSONNEL_ATTENDANCE_REPOSITORY } from '../../../data/repositories/constants'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { Attendance, Reservation } from '../../../domain/entities/Attendance'
import moment from 'moment'
import { db } from '../../../app/boot'

type NewRes = Reservation & {
    index: number
}
export const checkCurrentReservation = (
    reservations: Reservation[],
    date?: number
): NewRes | undefined => {
    const targetDate = date
        ? moment.unix(date).format('MMM DD, YYYY')
        : moment().format('MMM DD, YYYY')

    const filtered: NewRes[] = []
    reservations.forEach((reservation: Reservation, idx: number) => {
        if (
            reservation.date === targetDate &&
            reservation.driverId !== '' &&
            reservation.assistantId !== '' &&
            !reservation.color
        ) {
            filtered.push({
                ...reservation,
                index: idx,
            } as NewRes)
        }
    })

    if (!filtered[0]) return undefined

    return filtered[0]
}

export const getAttendance = async (
    driverId: string,
    assistantId: string,
    date: number
) => {
    const ref = collection(db, PERSONNEL_ATTENDANCE_REPOSITORY)

    const currentDate = moment.unix(date)
    const q = query(
        ref,
        where('driverId', '==', driverId),
        where('assistantId', '==', assistantId),
        where('date', '==', currentDate.format('MMM DD, YYYY')),
        where('status', '==', 'pending')
    )

    const snapshot = await getDocs(q)
    // eslint-disable-next-line no-console
    const firstData = snapshot.docs[0]
    if (!firstData) return
    const data = firstData.data()
    if (!data) return

    return {
        ...data,
        id: firstData.id as string,
    } as Attendance
}
