import { CalculateShare, Share } from '../entities/Share'

export interface ShareRepository {
    AddShare(payload: Share): Share
    UpdateShare(payload: Share): Share | undefined
    GetMemberShares(id: string): Share[]
    GetAllMemberShare(): Share[]
    DeleteShare(id: string): string | undefined
    GetShare(id: string): Share
}

export interface ShareFirebaseRepository {
    AddShare(payload: Omit<Share, 'id'>): Promise<Share | false>
    UpdateShare(
        payload: Share,
        prevShare: CalculateShare
    ): Promise<Share | undefined>
    GetMemberShares(payload: {
        memberId: string
        partnerCode: string
    }): Promise<Share[]>
    GetAllMemberShare(payload: {
        memberId: string
        partnerCode: string
    }): Promise<Share[]>
    DeleteShare(
        payload: CalculateShare & {
            id: string
        }
    ): Promise<string | undefined>
    GetShare(id: string): Promise<Share>
    calculateMemberShare(
        payload: CalculateShare,
        remove?: boolean
    ): Promise<boolean>
}
