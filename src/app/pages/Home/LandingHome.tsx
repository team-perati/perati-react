import { useEffect, useState } from "react";
import ClientLandingPage from "./ClientLandingPage/ClientLandingPage";
import PeratiLandingPage from "./PeratiLandingPage/PeratiLandingPage";

const LandingHome = () => {
    const [isCompany, setIsCompany] = useState(false)
    useEffect(() => {
        const split = window.location.hostname.split(".")
        const hostName = split[0]
        // eslint-disable-next-line no-console
        setIsCompany(hostName !== 'perati')
    }, [])
    return (
        <div>
            {!isCompany && <PeratiLandingPage />}
            {isCompany && <ClientLandingPage />}
        </div>
    );
}

export default LandingHome;