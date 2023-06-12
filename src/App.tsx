import 'antd/dist/antd.css'
import { ConfigProvider } from 'antd'
import RouteManager from './app/RouteManager'
import { Provider } from 'react-redux'
import { store } from './app/store'
import en from 'antd/lib/locale/en_US'
// import { useEffect } from 'react'
// import { systemInit } from './app/redux/system.slice'
import './app/boot'

const App = () => {
    // useEffect(() => {
    //     systemInit()
    // }, [])
    return (
        <Provider store={store}>
            <ConfigProvider locale={en}>
                <RouteManager />e
            </ConfigProvider>
        </Provider>
    )
}
export default App
