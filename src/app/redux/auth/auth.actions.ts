import { AuthFirebaseImplementation } from '../../../data/repositories/auth/auth.firebase'
import { AuthService } from '../../../domain/usecases/auth.usecase'

const localImpl = new AuthFirebaseImplementation()

export const verifyCode = async (code: string) => {
    const authService = new AuthService(localImpl)
    return await authService.verifyCode(code)
}
