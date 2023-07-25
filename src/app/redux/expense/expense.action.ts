import { ExpenseFirebaseImplementation } from '../../../data/repositories/expense/expense.firebase'
import { Expense } from '../../../domain/entities/SystemSettings'
import { ExpenseService } from '../../../domain/usecases/expense.usecase'

const localImpl = new ExpenseFirebaseImplementation()
export const AddExpense = async (payload: Expense) => {
    const teamService = new ExpenseService(localImpl)
    return await teamService.AddExpense(payload)
}
