const svg = d3.select("#visualization");
const width = 1400;
const height = 900;

// Layout — mirrors the other visualizations
const jiraSection = { x: 20, y: 150, width: 590, height: 700 };
const actorStrip = { x: 620, y: 150, width: 70 };
const gitSection = { x: 700, y: 150, width: 680, height: 700 };
const timelineSection = { x: 20, y: 20, width: 1360, height: 50 };

const colW = 108;
const jiraColumns = [
    { name: "In Progress", x: 0, color: "#FFF3E0" },
    { name: "TEST", x: colW, color: "#E3F2FD" },
    { name: "UAT", x: colW * 2, color: "#F3E5F5" },
    { name: "Ready for", x: colW * 3, color: "#E8F5E9", sub: "Release" },
    { name: "Done", x: colW * 4, color: "#C8E6C9" }
];

// Three independent service repos — each with its own DEV → QA → PROD pipeline
const repoColW = 226;
const repos = [
    { id: "A", name: "auth-svc",   x: 0,            accent: "#0288D1", panel: "#E1F5FE" },
    { id: "B", name: "orders-svc", x: repoColW,     accent: "#EF6C00", panel: "#FFF3E0" },
    { id: "C", name: "web-ui",     x: repoColW * 2, accent: "#8E24AA", panel: "#F3E5F5" }
];
const envs = [
    { key: "DEV",  dy: 78,  h: 80, color: "#FFF9C4" },
    { key: "QA",   dy: 250, h: 80, color: "#B3E5FC" },
    { key: "PROD", dy: 422, h: 80, color: "#C8E6C9" }
];

// Board lanes (relative to jiraSection.y) — one fixed row per feature so several
// features can sit in different columns at once without overlapping.
const lanes = [56, 150, 244, 338, 432, 526];

// Live PROD version per repo
const ver = { A: 1, B: 1, C: 1 };

let animationState = { step: 0, elements: [], running: false };

// Jira helpers
const colX = (colIdx) => jiraSection.x + colIdx * colW + 10;
const colCX = (colIdx) => jiraSection.x + colIdx * colW + colW / 2;

// Repo / env helpers
function repoIndex(id) { return repos.findIndex(r => r.id === id); }
function repoLeft(i) { return gitSection.x + repos[i].x; }
function repoCX(i) { return repoLeft(i) + repoColW / 2; }
function accentOf(id) { return repos[repoIndex(id)].accent; }
function envBox(i, j) {
    const x = repoLeft(i) + 18;
    const y = gitSection.y + envs[j].dy;
    const w = repoColW - 36;
    const h = envs[j].h;
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
}

