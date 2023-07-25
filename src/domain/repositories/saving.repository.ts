import { Saving } from '../entities/Saving'

export interface SavingRepository {
    AddSaving(payload: Saving): Saving
    UpdateSaving(payload: Saving): Saving | undefined
    GetMemberSavings(id: string): Saving[]
    GetAllMemberSaving(): Saving[]
    DeleteSaving(id: string): string | undefined
    GetSaving(id: string): Saving
}

export interface SavingFirebaseRepository {
    AddSaving(payload: Omit<Saving, 'id'>): Promise<Saving | false>
    UpdateSaving(
        payload: Saving & {
            id: string
        }
    ): Promise<Saving | undefined>
    GetAllMemberSaving(payload: {
        memberId: string
        partnerCode: string
    }): Promise<Saving[]>
    DeleteSaving(id: string): Promise<string | undefined>
    GetSaving(id: string): Promise<Saving>
    getTeamSavings(partnerCode: string): Promise<Saving[]>
}
