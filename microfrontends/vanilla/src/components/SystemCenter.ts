import { eventBus, sharedCountQueue, sharedMetricsQueue, seedDemoQueue, startMetricsGenerator } from '@mfe/shared';

export class SystemCenter extends HTMLElement {
    private maxPast = 50;
    private UPCAP = 3;
    private PASTCAP = 7;

    private upcomingMap: Record<string, Array<{ request: any; timestamp: number; source: 'queued' | 'processing' }>> = {};
    private pastMap: Record<string, Array<{ request: any; duration: number; status: 'completed' | 'failed'; error?: string; completedAt: number }>> = {};
    private statusMap: Record<string, string> = {};

    private activeTab: string = 'count';
    private seenUpcoming: Record<string, Set<string>> = {};
    private seenPast: Record<string, Set<string>> = {};

    private minUpcomingDwell = 600; // ms visible in upcoming before moving to past
    private upcomingAddedAt: Record<string, Record<string, number>> = {};

    // Shell + list update throttling
    private lastListUpdateAt = 0;
    private listUpdateTimeout: any = null;

    // Shadow DOM refs (set once)
    private shellInitialized = false;
    private tabsEl: HTMLElement | null = null;
    private upcomingEl: HTMLElement | null = null;
    private pastEl: HTMLElement | null = null;

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        // Initialize status and queue state
        try {
            this.statusMap['count'] = sharedCountQueue.getStatus() === 'processing' ? 'Processing' : 'Idle';
            this.statusMap['metrics'] = sharedMetricsQueue.getStatus() === 'processing' ? 'Processing' : 'Idle';
        } catch (e) {
            // ignore
        }

        // Build shell once
        this.ensureShell();

        // Listen for new QUEUED events
        eventBus.on('MFE_QUEUED', (payload) => {
            const q = payload?.queueName ?? 'default';
            this.upcomingMap[q] = this.upcomingMap[q] ?? [];
            const item = {
                request: payload.request,
                timestamp: payload.timestamp,
                source: 'queued' as const,
            };
            this.upcomingMap[q].push(item);
            this.upcomingAddedAt[q] = this.upcomingAddedAt[q] || {};
            this.upcomingAddedAt[q][String(payload.request.id)] = payload.timestamp || Date.now();
            this.scheduleListUpdate();
        });

        // Listen for PROCESSING events
        eventBus.on('MFE_PROCESSING', (payload) => {
            const q = payload?.queueName ?? 'default';
            this.upcomingMap[q] = this.upcomingMap[q] ?? [];
            const idx = this.upcomingMap[q].findIndex((u) => u.request.id === payload.request.id);
            if (idx >= 0) {
                this.upcomingMap[q][idx].source = 'processing';
            } else {
                this.upcomingMap[q].push({ request: payload.request, timestamp: payload.startedAt, source: 'processing' });
            }
            this.statusMap[q] = 'Processing';
            this.scheduleListUpdate();
        });

        // Listen for COMPLETED events (ensure brief visibility in upcoming)
        eventBus.on('MFE_COMPLETED', (payload) => {
            const q = payload?.queueName ?? 'default';
            const id = String(payload.request.id);
            const addedAt = this.upcomingAddedAt[q]?.[id];
            const now = Date.now();
            const elapsed = addedAt ? (now - addedAt) : this.minUpcomingDwell;
            const delay = Math.max(0, this.minUpcomingDwell - elapsed);

            const moveToPast = () => {
                // Remove from upcoming if present
                this.upcomingMap[q] = (this.upcomingMap[q] || []).filter((u) => String(u.request.id) !== id);
                // Add to past
                this.pastMap[q] = this.pastMap[q] ?? [];
                this.pastMap[q].unshift({ request: payload.request, duration: payload.duration, status: 'completed', completedAt: payload.completedAt });
                if (this.pastMap[q].length > this.maxPast) this.pastMap[q].pop();
                this.statusMap[q] = 'Idle';
                this.scheduleListUpdate();
            };

            if ((this.upcomingMap[q] || []).some(u => String(u.request.id) === id)) {
                setTimeout(moveToPast, delay);
            } else {
                moveToPast();
            }
        });

