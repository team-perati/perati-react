import { Member } from '../entities/Member'

export interface MemberRepository {
    AddMember(payload: Member): Member
    UpdateMember(payload: Member): Member | undefined
    GetMembers(): Member[]
    RemoveMember(id: string): string | undefined
    GetMember(id: string): Member
}
