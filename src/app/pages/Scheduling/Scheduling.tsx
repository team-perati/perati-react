import { Card,  } from 'antd';
import React from 'react';
import ShiftScheduler from '../VehiclesDriver/ShiftScheduler';

function Scheduling(props: any) {
    return (
        <div className="App" >
            <Card>
                <ShiftScheduler />  
            </Card>
        </div>
    );
}

export default Scheduling;