import { Member } from '../entities/Member'

export interface MemberRepository {
    AddMember(payload: Member): Member
    UpdateMember(payload: Member): Member | undefined
    GetMembers(): Member[]
    RemoveMember(id: string): string | undefined
    GetMember(id: string): Member
}
export interface MemberFirebaseRepository {
    AddMember(payload: Member): Promise<Member>
    UpdateMember(payload: Member): Promise<Member | undefined>
    GetMembers(): Promise<Member[]>
    RemoveMember(id: string): Promise<string | undefined>
    GetMember(id: string): Promise<Member>
}
