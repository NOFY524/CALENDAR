import { message_t, date_t, event_t, storage_t, STORAGE_KEY } from "../shared/message";

chrome.storage.local.get("events");

async function get_day_events(date: date_t): Promise<event_t[]> {
    let {[STORAGE_KEY]: storage} = await chrome.storage.local.get<{[STORAGE_KEY]: storage_t}>(STORAGE_KEY);

    return storage[date.year]?.[date.month]?.[date.day] ?? [];
}

async function get_month_events(year: number, month: number): Promise<event_t[]> {
    let events: event_t[] = [];

    for (let i = 1; i <= 31; i++) {
        events = events.concat(await get_day_events({year, month, day: i}));
    }

    return events;
}

async function add_event(event: event_t) {
    let {[STORAGE_KEY]: storage} = await chrome.storage.local.get<{[STORAGE_KEY]: storage_t}>(STORAGE_KEY);

    if (!storage[event.date.year])
        storage[event.date.year] = {};

    if (!storage[event.date.year][event.date.month])
        storage[event.date.year][event.date.month] = {};

    if (!storage[event.date.year][event.date.month][event.date.day])
        storage[event.date.year][event.date.month][event.date.day] = [];

    storage[event.date.year][event.date.month][event.date.day].push(event);

    await chrome.storage.local.set({ [STORAGE_KEY]: storage });
}

async function delete_event(event: event_t) {
    let {[STORAGE_KEY]: storage} = await chrome.storage.local.get<{[STORAGE_KEY]: storage_t}>(STORAGE_KEY);

    if (!storage[event.date.year] || !storage[event.date.year][event.date.month] || !storage[event.date.year][event.date.month][event.date.day])
        return;

    let events = storage[event.date.year][event.date.month][event.date.day];
    let index = -1;

    for (let i = 0; i < events.length; i++) {
        if (events[i].id == event.id) {
            index = i;

            break;
        }
    }

    storage[event.date.year][event.date.month][event.date.day] = events.filter((_, i) => i != index);

    await chrome.storage.local.set({[STORAGE_KEY]: storage});
}

chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.set({ [STORAGE_KEY]: {} });
})

function handle_message(message: message_t, sender: chrome.runtime.MessageSender, sendResponse: (response: message_t | null) => void) {
    switch (message.type) {
    case "OPEN_SIDE_PANEL":
        if (sender.tab?.windowId) {
            chrome.sidePanel.open({ windowId: sender.tab.windowId });

            chrome.tabs.query({ windowId: sender.tab.windowId }, (tabs) => {
                tabs.forEach(tab => {
                    if (tab.id) chrome.tabs.sendMessage(tab.id, { type: "SIDE_PANEL_OPENED" });
                });
            });
        }
        break;

    case "GET_DAY_EVENTS":
        get_day_events(message.payload.date).then(
            (events: event_t[]) => {
                sendResponse({type: "EVENTS_RESULT", payload: events});
            }
        );

        return true;

    case "GET_MONTH_EVENTS":
        get_month_events(message.payload.year, message.payload.month).then(
            (events: event_t[]) => {
                sendResponse({type: "EVENTS_RESULT", payload: events});
            }
        );

        return true;

    case "ADD_EVENT": {
        const event: event_t = {
            id: crypto.randomUUID(),
            date: message.payload.date,
            title: message.payload.title
        };

        add_event(event);

        break;
    }

    case "DELETE_EVENT": 
        delete_event(message.payload.event);
    }

    sendResponse(null);
    return false;
}

chrome.runtime.onMessage.addListener(handle_message);

chrome.sidePanel.onClosed.addListener((info) => {
    chrome.tabs.query({ windowId: info.windowId }, (tabs) => {
        tabs.forEach(tab => {
            if (tab.id) chrome.tabs.sendMessage(tab.id, { type: "SIDE_PANEL_CLOSED" });
        });
    });
});