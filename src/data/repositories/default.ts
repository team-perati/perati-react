import moment from 'moment'
import { auth } from '../../app/boot'

export const firebaseAdd = (payload: any): any => {
    return {
        ...payload,
        modified: moment().unix(),
        creation: moment().unix(),
        modifiedBy: auth?.currentUser?.email || '',
    }
}
