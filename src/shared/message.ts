export type message_t = 
| {type: "OPEN_SIDE_PANEL"}
| {type: "SIDE_PANEL_OPENED"}
| {type: "SIDE_PANEL_CLOSED"}
| {type: "ADD_EVENT"; payload: {date: date_t, title: string}}
| {type: "DELETE_EVENT"; payload: {event: event_t}}
| {type: "GET_DAY_EVENTS"; payload: {date: date_t}}
| {type: "GET_MONTH_EVENTS"; payload: {year: number, month: number}}   
| {type: "EVENTS_RESULT"; payload: event_t[]};

export const STORAGE_KEY = "events";

export type storage_t = {
    [year: number]: {
        [month: number]: {
            [day: number]: event_t[];
        }
    }
}

export type date_t = {
    year: number,
    month: number,
    day: number
};

export type event_t = {
    id: string;
    date: date_t;
    title: string;
};

export async function send_message(message: message_t): Promise<message_t | null> {
    return chrome.runtime.sendMessage(message);
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function current_day_index(): number {
    const tmp = new Date();

    return Math.floor((Date.now() - (tmp.getTimezoneOffset() * 60 * 1000)) / MS_PER_DAY);
}

export function date_to_day_index(date: date_t): number {
    const tmp = new Date();
    const utc_midnight = Date.UTC(
        date.year,
        date.month - 1, // JS month는 0-based
        date.day
    );

    return Math.floor((utc_midnight - (tmp.getTimezoneOffset() * 60 * 1000)) / MS_PER_DAY);
}

export function day_index_to_date(day_index: number): date_t {
    const tmp = new Date();
    const ms = (day_index * MS_PER_DAY) + (tmp.getTimezoneOffset() * 60 * 1000);
    const d = new Date(ms);

    return {
        year: d.getUTCFullYear(),
        month: d.getUTCMonth() + 1,
        day: d.getUTCDate()
    };
}