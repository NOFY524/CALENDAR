export type message_t = 
| {type: "OPEN_SIDE_PANEL"}
| {type: "CLOSE_SIDE_PANEL"}
| {type: "TOGGLE_SIDE_PANEL"}
| {type: "ADD_EVENT"; payload: {date: string, title: string}}
| {type: "GET_EVENTS"; payload: {month: string}}
| {type: "EVENTS_RESULT"; payload: event_t[]};

export type event_t = {
    id: string;
    date: string;
    title: string;
}

export async function send_message(message: message_t): Promise<message_t | null> {
    return chrome.runtime.sendMessage(message);
}