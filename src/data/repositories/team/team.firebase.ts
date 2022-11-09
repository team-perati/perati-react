import { auth, db } from '../../../app/boot'
import { Team, TeamMember, TeamPermission } from '../../../domain/entities/Team'
import { TeamRepository } from '../../../domain/repositories/team.repository'
import {
    doc,
    setDoc,
    getDoc,
    collection,
    getDocs,
    updateDoc,
    query,
    where,
} from 'firebase/firestore'
import { firebaseAdd } from '../default'
import moment from 'moment'

export class TeamFirebaseImplementation implements TeamRepository {
    async createTeam(payload: Team): Promise<any> {
        payload = firebaseAdd(payload)
        await setDoc(doc(db, 'team', payload.partnerCode), payload)
        return true
    }
    async getMyTeams(payload: string[]): Promise<Team[]> {
        const teams = payload.map(async (teamId) => {
            const snap = await getDoc(doc(db, 'team', teamId))
            return {
                ...snap.data(),
                id: snap.id,
            } as Team
        })
        return await Promise.all(teams)
    }

    async getTeamMembers(partnerCode: string): Promise<TeamMember[]> {
        const ref = collection(db, 'team', partnerCode, 'members')
        const q = query(ref, where('isRemoved', '==', false))
        const snap = await getDocs(q)
        const data: any = snap.docs.map(async (docSnap) => {
            const userSnap = await getDoc(doc(db, 'users', docSnap.id))
            return {
                ...userSnap.data(),
                ...docSnap.data(),
                id: docSnap.id,
            }
        })
        return await Promise.all(data)
    }
    async getTeamMemberPermission(payload: {
        partnerCode: string
        memberId: string
    }): Promise<TeamPermission> {
        const ref = doc(
            db,
            'team',
            payload.partnerCode,
            'members',
            payload.memberId
        )
        // const q = query(ref, where('isRemoved', '==', false))
        // const snap = await getDocs(q)
        // const data: any = snap.docs.map(async (docSnap) => {
        const userSnap = await getDoc(ref)
        return {
            ...userSnap.data(),
        } as TeamPermission
        // })
        // return await Promise.all(data)
    }
    async addTeamMember(
        payload: TeamMember,
        partnerCode: string
    ): Promise<boolean> {
        payload = firebaseAdd(payload)
        await setDoc(
            doc(db, 'team', partnerCode, 'members', payload.id),
            payload
        )
        return true
    }
    async removeTeamMember(
        memberId: string,
        partnerCode: string
    ): Promise<boolean> {
        // payload = firebaseAdd(payload)
        await updateDoc(doc(db, 'team', partnerCode, 'members', memberId), {
            isRemoved: true,
            modified: moment().unix(),
            modifiedBy: auth?.currentUser?.uid,
        })
        return true
    }
    async updateTeamMember(
        payload: Partial<TeamMember> & {
            id: string
            partnerCode: string
        }
    ): Promise<boolean> {
        // payload = firebaseAdd(payload)
        const { id, partnerCode, ...rest } = payload
        await updateDoc(
            doc(db, 'team', payload.partnerCode, 'members', payload.id),
            {
                modified: moment().unix(),
                modifiedBy: auth?.currentUser?.uid,
                ...rest,
            }
        )
        return true
    }
    async getTeamMember(payload: {
        id: string
        partnerCode: string
    }): Promise<TeamMember> {
        // payload = firebaseAdd(payload)
        const { id, partnerCode } = payload
        const snap = await getDoc(doc(db, 'team', partnerCode, 'members', id))

        return {
            ...snap.data(),
            id,
        } as TeamMember
    }
}