        // Listen for FAILED events (ensure brief visibility in upcoming)
        eventBus.on('MFE_FAILED', (payload) => {
            const q = payload?.queueName ?? 'default';
            const id = String(payload.request.id);
            const addedAt = this.upcomingAddedAt[q]?.[id];
            const now = Date.now();
            const elapsed = addedAt ? (now - addedAt) : this.minUpcomingDwell;
            const delay = Math.max(0, this.minUpcomingDwell - elapsed);

            const moveToPast = () => {
                this.upcomingMap[q] = (this.upcomingMap[q] || []).filter((u) => String(u.request.id) !== id);
                this.pastMap[q] = this.pastMap[q] ?? [];
                this.pastMap[q].unshift({ request: payload.request, duration: payload.duration, status: 'failed', error: payload.error, completedAt: payload.completedAt });
                if (this.pastMap[q].length > this.maxPast) this.pastMap[q].pop();
                this.statusMap[q] = 'Idle';
                this.scheduleListUpdate();
            };

            if ((this.upcomingMap[q] || []).some(u => String(u.request.id) === id)) {
                setTimeout(moveToPast, delay);
            } else {
                moveToPast();
            }
        });

        // System logs are now integrated into the event tracking
        eventBus.on('SYSTEM_LOG', (_payload) => {
            // optional: could display system logs grouped by queue
        });

        // Listen for queue status
        eventBus.on('MFE_QUEUE_STATUS', (payload) => {
            const q = payload?.queueName ?? 'default';
            this.statusMap[q] = payload?.status === 'processing' ? 'Processing' : 'Idle';
            // Do not re-render shell; keep buttons stable
        });

