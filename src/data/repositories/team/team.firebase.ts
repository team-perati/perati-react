import { db } from '../../../app/boot'
import { Team } from '../../../domain/entities/Team'
import { TeamRepository } from '../../../domain/repositories/team.repository'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { firebaseAdd } from '../default'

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
}