// ---- Init / static layout -------------------------------------------------
function init() {
    svg.selectAll("*").remove();
    ver.A = 1; ver.B = 1; ver.C = 1;

    svg.append("defs").append("marker")
        .attr("id", "arrowhead")
        .attr("markerWidth", 10).attr("markerHeight", 10)
        .attr("refX", 9).attr("refY", 3).attr("orient", "auto")
        .append("polygon").attr("points", "0 0, 10 3, 0 6").attr("fill", "#333");

    // Timeline
    svg.append("rect")
        .attr("x", timelineSection.x).attr("y", timelineSection.y)
        .attr("width", timelineSection.width).attr("height", timelineSection.height)
        .attr("fill", "#f9f9f9").attr("stroke", "#999").attr("stroke-width", 2).attr("rx", 4);
    svg.append("text")
        .attr("x", timelineSection.x + 20).attr("y", timelineSection.y + 35)
        .attr("class", "label").attr("font-size", "16px").text("Timeline:");
    const weekWidth = (timelineSection.width - 100) / 3;
    [1, 2, 3].forEach((week, i) => {
        const x = timelineSection.x + 100 + (i * weekWidth);
        svg.append("rect")
            .attr("x", x).attr("y", timelineSection.y + 4)
            .attr("width", weekWidth).attr("height", timelineSection.height - 8)
            .attr("fill", ["#E3F2FD", "#FFF3E0", "#F3E5F5"][i])
            .attr("stroke", "#666").attr("stroke-width", 1).attr("rx", 3);
        svg.append("text")
            .attr("x", x + 10).attr("y", timelineSection.y + 33)
            .attr("class", "week-label").text(`Week ${week}`);
    });
    svg.append("rect").attr("id", "timeline-progress")
        .attr("x", timelineSection.x + 100).attr("y", timelineSection.y + 4)
        .attr("width", 0).attr("height", timelineSection.height - 8)
        .attr("fill", "#4CAF50").attr("opacity", 0.3);

    // Narration bar
    svg.append("rect").attr("id", "narration-bg")
        .attr("x", timelineSection.x).attr("y", 76)
        .attr("width", timelineSection.width).attr("height", 17)
        .attr("fill", "#f9f9f9").attr("stroke", "#ccc").attr("stroke-width", 1).attr("rx", 3);
    svg.append("text").attr("id", "narration-text")
        .attr("x", timelineSection.x + timelineSection.width / 2).attr("y", 88)
        .attr("text-anchor", "middle").attr("class", "label-small").attr("font-size", "11px")
        .text("Press ▶ Start Animation to play the walkthrough");

    // Jira board header + columns
    svg.append("rect").attr("x", jiraSection.x).attr("y", 95)
        .attr("width", jiraSection.width).attr("height", 32).attr("fill", "#37474F").attr("rx", 4);
    svg.append("text").attr("x", jiraSection.x + jiraSection.width / 2).attr("y", 117)
        .attr("text-anchor", "middle").attr("font-size", "16px").attr("font-weight", "700")
        .attr("fill", "white").text("📋 Jira Board — features across all services");
    jiraColumns.forEach(col => {
        svg.append("rect").attr("x", jiraSection.x + col.x).attr("y", jiraSection.y)
            .attr("width", colW).attr("height", jiraSection.height)
            .attr("fill", col.color).attr("stroke", "#999").attr("stroke-width", 2).attr("rx", 4);
        svg.append("text").attr("x", jiraSection.x + col.x + colW / 2)
            .attr("y", jiraSection.y + (col.sub ? 22 : 30)).attr("class", "label")
            .attr("text-anchor", "middle").text(col.name);
        if (col.sub) {
            svg.append("text").attr("x", jiraSection.x + col.x + colW / 2)
                .attr("y", jiraSection.y + 38).attr("class", "label").attr("text-anchor", "middle").text(col.sub);
        }
    });

    // Git section header
    svg.append("rect").attr("x", gitSection.x).attr("y", 95)
        .attr("width", gitSection.width).attr("height", 32).attr("fill", "#1565C0").attr("rx", 4);
    svg.append("text").attr("x", gitSection.x + gitSection.width / 2).attr("y", 117)
        .attr("text-anchor", "middle").attr("font-size", "16px").attr("font-weight", "700")
        .attr("fill", "white").text("🔀 Independent Repos & Pipelines");

    // Per-repo panels with their own DEV / QA / PROD pipeline
    repos.forEach((repo, i) => {
        svg.append("rect")
            .attr("x", repoLeft(i) + 6).attr("y", gitSection.y + 8)
            .attr("width", repoColW - 12).attr("height", gitSection.height - 16)
            .attr("fill", repo.panel).attr("stroke", repo.accent).attr("stroke-width", 1.5)
            .attr("rx", 6).attr("opacity", 0.45);

        svg.append("text").attr("x", repoLeft(i) + 18).attr("y", gitSection.y + 34)
            .attr("class", "label").attr("font-size", "13px").attr("fill", repo.accent)
            .text(`📦 ${repo.name}`);

        const vx = repoLeft(i) + repoColW - 52;
        svg.append("rect").attr("id", `ver-bg-${repo.id}`)
            .attr("x", vx).attr("y", gitSection.y + 20).attr("width", 40).attr("height", 20).attr("rx", 10)
            .attr("fill", "#fff").attr("stroke", repo.accent).attr("stroke-width", 1.5);
        svg.append("text").attr("id", `ver-${repo.id}`)
            .attr("x", vx + 20).attr("y", gitSection.y + 34).attr("text-anchor", "middle")
            .attr("font-size", "11px").attr("font-weight", "700").attr("fill", repo.accent).text("v1");

        envs.forEach((env, j) => {
            const b = envBox(i, j);
            svg.append("rect").attr("id", `env-${repo.id}-${env.key}`)
                .attr("x", b.x).attr("y", b.y).attr("width", b.w).attr("height", b.h)
                .attr("fill", env.color).attr("stroke", "#0066cc").attr("stroke-width", 1.5)
                .attr("rx", 4).attr("opacity", 0.85);
            svg.append("text").attr("x", b.x + 8).attr("y", b.y + 18)
                .attr("class", "label-small").attr("font-weight", "700").text(env.key);
            if (j < envs.length - 1) {
                const b2 = envBox(i, j + 1);
                svg.append("line").attr("x1", b.cx).attr("y1", b.y + b.h)
                    .attr("x2", b.cx).attr("y2", b2.y).attr("class", "arrow")
                    .attr("marker-end", "url(#arrowhead)").attr("opacity", 0.4);
            }
        });
    });

    for (let i = 0; i < repos.length - 1; i++) {
        const b1 = envBox(i, 2);
        const b2 = envBox(i + 1, 2);
        svg.append("line").attr("id", `contract-${i}`)
            .attr("x1", b1.x + b1.w).attr("y1", b1.cy)
            .attr("x2", b2.x).attr("y2", b2.cy)
            .attr("stroke", "#bbb").attr("stroke-width", 1.5).attr("stroke-dasharray", "4,3");
    }
    svg.append("text").attr("x", repoCX(1)).attr("y", gitSection.y + 422 + 80 + 24)
        .attr("text-anchor", "middle").attr("class", "label-small").attr("fill", "#888")
        .attr("font-size", "10px").text("↔ API contracts must stay compatible across versions");

    drawActors();
}

