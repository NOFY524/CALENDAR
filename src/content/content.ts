// ── 상태 ────────────────────────────────────────────────────────

let panel_open = false;
let btn_el: HTMLElement | null = null;
let hide_timer: ReturnType<typeof setTimeout> | null = null;

// ── Shadow DOM 버튼 생성 ─────────────────────────────────────────

function create_button(): HTMLElement {
    const host = document.createElement("div");
    host.id = "calendar-ext-host";

    const shadow = host.attachShadow({ mode: "open" });

    shadow.innerHTML = `
        <style>
            :host { all: initial; }

            .trigger {
                position: fixed;
                right: 0;
                top: 50%;
                transform: translateY(-50%) translateX(100%);
                z-index: 2147483647;

                width: 36px;
                height: 56px;
                background: #e94560;
                border: none;
                border-radius: 10px 0 0 10px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;

                box-shadow: -2px 0 12px rgba(233, 69, 96, 0.5);

                transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1),
                            background 0.15s;

                font-family: Georgia, serif;
            }

            .trigger:hover {
                background: #c2185b;
            }

            .trigger.visible {
                transform: translateY(-50%) translateX(0%);
            }

            .icon {
                width: 18px;
                height: 18px;
                fill: white;
            }
        </style>

        <button class="trigger" id="btn" title="Open Calendar">
            <svg class="icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="4" width="18" height="18" rx="3" ry="3" fill="none" stroke="white" stroke-width="2"/>
                <line x1="3" y1="9" x2="21" y2="9" stroke="white" stroke-width="2"/>
                <line x1="8" y1="2" x2="8" y2="6" stroke="white" stroke-width="2" stroke-linecap="round"/>
                <line x1="16" y1="2" x2="16" y2="6" stroke="white" stroke-width="2" stroke-linecap="round"/>
                <rect x="7" y="13" width="3" height="3" rx="1" fill="white"/>
            </svg>
        </button>
    `;

    const btn = shadow.getElementById("btn")!;
    btn.addEventListener("click", on_click);

    return host;
}

// ── 표시 / 숨김 ──────────────────────────────────────────────────

function show_button() {
    if (panel_open || !btn_el) return;
    if (hide_timer) { clearTimeout(hide_timer); hide_timer = null; }

    const btn = btn_el.shadowRoot!.getElementById("btn")!;
    btn.classList.add("visible");
}

function hide_button(delay = 400) {
    if (hide_timer) clearTimeout(hide_timer);
    hide_timer = setTimeout(() => {
        const btn = btn_el?.shadowRoot?.getElementById("btn");
        btn?.classList.remove("visible");
    }, delay);
}

// ── 클릭 핸들러 ─────────────────────────────────────────────────

function on_click() {
    chrome.runtime.sendMessage({ type: "OPEN_SIDE_PANEL" });
    panel_open = true;
    hide_button(0);
}

// ── 마우스 감지 ──────────────────────────────────────────────────

const TRIGGER_ZONE = 40; // px — 우측에서 이 거리 이내면 show

document.addEventListener("mousemove", (e: MouseEvent) => {
    if (panel_open) return;

    const from_right = window.innerWidth - e.clientX;

    if (from_right <= TRIGGER_ZONE) {
        show_button();
    } else {
        hide_button();
    }
});

// 버튼 위에 마우스 있을 때 hide 취소
function bind_btn_hover() {
    const btn = btn_el?.shadowRoot?.getElementById("btn");
    if (!btn) return;
    btn.addEventListener("mouseenter", () => {
        if (hide_timer) { clearTimeout(hide_timer); hide_timer = null; }
    });
    btn.addEventListener("mouseleave", () => hide_button());
}

// ── 사이드패널 닫힘 감지 ─────────────────────────────────────────

// sidepanel이 닫히면 다시 버튼 활성화
chrome.runtime.onMessage.addListener((message: { type: string }) => {
    if (message.type === "SIDE_PANEL_CLOSED") {
        panel_open = false;
    }
});

// ── 초기화 ───────────────────────────────────────────────────────

btn_el = create_button();
document.documentElement.appendChild(btn_el);
bind_btn_hover();