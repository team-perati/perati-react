import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { LoginProp, User } from '../../../domain/entities/default/AdminUser'
// import { AuthLocalImplementation } from '../../../data/repositories/auth/auth.local'
import { AuthService } from '../../../domain/usecases/auth.usecase'
import { AuthFirebaseImplementation } from '../../../data/repositories/auth/auth.firebase'

interface InitState {
    isLoggedIn: boolean
    user: User
    errMessage: string
    loading: boolean
}
const initialState: InitState = {
    isLoggedIn: false,
    loading: false,
    user: {
        displayName: '',
        email: '',
        type: 'staff',
        partnerCode: '',
        emailVerified: false,
        myTeams: [],
        activeTeam: '',
        dontShowWelcomeMessage: false,
    },
    errMessage: '',
}

const localImpl = new AuthFirebaseImplementation()

export const login = createAsyncThunk('auth/login', (payload: LoginProp) => {
    const authService = new AuthService(localImpl)
    return authService.Login(payload)
})

export const logout = createAsyncThunk(
    'auth/logout',
    async (callback?: () => void) => {
        const authService = new AuthService(localImpl)
        return await authService.Logout(callback)
    }
)

export const register = (payload: User) => {
    const authService = new AuthService(localImpl)
    return authService.Register(payload)
}

export const isLoggedIn = async (callback?: (resp?: User) => void) => {
    const authService = new AuthService(localImpl)
    return await authService.isLoggedIn(callback)
}
export const updateUser = createAsyncThunk(
    'auth/updateUser',
    async (
        payload: Partial<User> & {
            id: string
        }
    ) => {
        const authService = new AuthService(localImpl)
        const { id, ...rest } = payload
        const resp = await authService.updateUser(rest, payload.id)
        if (resp) return rest
    }
)

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        clearErr: (state) => {
            state.errMessage = ''
        },
        setAuthState: (state, action) => {
            state = {
                ...state,
                ...action.payload,
            }
            return state
        },
    },
    extraReducers: (builder) => {
        builder.addCase(login.fulfilled, (state, action) => {
            if (!action.payload) return
            state.user =
                typeof action.payload === 'string'
                    ? initialState.user
                    : action.payload

            state.isLoggedIn = true
            state.errMessage =
                typeof action.payload === 'string' ? action.payload : ''
            state.loading = false
        })
        builder.addCase(login.rejected, (state, action) => {
            state.user = initialState.user
            state.isLoggedIn = false
            state.errMessage = action.error.code || ''
            state.loading = false
        })
        builder.addCase(login.pending, (state) => {
            state.user = initialState.user
            state.isLoggedIn = false
            state.errMessage = ''
            state.loading = true
        })
        // builder.addCase(isLoggedIn.fulfilled, (state, action) => {
        //     console.log(action)
        //     state.user = action.payload ? action.payload : initialState.user
        //     state.isLoggedIn = true
        // })
        // builder.addCase(isLoggedIn.rejected, (state) => {
        //     state.user = initialState.user
        //     state.isLoggedIn = false
        // })
        builder.addCase(logout.pending, (state) => {
            state.user = initialState.user
            state.isLoggedIn = false
            state.loading = true
        })

        builder.addCase(logout.fulfilled, (state) => {
            state.user = initialState.user
            state.isLoggedIn = false
            state.loading = false
        })

        builder.addCase(updateUser.fulfilled, (state, action) => {
            state.user = {
                ...state.user,
                ...action.payload,
            }
        })
    },
})

export const { clearErr, setAuthState } = authSlice.actions
