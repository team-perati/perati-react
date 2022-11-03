export interface SystemRepository {
    systemInit(): any
    Export(): any
    Import(payload: any): any
    updateSystemConfig(payload: any): any
    getSystemConfig(): any
}
