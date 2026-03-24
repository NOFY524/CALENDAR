import { event_t, date_t, send_message } from "../shared/message";

// ── 메세지 헬퍼 ──────────────────────────────────────────────────

async function get_day_events(date: date_t): Promise<event_t[]> {
    const res = await send_message({ type: "GET_DAY_EVENTS", payload: { date } });
    if (res?.type === "EVENTS_RESULT") return res.payload;
    return [];
}

async function get_month_events(year: number, month: number): Promise<event_t[]> {
    const res = await send_message({ type: "GET_MONTH_EVENTS", payload: { year, month } });
    if (res?.type === "EVENTS_RESULT") return res.payload;
    return [];
}

async function add_event(date: date_t, title: string): Promise<void> {
    await send_message({ type: "ADD_EVENT", payload: { date, title } });
}

// ── Shadow DOM 컴포넌트 ──────────────────────────────────────────

const CSS = `
    :host {
        display: block;
        width: 100%;
        height: 100vh;
        font-family: 'Georgia', serif;
        background: #1a1a2e;
        color: #f0f0f0;
        overflow: hidden;
    }

    .panel {
        display: flex;
        flex-direction: column;
        height: 100%;
    }

    /* ── 헤더 ── */
    .header {
        background: #e94560;
        padding: 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-shrink: 0;
    }

    .header h1 {
        font-size: 18px;
        font-weight: bold;
        letter-spacing: 2px;
        text-transform: uppercase;
        color: white;
    }

    .nav-btn {
        background: none;
        border: none;
        color: white;
        font-size: 20px;
        cursor: pointer;
        padding: 4px 8px;
        border-radius: 4px;
        transition: background 0.15s;
    }

    .nav-btn:hover { background: rgba(255,255,255,0.2); }

    /* ── 캘린더 그리드 ── */
    .calendar {
        padding: 12px;
        flex-shrink: 0;
    }

    .weekdays {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        margin-bottom: 4px;
    }

    .weekday {
        text-align: center;
        font-size: 11px;
        color: #888;
        padding: 4px 0;
        letter-spacing: 1px;
    }

    .days {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 2px;
    }

    .day {
        aspect-ratio: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 6px;
        font-size: 13px;
        cursor: pointer;
        position: relative;
        transition: background 0.15s;
        color: #ccc;
    }

    .day:hover { background: rgba(233, 69, 96, 0.2); color: white; }

    .day.today {
        background: #e94560;
        color: white;
        font-weight: bold;
    }

    .day.selected {
        background: rgba(233, 69, 96, 0.4);
        color: white;
        outline: 1px solid #e94560;
    }

    .day.other-month { color: #444; }

    .day.has-events::after {
        content: '';
        position: absolute;
        bottom: 3px;
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: #e94560;
    }

    .day.today.has-events::after { background: white; }

    .day.empty { cursor: default; }
    .day.empty:hover { background: none; }

    /* ── 구분선 ── */
    .divider {
        height: 1px;
        background: rgba(255,255,255,0.08);
        margin: 0 12px;
        flex-shrink: 0;
    }

    /* ── 이벤트 목록 ── */
    .events-section {
        flex: 1;
        overflow-y: auto;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .events-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 4px;
    }

    .events-header h2 {
        font-size: 13px;
        color: #aaa;
        letter-spacing: 1px;
        font-weight: normal;
    }

    .add-btn {
        background: #e94560;
        border: none;
        color: white;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        font-size: 18px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
        transition: background 0.15s;
    }

    .add-btn:hover { background: #c2185b; }

    .event-item {
        background: rgba(255,255,255,0.05);
        border-left: 3px solid #e94560;
        border-radius: 0 6px 6px 0;
        padding: 8px 12px;
        font-size: 14px;
        color: #eee;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
    }

    .event-title { flex: 1; }

    .delete-btn {
        background: none;
        border: none;
        color: #666;
        cursor: pointer;
        font-size: 16px;
        padding: 0 2px;
        transition: color 0.15s;
        flex-shrink: 0;
    }

    .delete-btn:hover { color: #e94560; }

    .no-events {
        color: #555;
        font-size: 13px;
        text-align: center;
        padding: 20px 0;
    }

    /* ── 이벤트 추가 폼 ── */
    .add-form {
        display: flex;
        gap: 8px;
        margin-top: 4px;
    }

    .add-input {
        flex: 1;
        background: rgba(255,255,255,0.08);
        border: 1px solid rgba(233, 69, 96, 0.4);
        border-radius: 6px;
        padding: 8px 10px;
        color: white;
        font-size: 13px;
        font-family: inherit;
        outline: none;
        transition: border-color 0.15s;
    }

    .add-input:focus { border-color: #e94560; }
    .add-input::placeholder { color: #666; }

    .submit-btn {
        background: #e94560;
        border: none;
        color: white;
        border-radius: 6px;
        padding: 8px 14px;
        font-size: 13px;
        cursor: pointer;
        font-family: inherit;
        transition: background 0.15s;
    }

    .submit-btn:hover { background: #c2185b; }

    .cancel-btn {
        background: rgba(255,255,255,0.08);
        border: none;
        color: #aaa;
        border-radius: 6px;
        padding: 8px 10px;
        font-size: 13px;
        cursor: pointer;
        font-family: inherit;
        transition: background 0.15s;
    }

    .cancel-btn:hover { background: rgba(255,255,255,0.15); }

    /* 스크롤바 */
    .events-section::-webkit-scrollbar { width: 4px; }
    .events-section::-webkit-scrollbar-track { background: transparent; }
    .events-section::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
`;

