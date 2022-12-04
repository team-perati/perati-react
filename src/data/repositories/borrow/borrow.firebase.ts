import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    query,
    updateDoc,
    where,
} from 'firebase/firestore'
import { db } from '../../../app/boot'
import { Borrow } from '../../../domain/entities/Borrow'
import { BorrowRepository } from '../../../domain/repositories/borrow.repository'
import { BORROWERS_REPOSITORY } from '../constants'

export class BorrowFirebaseImplementation implements BorrowRepository {
    async borrow(payload: Borrow): Promise<Borrow> {
        const ref = collection(db, BORROWERS_REPOSITORY)
        const docRef = await addDoc(ref, payload)
        payload.id = docRef.id
        return payload
    }
    async updateBorrower(id: string, payload: Partial<Borrow>) {
        const ref = doc(db, BORROWERS_REPOSITORY, id)
        await updateDoc(ref, payload)
        return {
            ...(payload as Borrow),
            id: id,
        }
    }
    async deleteBorrower(payload: Borrow) {
        const ref = doc(db, BORROWERS_REPOSITORY, payload.id as string)
        await deleteDoc(ref)
        return payload.id as string
    }
    async getBorrowers(
        payload: string | { partnerCode: string }
    ): Promise<Borrow[]> {
        if (typeof payload !== 'string') {
            const ref = query(
                collection(db, BORROWERS_REPOSITORY),
                where('partnerCode', '==', payload.partnerCode)
            )
            const docSnap = await getDocs(ref)
            const docMaps = docSnap.docs.map(
                (docData) =>
                    ({
                        ...docData.data(),
                        id: docData.id,
                    } as Borrow & {
                        id: string
                    })
            )

            return docMaps
        } else {
            const ref = doc(db, BORROWERS_REPOSITORY)
            const docSnap = await getDoc(ref)
            return [
                {
                    ...docSnap.data(),
                    id: docSnap.id,
                } as Borrow,
            ]
        }
    }
}
