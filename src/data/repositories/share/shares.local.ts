import { ShareRepository } from '../../../domain/repositories/share.repository'
import { Share } from '../../../domain/entities/Share'
import { Member } from '../../../domain/entities/Member'
import { MemberLocalImplementation } from '../team/member.localImp'
import { message } from 'antd'

export class ShareLocalImplementation
    extends MemberLocalImplementation
    implements ShareRepository
{
    setStorage(key: string, data: any) {
        localStorage.setItem(key, JSON.stringify(data))
    }
    getStorage(key: string): undefined | any {
        const item = localStorage.getItem(key)
        if (item) {
            return JSON.parse(item)
        } else {
            return undefined
        }
    }
    findMember(id: string): Member | undefined {
        const key = 'members'
        const members: any[] | undefined = this.getStorage(key)
        if (members) {
            const memberIdx = members.findIndex(
                (member: Member) => member.id === id
            )
            if (memberIdx >= 0) {
                return members[memberIdx]
            }
        }
        return undefined
    }

    AddShare(payload: Share) {
        try {
            // const res = this.addShareToMember(payload.memberId, payload.amount)
            // if (!res) {
            //     throw `Share unsuccessfully added to member: ${payload.memberId}`
            // }
            const key = 'shares'
            let shares = this.getStorage(key)
            if (!shares) {
                shares = []
            }
            shares.push(payload)
            this.setStorage(key, shares)
            // this.addShareToMember(payload)
            this.calculateMemberShare(payload)
        } catch (err) {
            if (err instanceof Error) {
                message.error(err.message)
            } else {
                message.error('An unknown error occurred.')
            }
        }
        return payload
    }
    GetMemberShares(id: string) {
        const key = 'shares'
        const shares = this.getStorage(key)
        if (shares)
            return shares
                .map((share: Share) => share.memberId === id && share)
                .filter(Boolean)
        return []
    }
    DeleteShare(id: string) {
        const key = 'shares'
        const shares: Share[] = this.getStorage(key)
        if (shares) {
            const idx = shares.findIndex((share: Share) => share.id === id)
            if (idx >= 0) {
                const removedShare = shares.splice(idx, 1)[0]
                this.calculateMemberShare(removedShare, true)
                this.setStorage(key, shares)
                return id
            }
        }
        return undefined
    }
    UpdateShare(payload: Share) {
        const key = 'shares'
        const shares = this.getStorage(key)
        if (shares) {
            const idx = shares.findIndex(
                (share: Share) => share.id === payload.id
            )
            if (idx >= 0) {
                const prevShare = shares[idx]
                if (
                    payload.amount !== prevShare.amount ||
                    payload.creation !== prevShare.creation
                ) {
                    this.calculateMemberShare(prevShare, true)

                    this.calculateMemberShare(payload)
                }
                shares[idx] = {
                    ...shares[idx],
                    ...payload,
                }
                this.setStorage(key, shares)
                return payload
            }
        }
        return undefined
    }
    GetShare(id: string) {
        const key = 'shares'
        const shares = this.getStorage(key)
        if (shares) {
            const share = shares.find((share: Share) => share.id === id)
            if (share) return share
            return undefined
        }
    }
    GetAllMemberShare(): Share[] {
        const key = 'shares'
        const shares: Share[] = this.getStorage(key)
        if (shares) {
            return shares
        }
        return []
    }
}
