import { Share } from '../entities/Share'

export interface ShareRepository {
    AddShare(payload: Share): Share
    UpdateShare(payload: Share): Share | undefined
    GetMemberShares(id: string): Share[]
    GetAllMemberShare(): Share[]
    DeleteShare(id: string): string | undefined
    GetShare(id: string): Share
}
