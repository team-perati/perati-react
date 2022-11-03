import { Actions } from './default/actions'
import { Member } from './Member'

export interface MemberReceivable extends Actions {
    // percentage: number
    // grossIncomeReceivable: number
    // grossShareReceivable: number
    // netReceivable: number
    // totalDeductions: number
    // weightedContributions: number
    // contributions: number
    // dividendByWeightedShare: number
    // gross: number
    // net: number
    id: Member['id']
    name: Member['name']
    weightedContributions: number
    contributions: number
    percentage: number
    dividendByWeightedShare: number
    gross: number
    totalDeductions: number
    net: number
}