// ── 날짜 유틸 ────────────────────────────────────────────────────

function today(): date_t {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
}

function is_same_date(a: date_t, b: date_t): boolean {
    return a.year === b.year && a.month === b.month && a.day === b.day;
}

function days_in_month(year: number, month: number): number {
    return new Date(year, month, 0).getDate();
}

function first_day_of_week(year: number, month: number): number {
    return new Date(year, month - 1, 1).getDay();
}

const MONTH_NAMES = ["January","February","March","April","May","June",
                     "July","August","September","October","November","December"];
const WEEKDAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

// ── CalendarPanel 클래스 ─────────────────────────────────────────

class CalendarPanel extends HTMLElement {
    private shadow: ShadowRoot;
    private current_year: number;
    private current_month: number;
    private selected_date: date_t;
    private events: event_t[] = [];
    private month_event_dates: Set<number> = new Set(); // day numbers that have events
    private showing_add_form = false;

    constructor() {
        super();
        this.shadow = this.attachShadow({ mode: "open" });

        const t = today();
        this.current_year = t.year;
        this.current_month = t.month;
        this.selected_date = t;
    }

    async connectedCallback() {
        this.render();
        await this.load_month_events();
        await this.load_day_events();
    }

    // ── 데이터 로딩 ──

    async load_month_events() {
        const all = await get_month_events(this.current_year, this.current_month);
        this.month_event_dates = new Set(all.map(e => e.date.day));
        this.update_calendar_grid();
    }

    async load_day_events() {
        this.events = await get_day_events(this.selected_date);
        this.update_events_section();
    }

    // ── 렌더링 ──

    render() {
        this.shadow.innerHTML = `
            <style>${CSS}</style>
            <div class="panel">
                ${this.render_header()}
                <div class="calendar">
                    <div class="weekdays">
                        ${WEEKDAYS.map(d => `<div class="weekday">${d}</div>`).join("")}
                    </div>
                    <div class="days" id="days-grid">
                        ${this.render_days()}
                    </div>
                </div>
                <div class="divider"></div>
                <div class="events-section" id="events-section">
                    ${this.render_events_section()}
                </div>
            </div>
        `;

        this.bind_events();
    }

    render_header(): string {
        return `
            <div class="header">
                <button class="nav-btn" id="prev-btn">&#8249;</button>
                <h1>${MONTH_NAMES[this.current_month - 1]} ${this.current_year}</h1>
                <button class="nav-btn" id="next-btn">&#8250;</button>
            </div>
        `;
    }

    render_days(): string {
        const t = today();
        const first = first_day_of_week(this.current_year, this.current_month);
        const total = days_in_month(this.current_year, this.current_month);
        const cells: string[] = [];

        // 이전 달 빈칸
        for (let i = 0; i < first; i++) {
            cells.push(`<div class="day empty"></div>`);
        }

        for (let d = 1; d <= total; d++) {
            const date: date_t = { year: this.current_year, month: this.current_month, day: d };
            const classes = [
                "day",
                is_same_date(date, t) ? "today" : "",
                is_same_date(date, this.selected_date) && !is_same_date(date, t) ? "selected" : "",
                this.month_event_dates.has(d) ? "has-events" : "",
            ].filter(Boolean).join(" ");

            cells.push(`<div class="${classes}" data-day="${d}">${d}</div>`);
        }

        return cells.join("");
    }