function drawActors() {
    const actors = [
        { name: "Developer", x: actorStrip.x + 35, y: jiraSection.y + 60, id: "dev", icon: "💻" },
        { name: "Analyst", x: actorStrip.x + 35, y: jiraSection.y + 260, id: "analyst", icon: "🔍" },
        { name: "Business", x: actorStrip.x + 35, y: jiraSection.y + 430, id: "business", icon: "👔" }
    ];

    svg.append("rect")
        .attr("x", actorStrip.x).attr("y", jiraSection.y)
        .attr("width", actorStrip.width).attr("height", jiraSection.height)
        .attr("fill", "#FAFAFA").attr("stroke", "#ddd").attr("stroke-width", 1).attr("rx", 4);

    actors.forEach(actor => {
        const g = svg.append("g").attr("id", `actor-${actor.id}`);
        const gradient = svg.append("defs").append("radialGradient")
            .attr("id", `gradient-${actor.id}`)
            .attr("cx", "50%").attr("cy", "50%").attr("r", "50%");
        gradient.append("stop").attr("offset", "0%").attr("stop-color", "#FFB74D");
        gradient.append("stop").attr("offset", "100%").attr("stop-color", "#FF5722");

        g.append("circle").attr("class", "actor").attr("id", `actor-head-${actor.id}`)
            .attr("cx", actor.x).attr("cy", actor.y).attr("r", 14)
            .attr("fill", `url(#gradient-${actor.id})`).attr("stroke", "#D84315").attr("stroke-width", 2);
        svg.append("text").attr("x", actor.x).attr("y", actor.y + 5)
            .attr("text-anchor", "middle").attr("font-size", "12px").text(actor.icon);
        g.append("line").attr("class", "actor")
            .attr("x1", actor.x).attr("y1", actor.y + 14).attr("x2", actor.x).attr("y2", actor.y + 35)
            .attr("stroke-width", 2).attr("stroke-linecap", "round");
        g.append("line").attr("class", "actor")
            .attr("x1", actor.x - 10).attr("y1", actor.y + 22).attr("x2", actor.x + 10).attr("y2", actor.y + 22)
            .attr("stroke-width", 2).attr("stroke-linecap", "round");
        g.append("line").attr("class", "actor")
            .attr("x1", actor.x).attr("y1", actor.y + 35).attr("x2", actor.x - 8).attr("y2", actor.y + 48)
            .attr("stroke-width", 2).attr("stroke-linecap", "round");
        g.append("line").attr("class", "actor")
            .attr("x1", actor.x).attr("y1", actor.y + 35).attr("x2", actor.x + 8).attr("y2", actor.y + 48)
            .attr("stroke-width", 2).attr("stroke-linecap", "round");
        svg.append("text").attr("x", actor.x).attr("y", actor.y + 62)
            .attr("class", "label-small").attr("text-anchor", "middle")
            .attr("font-weight", "600").attr("font-size", "8px").text(actor.name);
    });
}

