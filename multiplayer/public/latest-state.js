// Rendering consumes one newest snapshot, never a backlog of obsolete positions.
export function createLatestState(){let pending=null;return {push(state){pending=state;},take(){const state=pending;pending=null;return state;},clear(){pending=null;}};}
