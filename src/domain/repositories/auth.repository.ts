import { LoginProp, User } from '../entities/default/AdminUser'

export interface AuthRepository {
    Login(payload: LoginProp): Promise<User | undefined>
    Register(
        payload: User
    ): Promise<{ status: string; message: string; user?: User }>
    Logout(callback?: () => void): Promise<void>
    isLoggedIn(callback?: (resp?: User | null) => void): Promise<User>
    verifyCode(code: string): Promise<boolean>
    updateUser(payload: Partial<User>, uid: string): Promise<boolean>
}