// ---- Board cards ----------------------------------------------------------
function createCard(key, svc, label, laneY) {
    svg.append("rect").attr("class", "card").attr("id", `card-${key}`)
        .attr("x", colX(0)).attr("y", jiraSection.y + laneY).attr("width", 94).attr("height", 44)
        .attr("rx", 4).attr("stroke", accentOf(svc)).attr("fill", "#fff").attr("opacity", 0)
        .transition().duration(500).attr("opacity", 1);
    svg.append("text").attr("id", `card-${key}-text`)
        .attr("x", colCX(0)).attr("y", jiraSection.y + laneY + 27)
        .attr("class", "label-small").attr("text-anchor", "middle")
        .attr("font-weight", "600").attr("font-size", "9px").attr("opacity", 0).text(label)
        .transition().duration(500).attr("opacity", 1);
}

function moveCard(key, col, color) {
    d3.select(`#card-${key}`).transition().duration(1000).attr("x", colX(col)).attr("fill", color || "#fff");
    d3.select(`#card-${key}-text`).transition().duration(1000).attr("x", colCX(col));
}

function failCard(key) {
    d3.select(`#card-${key}`).attr("stroke", "#D32F2F").attr("stroke-width", 3).attr("fill", "#FFCDD2");
}

function clearCardStroke(key, svc) {
    d3.select(`#card-${key}`).attr("stroke", accentOf(svc)).attr("stroke-width", 2).attr("fill", "#fff");
}

// ---- Git pipeline markers / versions -------------------------------------
function showMarker(repoId, code) {
    d3.select(`#marker-${repoId}`).remove();
    const i = repoIndex(repoId);
    const b = envBox(i, 0);
    const g = svg.append("g").attr("id", `marker-${repoId}`);
    g.append("circle").attr("cx", b.cx + 24).attr("cy", b.cy).attr("r", 0)
        .attr("fill", "#fff").attr("stroke", accentOf(repoId)).attr("stroke-width", 3)
        .transition().duration(500).attr("r", 14);
    g.append("text").attr("x", b.cx + 24).attr("y", b.cy + 3)
        .attr("text-anchor", "middle").attr("font-size", "8px").attr("font-weight", "700")
        .attr("fill", accentOf(repoId)).text(code);
    flashEnv(i, 0);
}

function moveMarker(repoId, j) {
    const i = repoIndex(repoId);
    const b = envBox(i, j);
    const g = d3.select(`#marker-${repoId}`);
    g.select("circle").transition().duration(1000).attr("cx", b.cx + 24).attr("cy", b.cy);
    g.select("text").transition().duration(1000).attr("x", b.cx + 24).attr("y", b.cy + 3);
    flashEnv(i, j);
}

function shipMarker(repoId) {
    const i = repoIndex(repoId);
    flashEnv(i, 2);
    d3.select(`#marker-${repoId}`).transition().delay(700).duration(500).style("opacity", 0).remove();
}

function flashEnv(i, j) {
    d3.select(`#env-${repos[i].id}-${envs[j].key}`)
        .transition().duration(400).attr("stroke", "#4CAF50").attr("stroke-width", 3.5).attr("opacity", 1)
        .transition().duration(800).attr("stroke", "#0066cc").attr("stroke-width", 1.5).attr("opacity", 0.85);
}

function bumpVersion(repoId) {
    ver[repoId] += 1;
    d3.select(`#ver-${repoId}`).text("v" + ver[repoId]).attr("fill", "#2E7D32");
    d3.select(`#ver-bg-${repoId}`).attr("stroke", "#2E7D32");
}

// Ship a feature already sitting in UAT: Ready → Done on the board, marker → PROD, version bump
function shipFeature(repoId, key) {
    moveCard(key, 3, "#42A5F5");
    moveMarker(repoId, 2);
    setTimeout(() => { shipMarker(repoId); bumpVersion(repoId); }, 700);
    setTimeout(() => { moveCard(key, 4, "#9E9E9E"); }, 900);
}

function contracts(kind) {
    const sel = d3.selectAll("[id^='contract-']");
    if (kind === "skew") {
        sel.transition().duration(500).attr("stroke", "#F57F17").attr("stroke-width", 2.5).attr("stroke-dasharray", "4,3");
    } else if (kind === "ok") {
        sel.transition().duration(500).attr("stroke", "#2E7D32").attr("stroke-width", 2.5).attr("stroke-dasharray", "2,2");
    } else {
        sel.transition().duration(500).attr("stroke", "#bbb").attr("stroke-width", 1.5).attr("stroke-dasharray", "4,3");
    }
}

