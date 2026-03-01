import { message_t } from "../shared/message";


chrome.runtime.onMessage.addListener((message: message_t, sender: chrome.runtime.MessageSender, sendResponse: (response: message_t | null) => void) => {
    let response: message_t | null = null;
    switch (message.type) {
    case "OPEN_SIDE_PANEL":
        if (sender.tab?.id) {
            chrome.sidePanel.open({tabId: sender.tab.id});
        }
        break;
    case "CLOSE_SIDE_PANEL":
        if (sender.tab?.id) {
            chrome.sidePanel.close({tabId: sender.tab.id});
        }

    case "GET_EVENTS":
        let msg: message_t = {type: "EVENTS_RESULT", payload: []}
        response = msg;
    }

    sendResponse(response);
    return true;
})