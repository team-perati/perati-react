export function createPeerMentorPairs(drivers: any, assistants: any) {
    // Sort the array by rank in ascending order, assuming lower rank is better.

    // Separate drivers and assistants.

    // Initialize an array to hold the assistant-driver pairs.
    const pairs: any = []

    // Pair a top-performing driver with a low-performing assistant, and vice-versa.
    for (let i = 0; i < Math.min(drivers.length, assistants.length); i++) {
        const topDriver = drivers[i]
        const lowAssistant = assistants[assistants.length - 1 - i]
        const topAssistant = assistants[i]
        const lowDriver = drivers[drivers.length - 1 - i]

        pairs.push({
            topDriver: topDriver,
            lowAssistant: lowAssistant,
        })
        pairs.push({
            topAssistant: topAssistant,
            lowDriver: lowDriver,
        })
    }

    return pairs
}
export function checkForDuplicates(arr: any) {
    const seenDrivers = new Set()
    const seenAssistants = new Set()
    const leftOvers: any = []
    for (const item of arr) {
        if (item.topDriver) {
            if (seenDrivers.has(item.topDriver)) {
                // return true;
                delete item.topDriver
            }
            seenDrivers.add(item.topDriver)
        }

        if (item.lowDriver) {
            if (seenDrivers.has(item.lowDriver)) {
                // return true;
                delete item.lowDriver
            }
            seenDrivers.add(item.lowDriver)
        }

        if (item.topAssistant) {
            if (seenAssistants.has(item.topAssistant)) {
                // return true;
                delete item.topAssistant
            }
            seenAssistants.add(item.topAssistant)
        }

        if (item.lowAssistant) {
            if (seenAssistants.has(item.lowAssistant)) {
                delete item.lowAssistant
                // return true;
            }
            seenAssistants.add(item.lowAssistant)
        }
        const keys = Object.keys(item)
        if (keys.length) {
            leftOvers.push(item)
        }
    }

    return leftOvers
}