// ---- Small actor / timeline / narration helpers ---------------------------
function blinkActorHead(id) { d3.select(`#actor-head-${id}`).classed("actor-head-blink", true); }
function stopBlinkActorHead(id) { d3.select(`#actor-head-${id}`).classed("actor-head-blink", false); }
function highlightActor(id) { d3.select(`#actor-${id}`).selectAll(".actor").classed("actor-active", true); }
function unhighlightActor(id) { d3.select(`#actor-${id}`).selectAll(".actor").classed("actor-active", false); }

function updateTimeline(progress) {
    const maxWidth = timelineSection.width - 100;
    d3.select("#timeline-progress").transition().duration(500).attr("width", maxWidth * progress);
}

function narrate(text, kind) {
    const palette = {
        info: { bg: "#FFF9C4", stroke: "#F9A825", text: "#5D4037" },
        warn: { bg: "#FFE0B2", stroke: "#EF6C00", text: "#E65100" },
        fail: { bg: "#FFCDD2", stroke: "#D32F2F", text: "#C62828" },
        ok:   { bg: "#C8E6C9", stroke: "#2E7D32", text: "#1B5E20" }
    };
    const c = palette[kind] || palette.info;
    d3.select("#narration-bg").attr("fill", c.bg).attr("stroke", c.stroke);
    d3.select("#narration-text").attr("fill", c.text).text(text);
}