        // Seed a demo queue so the upcoming view has content on first load
        seedDemoQueue();
        startMetricsGenerator();
        this.scheduleListUpdate(true);
    }

    // Build static shell once
    private ensureShell() {
        if (this.shellInitialized || !this.shadowRoot) return;

        const queues = this.getKnownQueues();
        if (!this.activeTab || (queues.length && !queues.includes(this.activeTab))) {
            this.activeTab = queues[0] || 'count';
        }

        const style = `
            <style>
                :host {
                    display: block;
                    padding: 18px;
                    color: #00ff41;
                    font-family: 'JetBrains Mono', 'Courier New', monospace;
                    height: 100%;
                    box-sizing: border-box;
                    background: rgba(0, 10, 0, 0.6);
                    overflow-x: hidden;
                }
                .header-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; border-bottom: 1px solid rgba(0,255,65,0.08); padding-bottom: 8px; }
                .tabs { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
                .tab-btn { background: rgba(0,255,65,0.08); border: 1px solid rgba(0,255,65,0.18); color: #00ff41; padding: 6px 10px; border-radius: 6px; font-weight: 700; font-size: 0.7rem; letter-spacing: 0.5px; cursor: pointer; }
                .tab-btn.active { background: #00ff41; color: #001a00; border-color: #00ff41; }
                .mini-badge { margin-left: 6px; font-weight: 800; font-size: 0.65rem; opacity: 0.9; }

                .queues-grid { display: grid; grid-template-columns: 1fr; gap: 12px; height: calc(100% - 56px); }

                .queue-panel { background: rgba(255,255,255,0.02); border: 1px solid rgba(0,255,65,0.06); border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 8px; min-height: 0; min-width: 0; overflow-x: auto; }
                .section { display: flex; flex-direction: column; gap: 6px; overflow: hidden; min-height: 0; }
                .section-title { font-weight: bold; font-size: 0.75rem; opacity: 0.85; }
                .log-container { display: flex; flex-direction: column; gap: 6px; overflow: hidden; min-height: 0; }
                .log-container.upcoming { max-height: calc(var(--row-h) * 3); }
                .log-container.past { max-height: calc(var(--row-h) * 7); }

                .log-item { display: grid; grid-template-columns: 90px auto 90px 120px; gap: 12px; padding: 6px 8px; border-radius: 4px; font-size: 0.75rem; align-items: center; background: rgba(0,255,65,0.02); border: 1px solid rgba(0,255,65,0.04); box-sizing: border-box; min-width: 640px; height: var(--row-h); }
                .log-item.upcoming { background: rgba(0,255,65,0.03); }
                .log-item.history.failed { background: rgba(255,80,80,0.06); border-color: rgba(255,80,80,0.12); }
                .log-item.placeholder { opacity: 0.25; border-style: dashed; }
                .log-time { font-size: 0.7rem; opacity: 0.65; font-family: monospace; }
                .log-event { font-weight: 600; opacity: 0.9; white-space: nowrap; }
                .log-duration { font-size: 0.7rem; opacity: 0.7; text-align: right; white-space: nowrap; }
                .log-status-icon { text-align: right; white-space: nowrap; }
                .log-empty { display: none; }

                :host { --row-h: 36px; }
                @keyframes slideInTop { from { opacity: 0; transform: translateY(-12px); } to { opacity: 1; transform: translateY(0); } }
                .log-item.enter { animation: slideInTop 220ms ease-out both; }
            </style>
        `;

        const tabsHtml = `<div class="tabs">${queues.map(q => `
            <button class="tab-btn ${q === this.activeTab ? 'active' : ''}" data-tab="${q}">
              ${q.toUpperCase()} <span class="mini-badge">${this.statusMap[q] ?? 'Idle'}</span>
            </button>`).join('')}</div>`;

        const shell = `
            ${style}
            <div class="header-row">${tabsHtml}</div>
            <div class="queues-grid">
                <div class="queue-panel">
                    <div class="section">
                        <div class="section-title" id="up-title"></div>
                        <div class="log-container upcoming" id="upcoming-container"></div>
                    </div>
                    <div class="section">
                        <div class="section-title" id="past-title"></div>
                        <div class="log-container past" id="past-container"></div>
                    </div>
                </div>
            </div>
        `;

        this.shadowRoot!.innerHTML = shell;
        this.tabsEl = this.shadowRoot!.querySelector('.tabs');
        this.upcomingEl = this.shadowRoot!.getElementById('upcoming-container');
        this.pastEl = this.shadowRoot!.getElementById('past-container');

        // Wire tab clicks once
        const tabButtons = this.shadowRoot!.querySelectorAll<HTMLButtonElement>('.tab-btn');
        tabButtons.forEach(btn => {
            btn.onclick = () => {
                const next = btn.getAttribute('data-tab') || 'count';
                if (next !== this.activeTab) {
                    // update active class
                    this.shadowRoot!.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.activeTab = next;
                    this.updateListsImmediate();
                }
            };
        });

        this.shellInitialized = true;
    }

    private getKnownQueues(): string[] {
        const keys = Array.from(new Set([
            ...Object.keys(this.upcomingMap),
            ...Object.keys(this.pastMap),
            ...Object.keys(this.statusMap),
        ]));
        if (keys.length === 0) return ['count', 'metrics'];
        return keys;
    }

    private scheduleListUpdate(initial = false) {
        const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        const MIN_GAP = initial ? 0 : 100; // allow immediate first paint
        if (now - this.lastListUpdateAt < MIN_GAP) {
            clearTimeout(this.listUpdateTimeout);
            this.listUpdateTimeout = setTimeout(() => {
                this.updateListsImmediate();
            }, MIN_GAP);
            return;
        }
        this.updateListsImmediate();
    }

    private updateListsImmediate() {
        if (!this.shellInitialized || !this.upcomingEl || !this.pastEl) return;
        this.lastListUpdateAt = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

        const q = this.activeTab;
        // Init seen sets
        this.seenUpcoming[q] = this.seenUpcoming[q] || new Set<string>();
        this.seenPast[q] = this.seenPast[q] || new Set<string>();

        const upTitle = this.shadowRoot!.getElementById('up-title');
        const pastTitle = this.shadowRoot!.getElementById('past-title');

        const upcomingRaw = (this.upcomingMap[q] || []);
        const pastRaw = (this.pastMap[q] || []);

        const upShown = Math.min(this.UPCAP, upcomingRaw.length);
        const pastShown = Math.min(this.PASTCAP, pastRaw.length);
        if (upTitle) upTitle.textContent = `upcoming — showing ${upShown} of ${upcomingRaw.length}`;
        if (pastTitle) pastTitle.textContent = `completed/failed — showing ${pastShown} of ${pastRaw.length}`;

        const upcoming = upcomingRaw.slice(0, this.UPCAP);
        const upcomingHTMLCore = upcoming.map(item => {
            const time = new Date(item.timestamp).toLocaleTimeString();
            const status = item.source === 'processing' ? '⟳ PROCESSING' : '⧖ QUEUED';
            const isNew = !this.seenUpcoming[q].has(String(item.request.id));
            this.seenUpcoming[q].add(String(item.request.id));
            return `
                <div class="log-item upcoming ${isNew ? 'enter' : ''}">
                    <span class="log-time">${time}</span>
                    <span class="log-event">${item.request.framework} • ${item.request.type}</span>
                    <span class="log-duration"></span>
                    <span class="log-status">${status}</span>
                </div>
            `;
        }).join('');
        const upPlaceholders = Math.max(0, this.UPCAP - upcoming.length);
        const upcomingHTML = upcomingHTMLCore + (upPlaceholders ? Array.from({length: upPlaceholders}).map(() => `
            <div class="log-item placeholder">
              <span class="log-time">--:--:--</span>
              <span class="log-event">&nbsp;</span>
              <span class="log-duration">&nbsp;</span>
              <span class="log-status-icon">&nbsp;</span>
            </div>
        `).join('') : '');

        const past = pastRaw.slice(0, this.PASTCAP);
        const pastHTMLCore = past.map(item => {
            const time = new Date(item.completedAt).toLocaleTimeString();
            const statusClass = item.status === 'failed' ? 'failed' : 'completed';
            const statusIcon = item.status === 'failed' ? '✗' : '✓';
            const errorMsg = item.error ? ` - ${item.error}` : '';
            return `
                <div class="log-item history ${statusClass}">
                    <span class="log-time">${time}</span>
                    <span class="log-event">${item.request.framework} • ${item.request.type}</span>
                    <span class="log-duration">+${item.duration}ms</span>
                    <span class="log-status-icon">${statusIcon}${errorMsg}</span>
                </div>
            `;
        }).join('');
        const pastPlaceholders = Math.max(0, this.PASTCAP - past.length);
        const pastHTML = pastHTMLCore + (pastPlaceholders ? Array.from({length: pastPlaceholders}).map(() => `
            <div class="log-item placeholder">
              <span class="log-time">--:--:--</span>
              <span class="log-event">&nbsp;</span>
              <span class="log-duration">&nbsp;</span>
              <span class="log-status-icon">&nbsp;</span>
            </div>
        `).join('') : '');

        this.upcomingEl.innerHTML = upcomingHTML;
        this.pastEl.innerHTML = pastHTML;

        // Trim overflow with a slight delay to allow enter animations if any queued
        const trimDelay = 220;
        Object.keys(this.upcomingMap).forEach(qq => {
            if (this.upcomingMap[qq] && this.upcomingMap[qq].length > this.UPCAP) {
                setTimeout(() => {
                    this.upcomingMap[qq] = this.upcomingMap[qq].slice(0, this.UPCAP);
                    if (qq === this.activeTab) this.updateListsImmediate();
                }, trimDelay);
            }
        });
        Object.keys(this.pastMap).forEach(qq => {
            if (this.pastMap[qq] && this.pastMap[qq].length > this.PASTCAP) {
                setTimeout(() => {
                    this.pastMap[qq] = this.pastMap[qq].slice(0, this.PASTCAP);
                    if (qq === this.activeTab) this.updateListsImmediate();
                }, trimDelay);
            }
        });
    }
}