    render_events_section(): string {
        const label = is_same_date(this.selected_date, today())
            ? "Today"
            : `${this.selected_date.month}/${this.selected_date.day}`;

        const event_items = this.events.length > 0
            ? this.events.map(e => `
                <div class="event-item" data-id="${e.id}">
                    <span class="event-title">${e.title}</span>
                    <button class="delete-btn" data-id="${e.id}">×</button>
                </div>
            `).join("")
            : `<div class="no-events">No events</div>`;

        const add_form = this.showing_add_form ? `
            <div class="add-form">
                <input class="add-input" id="event-input" type="text" placeholder="Event title..." maxlength="100" />
                <button class="submit-btn" id="submit-btn">Add</button>
                <button class="cancel-btn" id="cancel-btn">✕</button>
            </div>
        ` : "";

        return `
            <div class="events-header">
                <h2>${label.toUpperCase()}</h2>
                <button class="add-btn" id="add-btn">+</button>
            </div>
            ${event_items}
            ${add_form}
        `;
    }

    // ── 부분 업데이트 ──

    update_calendar_grid() {
        const grid = this.shadow.getElementById("days-grid");
        if (grid) grid.innerHTML = this.render_days();
        this.bind_day_clicks();
    }

    update_events_section() {
        const section = this.shadow.getElementById("events-section");
        if (section) {
            section.innerHTML = this.render_events_section();
            this.bind_event_section_events();
        }
    }

    // ── 이벤트 바인딩 ──

    bind_events() {
        this.shadow.getElementById("prev-btn")?.addEventListener("click", () => this.navigate(-1));
        this.shadow.getElementById("next-btn")?.addEventListener("click", () => this.navigate(1));
        this.bind_day_clicks();
        this.bind_event_section_events();
    }

    bind_day_clicks() {
        this.shadow.querySelectorAll(".day[data-day]").forEach(el => {
            el.addEventListener("click", (e) => {
                const day = parseInt((e.currentTarget as HTMLElement).dataset.day!);
                this.select_day(day);
            });
        });
    }

    bind_event_section_events() {
        this.shadow.getElementById("add-btn")?.addEventListener("click", () => {
            this.showing_add_form = true;
            this.update_events_section();
            this.shadow.getElementById("event-input")?.focus();
        });

        this.shadow.getElementById("cancel-btn")?.addEventListener("click", () => {
            this.showing_add_form = false;
            this.update_events_section();
        });

        this.shadow.getElementById("submit-btn")?.addEventListener("click", () => this.submit_event());

        this.shadow.getElementById("event-input")?.addEventListener("keydown", (e) => {
            if ((e as KeyboardEvent).key === "Enter") this.submit_event();
            if ((e as KeyboardEvent).key === "Escape") {
                this.showing_add_form = false;
                this.update_events_section();
            }
        });

        this.shadow.querySelectorAll(".delete-btn").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                const id = (e.currentTarget as HTMLElement).dataset.id!;
                const event = this.events.find(ev => ev.id === id);
                if (!event) return;

                await send_message({type: "DELETE_EVENT", payload: {event: event}});
                
                this.events = this.events.filter(ev => ev.id !== id);
                if (this.events.length === 0) this.month_event_dates.delete(this.selected_date.day);
                this.update_events_section();
                this.update_calendar_grid();
            });
        });
    }

    // ── 액션 ──

    async navigate(delta: number) {
        this.current_month += delta;
        if (this.current_month > 12) { this.current_month = 1; this.current_year++; }
        if (this.current_month < 1)  { this.current_month = 12; this.current_year--; }

        // 헤더 텍스트 업데이트
        const h1 = this.shadow.querySelector(".header h1");
        if (h1) h1.textContent = `${MONTH_NAMES[this.current_month - 1]} ${this.current_year}`;

        this.month_event_dates.clear();
        await this.load_month_events();
    }

    async select_day(day: number) {
        this.selected_date = { year: this.current_year, month: this.current_month, day };
        this.showing_add_form = false;
        this.update_calendar_grid();
        await this.load_day_events();
    }

    async submit_event() {
        const input = this.shadow.getElementById("event-input") as HTMLInputElement;
        const title = input?.value.trim();
        if (!title) return;

        await add_event(this.selected_date, title);
        this.showing_add_form = false;
        this.month_event_dates.add(this.selected_date.day);
        await this.load_day_events();
        this.update_calendar_grid();
    }
}

customElements.define("calendar-panel", CalendarPanel);

// ── 마운트 ──────────────────────────────────────────────────────

const root = document.getElementById("root")!;
root.appendChild(document.createElement("calendar-panel"));