// ---- Animation steps ------------------------------------------------------
// Features: af1/af2 (auth-svc), or1/or2 (orders-svc), wb1/wb2 (web-ui).
// Several run in parallel and graduate at staggered times.
const steps = [
    {
        description: "Week 1 — three teams open features in parallel",
        action: () => {
            updateTimeline(0.04);
            narrate("Polyrepo, Week 1 — three teams open features in parallel, each in its own repo. No shared release train.", "info");
            highlightActor("dev");
            createCard("af1", "A", "AUTH-1", lanes[0]);
            createCard("or1", "B", "ORD-1", lanes[1]);
            createCard("wb1", "C", "WEB-1", lanes[2]);
            showMarker("A", "A1"); showMarker("B", "B1"); showMarker("C", "C1");
            return 1700;
        }
    },
    {
        description: "Features enter testing at their own pace",
        action: () => {
            updateTimeline(0.12);
            narrate("Each commit auto-deploys to its own DEV. AUTH-1 and WEB-1 reach testing first; ORD-1 is still in development.", "info");
            highlightActor("analyst"); blinkActorHead("analyst"); unhighlightActor("dev");
            moveCard("af1", 1, "#66BB6A"); moveMarker("A", 1);
            moveCard("wb1", 1, "#66BB6A"); moveMarker("C", 1);
            return 1900;
        }
    },
    {
        description: "AUTH-1 ships first; WEB-1 to UAT; ORD-1 reaches TEST",
        action: () => {
            updateTimeline(0.22);
            narrate("AUTH-1 clears UAT first and ships to PROD — auth-svc → v2. WEB-1 enters UAT; ORD-1 only now reaches testing.", "ok");
            highlightActor("business"); blinkActorHead("business");
            moveCard("af1", 2, "#66BB6A");
            setTimeout(() => shipFeature("A", "af1"), 900);
            moveCard("wb1", 2, "#66BB6A");
            moveCard("or1", 1, "#66BB6A"); moveMarker("B", 1);
            contracts("skew");
            unhighlightActor("business");
            return 2800;
        }
    },
    {
        description: "Version skew is normal; WEB-1 ships; ORD-1 to UAT",
        action: () => {
            updateTimeline(0.34);
            narrate("auth-svc is v2 while orders-svc & web-ui are v1 — a normal version matrix; their contracts must stay backward-compatible.", "warn");
            shipFeature("C", "wb1");
            moveCard("or1", 2, "#66BB6A");
            stopBlinkActorHead("business");
            return 2600;
        }
    },
    {
        description: "ORD-1 fails UAT — isolated; reworked; Week 2 AUTH-2 starts",
        action: () => {
            updateTimeline(0.46);
            narrate("ORD-1 fails UAT. Only orders-svc is held — AUTH-1 and WEB-1 already shipped. The failure is isolated to one repo.", "fail");
            failCard("or1");
            highlightActor("dev");
            setTimeout(() => { createCard("af2", "A", "AUTH-2", lanes[3]); showMarker("A", "A2"); }, 600);
            setTimeout(() => { clearCardStroke("or1", "B"); moveCard("or1", 0, "#fff"); showMarker("B", "B1"); }, 1200);
            return 2800;
        }
    },
    {
        description: "Week 2 — ORD-1 fix re-runs its pipeline and ships; AUTH-2 to TEST; ORD-2 starts",
        action: () => {
            updateTimeline(0.58);
            narrate("The ORD-1 fix re-runs orders-svc's own pipeline and ships — orders-svc → v2. No coordinated window, no waiting on other teams.", "ok");
            highlightActor("analyst");
            moveCard("or1", 1, "#66BB6A"); moveMarker("B", 1);
            setTimeout(() => moveCard("or1", 2, "#66BB6A"), 1000);
            setTimeout(() => shipFeature("B", "or1"), 1700);
            moveCard("af2", 1, "#66BB6A"); moveMarker("A", 1);
            setTimeout(() => createCard("or2", "B", "ORD-2", lanes[4]), 500);
            return 3200;
        }
    },
    {
        description: "AUTH-2 ships (v3); ORD-2 to TEST; WEB-2 starts",
        action: () => {
            updateTimeline(0.72);
            narrate("AUTH-2 ships — auth-svc → v3 — while orders-svc is v2 and web-ui v2. Version skew is the steady state, not an error.", "info");
            moveCard("af2", 2, "#66BB6A");
            setTimeout(() => shipFeature("A", "af2"), 800);
            showMarker("B", "B2");
            setTimeout(() => { moveCard("or2", 1, "#66BB6A"); moveMarker("B", 1); }, 400);
            setTimeout(() => { createCard("wb2", "C", "WEB-2", lanes[5]); showMarker("C", "C2"); }, 700);
            contracts("skew");
            return 3000;
        }
    },
    {
        description: "Week 3 — ORD-2 ships (v3); WEB-2 still mid-pipeline",
        action: () => {
            updateTimeline(0.88);
            narrate("Week 3 — ORD-2 ships when ready (orders-svc → v3). WEB-2 is still mid-pipeline; work doesn't stop at a batch boundary.", "info");
            moveCard("or2", 2, "#66BB6A");
            setTimeout(() => shipFeature("B", "or2"), 800);
            moveCard("wb2", 1, "#66BB6A"); moveMarker("C", 1);
            return 2800;
        }
    },
    {
        description: "The trade: parallel flow + autonomy vs a permanent version matrix",
        action: () => {
            updateTimeline(1.0);
            narrate("Independent release buys parallel flow & autonomy — every feature graduates the moment it's ready. The cost: backward-compatible contracts and a permanent version matrix. Batch (monorepo) trades the opposite way.", "info");
            contracts("ok");
            stopBlinkActorHead("analyst");
            unhighlightActor("business"); unhighlightActor("dev"); unhighlightActor("analyst");
            return 2200;
        }
    }
];

// ---- Runner / controls ----------------------------------------------------
async function runAnimation() {
    if (animationState.running) return;
    animationState.running = true;
    for (let i = animationState.step; i < steps.length; i++) {
        animationState.step = i;
        updateButtons();
        const delay = steps[i].action();
        await new Promise(resolve => setTimeout(resolve, delay));
    }
    animationState.step = steps.length;
    animationState.running = false;
    updateButtons();
}

async function nextStep() {
    if (animationState.running || animationState.step >= steps.length) return;
    const delay = steps[animationState.step].action();
    animationState.step++;
    updateButtons();
    await new Promise(resolve => setTimeout(resolve, delay));
}

function reset() {
    animationState.step = 0;
    animationState.running = false;
    init();
    updateButtons();
}

function updateButtons() {
    document.getElementById("nextBtn").disabled = animationState.step >= steps.length || animationState.running;
    document.getElementById("startBtn").disabled = animationState.running;
}

document.getElementById("startBtn").addEventListener("click", runAnimation);
document.getElementById("resetBtn").addEventListener("click", reset);
document.getElementById("nextBtn").addEventListener("click", nextStep);

init();
updateButtons();
