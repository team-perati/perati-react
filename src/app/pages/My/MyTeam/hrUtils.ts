import { SystemSettings } from "@/domain/entities/SystemSettings";
import moment from "moment";

export function calculateWorkTime(timeIn: string, timeOut: string, hrSettings?: SystemSettings['hr']) {
    const format = 'HH:mm';
  
    // Convert all times to Moment.js objects
    const actualTimeIn = moment(timeIn, format);
    const actualTimeOut = moment(timeOut, format);
    
    // const expectedTimeOut = moment(hrSettings.firstShiftOut, format);
  
    // Calculate total time rendered in minutes
    const renderedTime = moment.duration(actualTimeOut.diff(actualTimeIn)).asHours();
  
    // Calculate the number of minutes late for clocking in.
    // If the employee clocked in early, this will be negative.
    let minutesLate = 0;
    if(hrSettings){
        const expectedTimeIn = moment(hrSettings.firstShiftIn, format);
        if (actualTimeIn.isAfter(expectedTimeIn)) {
        minutesLate = moment.duration(actualTimeIn.diff(expectedTimeIn)).asMinutes();
        }
    }
  
    return {
      hours: Math.round(renderedTime),
      minutesLate
    };
  }
  