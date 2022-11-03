import { ShareRepository } from '../repositories/share.repository'
import { Share } from '../entities/Share'

export class ShareService {
    shareRepo: ShareRepository

    constructor(ir: ShareRepository) {
        this.shareRepo = ir
    }

    AddShare(payload: Share): Share {
        return this.shareRepo.AddShare(payload)
    }

    GetMemberShares(payload: string): Share[] {
        return this.shareRepo.GetMemberShares(payload)
    }

    DeleteShare(id: string): string | undefined {
        return this.shareRepo.DeleteShare(id)
    }

    GetShare(id: string): Share {
        return this.shareRepo.GetShare(id)
    }

    UpdateShare(payload: Share): Share | undefined {
        return this.shareRepo.UpdateShare(payload)
    }
    GetAllMemberShare(): Share[] {
        return this.shareRepo.GetAllMemberShare()
    }
}
