import { Expense } from "../entities/SystemSettings"

export interface ExpenseFirebaseRepository {
    AddExpense(payload: Expense): Promise<any>
    getTeamExpenses(partnerCode: string): Promise<any>
    DeleteExpense(
        id: string
    ): Promise<any>
    UpdateExpense(payload: Expense): Promise<any>
    GetExpense(id: string): Promise<any>
    createCategory(payload: any): Promise<any>
}