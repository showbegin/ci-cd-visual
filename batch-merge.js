const svg = d3.select("#visualization");
const width = 1400;
const height = 900;

// Layout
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


const gitBranches = [
    { name: "DEV", y: 0, h: 170, color: "#FFF9C4", env: "DEV" },
    { name: "QA", y: 220, h: 230, color: "#B3E5FC", env: "QA (UAT + QA Tests)" },
    { name: "PROD", y: 480, h: 220, color: "#C8E6C9", env: "PROD" }
];

let animationState = {
    step: 0,
    elements: [],
    running: false
};

// Helpers
const colX = (colIdx) => jiraSection.x + colIdx * colW + 10;
const colCX = (colIdx) => jiraSection.x + colIdx * colW + colW / 2;

// Init
function init() {
    svg.selectAll("*").remove();
    
    
    svg.append("defs").append("marker")
        .attr("id", "arrowhead")
        .attr("markerWidth", 10)
        .attr("markerHeight", 10)
        .attr("refX", 9)
        .attr("refY", 3)
        .attr("orient", "auto")
        .append("polygon")
        .attr("points", "0 0, 10 3, 0 6")
        .attr("fill", "#333");
    
    
    svg.append("rect")
        .attr("x", timelineSection.x)
        .attr("y", timelineSection.y)
        .attr("width", timelineSection.width)
        .attr("height", timelineSection.height)
        .attr("fill", "#f9f9f9")
        .attr("stroke", "#999")
        .attr("stroke-width", 2)
        .attr("rx", 4);
    
    svg.append("text")
        .attr("x", timelineSection.x + 20)
        .attr("y", timelineSection.y + 35)
        .attr("class", "label")
        .attr("font-size", "16px")
        .text("Timeline:");
    
    
    const weekWidth = (timelineSection.width - 100) / 3;
    [1, 2, 3].forEach((week, i) => {
        const x = timelineSection.x + 100 + (i * weekWidth);
        svg.append("rect")
            .attr("x", x)
            .attr("y", timelineSection.y + 4)
            .attr("width", weekWidth)
            .attr("height", timelineSection.height - 8)
            .attr("fill", ["#E3F2FD", "#FFF3E0", "#F3E5F5"][i])
            .attr("stroke", "#666")
            .attr("stroke-width", 1)
            .attr("rx", 3);
        
        svg.append("text")
            .attr("x", x + 10)
            .attr("y", timelineSection.y + 33)
            .attr("class", "week-label")
            .text(`Week ${week}`);
    });
    
    
    svg.append("rect")
        .attr("id", "timeline-progress")
        .attr("x", timelineSection.x + 100)
        .attr("y", timelineSection.y + 4)
        .attr("width", 0)
        .attr("height", timelineSection.height - 8)
        .attr("fill", "#4CAF50")
        .attr("opacity", 0.3);
    
    
    svg.append("rect")
        .attr("x", jiraSection.x)
        .attr("y", 95)
        .attr("width", jiraSection.width)
        .attr("height", 32)
        .attr("fill", "#37474F")
        .attr("rx", 4);
    svg.append("text")
        .attr("x", jiraSection.x + jiraSection.width / 2)
        .attr("y", 117)
        .attr("text-anchor", "middle")
        .attr("font-size", "16px")
        .attr("font-weight", "700")
        .attr("fill", "white")
        .text("📋 Jira Board Pipeline");
    
    jiraColumns.forEach(col => {
        svg.append("rect")
            .attr("x", jiraSection.x + col.x)
            .attr("y", jiraSection.y)
            .attr("width", colW)
            .attr("height", jiraSection.height)
            .attr("fill", col.color)
            .attr("stroke", "#999")
            .attr("stroke-width", 2)
            .attr("rx", 4);
        
        svg.append("text")
            .attr("x", jiraSection.x + col.x + colW / 2)
            .attr("y", jiraSection.y + (col.sub ? 22 : 30))
            .attr("class", "label")
            .attr("text-anchor", "middle")
            .text(col.name);
        
        if (col.sub) {
            svg.append("text")
                .attr("x", jiraSection.x + col.x + colW / 2)
                .attr("y", jiraSection.y + 38)
                .attr("class", "label")
                .attr("text-anchor", "middle")
                .text(col.sub);
        }
    });
    
    
    svg.append("rect")
        .attr("x", gitSection.x)
        .attr("y", 95)
        .attr("width", gitSection.width)
        .attr("height", 32)
        .attr("fill", "#1565C0")
        .attr("rx", 4);
    svg.append("text")
        .attr("x", gitSection.x + gitSection.width / 2)
        .attr("y", 117)
        .attr("text-anchor", "middle")
        .attr("font-size", "16px")
        .attr("font-weight", "700")
        .attr("fill", "white")
        .text("🔀 Git & Deployment Pipeline");
    
    gitBranches.forEach(branch => {
        svg.append("rect")
            .attr("x", gitSection.x)
            .attr("y", gitSection.y + branch.y)
            .attr("width", gitSection.width)
            .attr("height", branch.h)
            .attr("fill", branch.color)
            .attr("stroke", "#0066cc")
            .attr("stroke-width", 2)
            .attr("rx", 4);
        
        svg.append("text")
            .attr("x", gitSection.x + 20)
            .attr("y", gitSection.y + branch.y + 30)
            .attr("class", "label")
            .attr("font-size", "16px")
            .text(branch.name);
        
        svg.append("text")
            .attr("x", gitSection.x + 20)
            .attr("y", gitSection.y + branch.y + 50)
            .attr("class", "label-small")
            .text(`${branch.env} Environment`);
    });
    
    
    drawActors();
}

function drawActors() {
    const actors = [
        { name: "Developer", x: actorStrip.x + 35, y: jiraSection.y + 60, id: "dev", icon: "💻" },
        { name: "Analyst", x: actorStrip.x + 35, y: jiraSection.y + 260, id: "analyst", icon: "🔍" },
        { name: "Business", x: actorStrip.x + 35, y: jiraSection.y + 430, id: "business", icon: "👔" }
    ];
    
    
    svg.append("rect")
        .attr("x", actorStrip.x)
        .attr("y", jiraSection.y)
        .attr("width", actorStrip.width)
        .attr("height", jiraSection.height)
        .attr("fill", "#FAFAFA")
        .attr("stroke", "#ddd")
        .attr("stroke-width", 1)
        .attr("rx", 4);
    
    actors.forEach(actor => {
        const g = svg.append("g").attr("id", `actor-${actor.id}`);
        
        const gradient = svg.append("defs").append("radialGradient")
            .attr("id", `gradient-${actor.id}`)
            .attr("cx", "50%").attr("cy", "50%").attr("r", "50%");
        gradient.append("stop").attr("offset", "0%").attr("stop-color", "#FFB74D");
        gradient.append("stop").attr("offset", "100%").attr("stop-color", "#FF5722");
        
        g.append("circle")
            .attr("class", "actor")
            .attr("id", `actor-head-${actor.id}`)
            .attr("cx", actor.x).attr("cy", actor.y).attr("r", 14)
            .attr("fill", `url(#gradient-${actor.id})`)
            .attr("stroke", "#D84315").attr("stroke-width", 2);
        
        svg.append("text")
            .attr("x", actor.x).attr("y", actor.y + 5)
            .attr("text-anchor", "middle").attr("font-size", "12px")
            .text(actor.icon);
        
        g.append("line").attr("class", "actor")
            .attr("x1", actor.x).attr("y1", actor.y + 14)
            .attr("x2", actor.x).attr("y2", actor.y + 35)
            .attr("stroke-width", 2).attr("stroke-linecap", "round");
        g.append("line").attr("class", "actor")
            .attr("x1", actor.x - 10).attr("y1", actor.y + 22)
            .attr("x2", actor.x + 10).attr("y2", actor.y + 22)
            .attr("stroke-width", 2).attr("stroke-linecap", "round");
        g.append("line").attr("class", "actor")
            .attr("x1", actor.x).attr("y1", actor.y + 35)
            .attr("x2", actor.x - 8).attr("y2", actor.y + 48)
            .attr("stroke-width", 2).attr("stroke-linecap", "round");
        g.append("line").attr("class", "actor")
            .attr("x1", actor.x).attr("y1", actor.y + 35)
            .attr("x2", actor.x + 8).attr("y2", actor.y + 48)
            .attr("stroke-width", 2).attr("stroke-linecap", "round");
        
        svg.append("text")
            .attr("x", actor.x).attr("y", actor.y + 62)
            .attr("class", "label-small").attr("text-anchor", "middle")
            .attr("font-weight", "600").attr("font-size", "8px")
            .text(actor.name);
    });
    
    svg.append("text")
        .attr("x", actorStrip.x + 35).attr("y", jiraSection.y + 330)
        .attr("class", "label-small").attr("text-anchor", "middle")
        .attr("fill", "#999").attr("font-size", "7px")
        .text("(DEV+QA)");
}

function blinkActorHead(actorId) {
    d3.select(`#actor-head-${actorId}`)
        .classed("actor-head-blink", true);
}

function stopBlinkActorHead(actorId) {
    d3.select(`#actor-head-${actorId}`)
        .classed("actor-head-blink", false);
}

function highlightActor(actorId) {
    d3.select(`#actor-${actorId}`).selectAll(".actor")
        .classed("actor-active", true);
}

function unhighlightActor(actorId) {
    d3.select(`#actor-${actorId}`).selectAll(".actor")
        .classed("actor-active", false);
}

function updateTimeline(progress) {
    const maxWidth = timelineSection.width - 100;
    d3.select("#timeline-progress")
        .transition()
        .duration(500)
        .attr("width", maxWidth * progress);
}

// Animation steps
const steps = [
    {
        description: "Week 1: Developers create multiple Jira cards",
        action: () => {
            updateTimeline(0.03);
            highlightActor("dev");
            [[1,60,"TASK-101"],[2,140,"TASK-102"],[3,220,"TASK-103"]].forEach(([n,y,t]) => {
                svg.append("rect").attr("class","card sprint1").attr("id",`card-${n}`)
                    .attr("x",colX(0)).attr("y",jiraSection.y+y).attr("width",90).attr("height",50).attr("rx",4);
                svg.append("text").attr("id",`card-${n}-text`).attr("x",colCX(0)).attr("y",jiraSection.y+y+30)
                    .attr("class","label-small").attr("text-anchor","middle").text(t);
            });
            return 1500;
        }
    },
    {
        description: "Developer commits to DEV",
        action: () => {
            updateTimeline(0.08);
            svg.append("circle").attr("class","commit").attr("id","commit-1")
                .attr("cx",gitSection.x+150).attr("cy",gitSection.y+80).attr("r",0).attr("stroke","#2196F3")
                .transition().duration(800).attr("r",15);
            svg.append("text").attr("x",gitSection.x+150).attr("y",gitSection.y+110)
                .attr("class","label-small").attr("text-anchor","middle").text("101,102,103");
            return 1500;
        }
    },
    {
        description: "Push triggers CI/CD → Deploy to DEV",
        action: () => {
            updateTimeline(0.12);
            svg.append("line").attr("class","arrow animated")
                .attr("x1",gitSection.x+165).attr("y1",gitSection.y+80)
                .attr("x2",gitSection.x+250).attr("y2",gitSection.y+80).attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("class","deployment").attr("id","deploy-dev")
                .attr("x",gitSection.x+250).attr("y",gitSection.y+60).attr("width",100).attr("height",40).attr("rx",4);
            svg.append("text").attr("id","deploy-dev-text").attr("x",gitSection.x+300).attr("y",gitSection.y+75)
                .attr("class","deploy-text").attr("text-anchor","middle").text("EKS DEV");
            svg.append("text").attr("id","deploy-dev-tasks").attr("x",gitSection.x+300).attr("y",gitSection.y+92)
                .attr("class","deploy-tasks").attr("text-anchor","middle").text("101,102,103");
            unhighlightActor("dev");
            return 1500;
        }
    },
    {
        description: "Analyst tests in DEV - Card 1 → QA",
        action: () => {
            updateTimeline(0.18);
            highlightActor("analyst"); blinkActorHead("analyst");
            
            // DEV test indicator
            const devTestG = svg.append("g").attr("id", "test-dev-group").attr("class", "test-indicator");
            
            
            devTestG.append("circle")
                .attr("cx", gitSection.x+400)
                .attr("cy", gitSection.y+80)
                .attr("r", 18)
                .attr("fill", "#E3F2FD")
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            
            devTestG.append("circle")
                .attr("cx", gitSection.x+400)
                .attr("cy", gitSection.y+80)
                .attr("r", 18)
                .attr("fill", "none")
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 2)
                .attr("opacity", 0.6)
                .transition()
                .duration(1500)
                .ease(d3.easeSinInOut)
                .attr("r", 24)
                .attr("opacity", 0)
                .on("end", function repeat() {
                    d3.select(this)
                        .attr("r", 18)
                        .attr("opacity", 0.6)
                        .transition()
                        .duration(1500)
                        .ease(d3.easeSinInOut)
                        .attr("r", 24)
                        .attr("opacity", 0)
                        .on("end", repeat);
                });
            
            
            devTestG.append("line")
                .attr("x1", gitSection.x+412)
                .attr("y1", gitSection.y+92)
                .attr("x2", gitSection.x+420)
                .attr("y2", gitSection.y+100)
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("stroke-linecap", "round")
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            svg.append("text").attr("id","test-dev-label").attr("x",gitSection.x+400).attr("y",gitSection.y+58)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","8px").text("🔍 Testing");
            svg.append("text").attr("id","test-dev-tasks").attr("x",gitSection.x+400).attr("y",gitSection.y+115)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","9px").text("101");
            d3.select("#card-1").transition().duration(1500).attr("x",colX(1)).attr("fill","#4CAF50");
            d3.select("#card-1-text").transition().duration(1500).attr("x",colCX(1));
            unhighlightActor("analyst");
            return 2000;
        }
    },
    {
        description: "Analyst tests Card 2 → QA",
        action: () => {
            updateTimeline(0.24);
            highlightActor("analyst");
            d3.select("#test-dev-tasks").text("101,102");
            d3.select("#card-2").transition().duration(1500).attr("x",colX(1)).attr("fill","#4CAF50");
            d3.select("#card-2-text").transition().duration(1500).attr("x",colCX(1));
            unhighlightActor("analyst");
            return 2000;
        }
    },
    {
        description: "Analyst tests Card 3 → QA",
        action: () => {
            updateTimeline(0.28);
            highlightActor("analyst");
            d3.select("#test-dev-tasks").text("101,102,103");
            d3.select("#card-3").transition().duration(1500).attr("x",colX(1)).attr("fill","#4CAF50");
            d3.select("#card-3-text").transition().duration(1500).attr("x",colCX(1));
            unhighlightActor("analyst");
            return 2000;
        }
    },
    {
        description: "Business starts UAT on Cards 1 & 2",
        action: () => {
            updateTimeline(0.3);
            highlightActor("business"); blinkActorHead("business");
            d3.select("#card-1").transition().duration(1500).attr("x",colX(2));
            d3.select("#card-1-text").transition().duration(1500).attr("x",colCX(2));
            d3.select("#card-2").transition().duration(1500).attr("x",colX(2)).attr("y",jiraSection.y+140);
            d3.select("#card-2-text").transition().duration(1500).attr("x",colCX(2));
            
            stopBlinkActorHead("analyst");
            unhighlightActor("business");
            return 2000;
        }
    },
    {
        description: "Week 1 End: Merge DEV → QA",
        action: () => {
            updateTimeline(0.33);
            highlightActor("dev");
            svg.append("path").attr("class","arrow animated").attr("id","merge-arrow-1")
                .attr("d",`M ${gitSection.x+150} ${gitSection.y+150} L ${gitSection.x+150} ${gitSection.y+300}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("x",gitSection.x+90).attr("y",gitSection.y+205).attr("width",50).attr("height",40)
                .attr("fill","#E3F2FD").attr("stroke","#2196F3").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+115).attr("y",gitSection.y+220).attr("class","label-small").attr("text-anchor","middle").text("DEV");
            svg.append("text").attr("x",gitSection.x+115).attr("y",gitSection.y+233).attr("class","label-small").attr("text-anchor","middle").text("↓");
            svg.append("text").attr("x",gitSection.x+115).attr("y",gitSection.y+243).attr("class","label-small").attr("text-anchor","middle").text("QA");
            // Note
            svg.append("rect").attr("id","note-bg").attr("x",jiraSection.x).attr("y",jiraSection.y-30)
                .attr("width",420).attr("height",26).attr("fill","#FFF9C4").attr("stroke","#F57F17").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("id","note-text-1").attr("x",jiraSection.x+210).attr("y",jiraSection.y-12)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#666").text("⚠ TASK-103 in QA column, code deployed to QA env");
            return 1800;
        }
    },
    {
        description: "Deploy to QA environment",
        action: () => {
            updateTimeline(0.35);
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+150).attr("cy",gitSection.y+300).attr("r",15);
            svg.append("text").attr("x",gitSection.x+150).attr("y",gitSection.y+330)
                .attr("class","label-small").attr("text-anchor","middle").text("101,102,103");
            svg.append("line").attr("class","arrow animated")
                .attr("x1",gitSection.x+165).attr("y1",gitSection.y+300).attr("x2",gitSection.x+250).attr("y2",gitSection.y+300)
                .attr("marker-end","url(#arrowhead)");
            setTimeout(() => {
                svg.append("rect").attr("class","deployment").attr("id","deploy-qa")
                    .attr("x",gitSection.x+250).attr("y",gitSection.y+280).attr("width",100).attr("height",40).attr("rx",4);
                svg.append("text").attr("id","deploy-qa-text").attr("x",gitSection.x+300).attr("y",gitSection.y+295)
                    .attr("class","deploy-text").attr("text-anchor","middle").text("EKS QA");
                svg.append("text").attr("id","deploy-qa-tasks").attr("x",gitSection.x+300).attr("y",gitSection.y+312)
                    .attr("class","deploy-tasks").attr("text-anchor","middle").text("101,102,103");
            }, 1200);
            unhighlightActor("dev");
            return 2000;
        }
    },
    // WEEK 2
    {
        description: "Week 2: Sprint 2 cards development",
        action: () => {
            updateTimeline(0.37);
            highlightActor("dev");
            [[4,300,"TASK-201"],[5,380,"TASK-202"]].forEach(([n,y,t]) => {
                svg.append("rect").attr("class","card sprint2").attr("id",`card-${n}`)
                    .attr("x",colX(0)).attr("y",jiraSection.y+y).attr("width",90).attr("height",50).attr("rx",4);
                svg.append("text").attr("id",`card-${n}-text`).attr("x",colCX(0)).attr("y",jiraSection.y+y+30)
                    .attr("class","label-small").attr("text-anchor","middle").text(t);
            });
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+200).attr("cy",gitSection.y+80).attr("r",0).attr("stroke","#FF9800")
                .transition().duration(800).attr("r",15);
            svg.append("text").attr("x",gitSection.x+200).attr("y",gitSection.y+110)
                .attr("class","label-small").attr("text-anchor","middle").text("201,202");
            
            d3.select("#deploy-dev-tasks").text("201,202");
            unhighlightActor("dev");
            return 1500;
        }
    },
    {
        description: "Analyst tests 103 in QA, Business tests 101,102",
        action: () => {
            updateTimeline(0.4);
            highlightActor("analyst"); highlightActor("business");
            blinkActorHead("analyst"); blinkActorHead("business");
            
            // QA test indicator
            const qaTestG = svg.append("g").attr("id", "test-qa-group").attr("class", "test-indicator");
            
            qaTestG.append("circle")
                .attr("cx", gitSection.x+400)
                .attr("cy", gitSection.y+280)
                .attr("r", 18)
                .attr("fill", "#E3F2FD")
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            
            qaTestG.append("circle")
                .attr("cx", gitSection.x+400)
                .attr("cy", gitSection.y+280)
                .attr("r", 18)
                .attr("fill", "none")
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 2)
                .attr("opacity", 0.6)
                .transition()
                .duration(1500)
                .ease(d3.easeSinInOut)
                .attr("r", 24)
                .attr("opacity", 0)
                .on("end", function repeat() {
                    d3.select(this)
                        .attr("r", 18)
                        .attr("opacity", 0.6)
                        .transition()
                        .duration(1500)
                        .ease(d3.easeSinInOut)
                        .attr("r", 24)
                        .attr("opacity", 0)
                        .on("end", repeat);
                });
            
            qaTestG.append("line")
                .attr("x1", gitSection.x+412)
                .attr("y1", gitSection.y+292)
                .attr("x2", gitSection.x+420)
                .attr("y2", gitSection.y+300)
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("stroke-linecap", "round")
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            svg.append("text").attr("id","test-qa-label").attr("x",gitSection.x+400).attr("y",gitSection.y+258)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","8px").text("🔍 Analyst");
            svg.append("text").attr("id","test-qa-tasks").attr("x",gitSection.x+400).attr("y",gitSection.y+315)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","9px").text("103");
            
            // UAT indicator
            const uatTestG = svg.append("g").attr("id", "test-uat-group").attr("class", "test-indicator");
            
            uatTestG.append("rect")
                .attr("x", gitSection.x+385)
                .attr("y", gitSection.y+350)
                .attr("width", 30)
                .attr("height", 20)
                .attr("rx", 3)
                .attr("fill", "#FFF3E0")
                .attr("stroke", "#FF9800")
                .attr("stroke-width", 3)
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            uatTestG.append("rect")
                .attr("x", gitSection.x+395)
                .attr("y", gitSection.y+347)
                .attr("width", 10)
                .attr("height", 5)
                .attr("rx", 2)
                .attr("fill", "#FF9800")
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            svg.append("text").attr("id","test-uat-label").attr("x",gitSection.x+400).attr("y",gitSection.y+340)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","8px").text("👔 UAT");
            svg.append("text").attr("id","test-uat-tasks").attr("x",gitSection.x+400).attr("y",gitSection.y+385)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","9px").text("101,102");
            unhighlightActor("analyst"); unhighlightActor("business");
            return 2000;
        }
    },
    {
        description: "TASK-103 analyst done → moves to UAT",
        action: () => {
            updateTimeline(0.43);
            highlightActor("business");
            d3.select("#note-bg").remove(); d3.select("#note-text-1").remove();
            d3.select("#card-3").transition().duration(1500).attr("x",colX(2)).attr("y",jiraSection.y+220);
            d3.select("#card-3-text").transition().duration(1500).attr("x",colCX(2));
            
            d3.select("#test-qa-tasks").text("—");
            d3.select("#test-uat-tasks").text("101,102,103");
            stopBlinkActorHead("analyst");
            unhighlightActor("business");
            return 1500;
        }
    },
    {
        description: "Analyst tests Sprint 2 cards in DEV → QA column",
        action: () => {
            updateTimeline(0.48);
            highlightActor("analyst"); blinkActorHead("analyst");
            d3.select("#test-dev-tasks").text("201,202");
            d3.select("#card-4").transition().duration(1500).attr("x",colX(1)).attr("fill","#4CAF50");
            d3.select("#card-4-text").transition().duration(1500).attr("x",colCX(1));
            d3.select("#card-5").transition().duration(1500).attr("x",colX(1)).attr("fill","#4CAF50");
            d3.select("#card-5-text").transition().duration(1500).attr("x",colCX(1));
            unhighlightActor("analyst");
            return 1500;
        }
    },
    {
        description: "TASK-201 → UAT (awaiting QA env deploy)",
        action: () => {
            updateTimeline(0.5);
            d3.select("#card-4").transition().duration(1500).attr("x",colX(2)).attr("y",jiraSection.y+300);
            d3.select("#card-4-text").transition().duration(1500).attr("x",colCX(2));
            
            svg.append("rect").attr("id","note-bg-2").attr("x",jiraSection.x).attr("y",jiraSection.y-30)
                .attr("width",460).attr("height",26).attr("fill","#FFF9C4").attr("stroke","#F57F17").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("id","note-text-2").attr("x",jiraSection.x+230).attr("y",jiraSection.y-12)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#666")
                .text("⚠ TASK-201 in UAT column, but code not in QA env yet");
            return 1500;
        }
    },
    {
        description: "TASK-102 test fails in QA env ❌",
        action: () => {
            updateTimeline(0.52);
            d3.select("#note-bg-2").remove(); d3.select("#note-text-2").remove();
            svg.append("rect").attr("id","fail-bg").attr("x",jiraSection.x).attr("y",jiraSection.y-60)
                .attr("width",460).attr("height",26).attr("fill","#FFCDD2").attr("stroke","#D32F2F").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("id","fail-text").attr("x",jiraSection.x+230).attr("y",jiraSection.y-42)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#D32F2F")
                .text("❌ TASK-102 failed UAT! Revert MR needed in QA branch");
            d3.select("#card-2").transition().duration(500).attr("stroke","#D32F2F").attr("stroke-width",3);
            return 2000;
        }
    },
    {
        description: "Revert MR for TASK-102 in QA",
        action: () => {
            updateTimeline(0.55);
            highlightActor("dev");
            svg.append("rect").attr("id","revert-chip").attr("x",gitSection.x+370).attr("y",gitSection.y+280).attr("width",80).attr("height",40)
                .attr("fill","#FFCDD2").attr("stroke","#D32F2F").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+410).attr("y",gitSection.y+295)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#D32F2F").text("REVERT");
            svg.append("text").attr("x",gitSection.x+410).attr("y",gitSection.y+312)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#D32F2F").attr("font-size","8px").text("TASK-102");
            
            d3.select("#deploy-qa-tasks").text("101,103");
            
            d3.select("#card-2").transition().duration(1500).attr("x",colX(0)).attr("y",jiraSection.y+140).attr("fill","#fff").attr("stroke","#2196F3").attr("stroke-width",2);
            d3.select("#card-2-text").transition().duration(1500).attr("x",colCX(0));
            
            d3.select("#test-uat-tasks").text("101,103");
            unhighlightActor("dev");
            return 2000;
        }
    },
    {
        description: "Remove fail note, continue",
        action: () => {
            updateTimeline(0.58);
            d3.select("#fail-bg").remove(); d3.select("#fail-text").remove();
            // Clear revert chip
            d3.select("#revert-chip").remove();
            d3.selectAll("[x='"+( gitSection.x+410)+"']").filter(function() {
                return d3.select(this).text() === "REVERT" || d3.select(this).text() === "TASK-102";
            }).remove();
            return 1000;
        }
    },
    {
        description: "Business approves Sprint 1 cards → Ready for Release",
        action: () => {
            updateTimeline(0.6);
            highlightActor("business"); stopBlinkActorHead("business");
            // Keep test indicators visible during approval
            
            d3.select("#card-1").transition().duration(1500).attr("x",colX(3)).attr("fill","#2196F3");
            d3.select("#card-1-text").transition().duration(1500).attr("x",colCX(3));
            d3.select("#card-3").transition().duration(1500).attr("x",colX(3)).attr("fill","#2196F3");
            d3.select("#card-3-text").transition().duration(1500).attr("x",colCX(3));
            // Approval indicator
            svg.append("line").attr("id","approval-line")
                .attr("x1",actorStrip.x+35).attr("y1",actorStrip.y+430)
                .attr("x2",gitSection.x+370).attr("y2",gitSection.y+360)
                .attr("stroke","#4CAF50").attr("stroke-width",2).attr("stroke-dasharray","4,4")
                .attr("opacity",0).transition().duration(800).attr("opacity",0.5);
            svg.append("text").attr("id","approval-text").attr("x",gitSection.x+400).attr("y",gitSection.y+410)
                .attr("class","label").attr("text-anchor","middle").attr("fill","#4CAF50").attr("font-size","14px")
                .attr("font-weight","700").text("✓ APPROVED")
                .attr("opacity",0).transition().duration(800).attr("opacity",1);
            unhighlightActor("business");
            return 2000;
        }
    },
    {
        description: "All Ready → Merge QA → PROD",
        action: () => {
            updateTimeline(0.64);
            highlightActor("dev");
            // Clear approval
            d3.select("#approval-text").transition().duration(500).attr("opacity",0).remove();
            d3.select("#approval-line").transition().duration(500).attr("opacity",0).remove();
            // Clear test indicators
            d3.select("#test-qa-group").remove(); d3.select("#test-qa-label").remove(); d3.select("#test-qa-tasks").remove();
            d3.select("#test-uat-group").remove(); d3.select("#test-uat-label").remove(); d3.select("#test-uat-tasks").remove();
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+150} ${gitSection.y+430} L ${gitSection.x+150} ${gitSection.y+560}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("x",gitSection.x+90).attr("y",gitSection.y+485).attr("width",50).attr("height",40)
                .attr("fill","#E3F2FD").attr("stroke","#2196F3").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+115).attr("y",gitSection.y+500).attr("class","label-small").attr("text-anchor","middle").text("QA");
            svg.append("text").attr("x",gitSection.x+115).attr("y",gitSection.y+513).attr("class","label-small").attr("text-anchor","middle").text("↓");
            svg.append("text").attr("x",gitSection.x+115).attr("y",gitSection.y+523).attr("class","label-small").attr("text-anchor","middle").text("PROD");
            return 1800;
        }
    },
    {
        description: "Deploy to PROD → Cards 101,103 to Done",
        action: () => {
            updateTimeline(0.67);
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+150).attr("cy",gitSection.y+560).attr("r",15);
            svg.append("text").attr("x",gitSection.x+150).attr("y",gitSection.y+590)
                .attr("class","label-small").attr("text-anchor","middle").text("101,103");
            svg.append("line").attr("class","arrow animated")
                .attr("x1",gitSection.x+165).attr("y1",gitSection.y+560).attr("x2",gitSection.x+250).attr("y2",gitSection.y+560)
                .attr("marker-end","url(#arrowhead)");
            setTimeout(() => {
                svg.append("rect").attr("class","deployment").attr("id","deploy-prod").attr("x",gitSection.x+250).attr("y",gitSection.y+540).attr("width",100).attr("height",40).attr("rx",4);
                svg.append("text").attr("id","deploy-prod-text").attr("x",gitSection.x+300).attr("y",gitSection.y+555).attr("class","deploy-text").attr("text-anchor","middle").text("EKS PROD");
                svg.append("text").attr("id","deploy-prod-tasks").attr("x",gitSection.x+300).attr("y",gitSection.y+572)
                    .attr("class","deploy-tasks").attr("text-anchor","middle").text("101,103");
            }, 1200);
            setTimeout(() => {
                [["#card-1"],["#card-3"]].forEach(([id]) => {
                    d3.select(id).transition().duration(1500).attr("x",colX(4)).attr("fill","#9E9E9E");
                    d3.select(id+"-text").transition().duration(1500).attr("x",colCX(4));
                });
            }, 1500);
            unhighlightActor("dev");
            return 3500;
        }
    },
    {
        description: "Merge DEV → QA for next cycle",
        action: () => {
            updateTimeline(0.7);
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+200} ${gitSection.y+150} L ${gitSection.x+200} ${gitSection.y+300}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("x",gitSection.x+140).attr("y",gitSection.y+205).attr("width",50).attr("height",40)
                .attr("fill","#FFE0B2").attr("stroke","#FF9800").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+165).attr("y",gitSection.y+220).attr("class","label-small").attr("text-anchor","middle").text("DEV");
            svg.append("text").attr("x",gitSection.x+165).attr("y",gitSection.y+233).attr("class","label-small").attr("text-anchor","middle").text("↓");
            svg.append("text").attr("x",gitSection.x+165).attr("y",gitSection.y+243).attr("class","label-small").attr("text-anchor","middle").text("QA");
            
            d3.select("#deploy-qa-tasks").text("101,103,201,202");
            unhighlightActor("dev");
            return 2000;
        }
    },
    // WEEK 3
    {
        description: "Week 3: Sprint 3 cards + TASK-102 fix",
        action: () => {
            updateTimeline(0.72);
            highlightActor("dev");
            [[6,460,"TASK-301","sprint3"],[7,540,"TASK-302","sprint3"]].forEach(([n,y,t,cls]) => {
                svg.append("rect").attr("class",`card ${cls}`).attr("id",`card-${n}`)
                    .attr("x",colX(0)).attr("y",jiraSection.y+y).attr("width",90).attr("height",50).attr("rx",4);
                svg.append("text").attr("id",`card-${n}-text`).attr("x",colCX(0)).attr("y",jiraSection.y+y+30)
                    .attr("class","label-small").attr("text-anchor","middle").text(t);
            });
            d3.select("#card-2").transition().duration(1500).attr("stroke","#2196F3").attr("stroke-width",2);
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+250).attr("cy",gitSection.y+80).attr("r",0).attr("stroke","#4CAF50")
                .transition().duration(800).attr("r",15);
            svg.append("text").attr("x",gitSection.x+250).attr("y",gitSection.y+110)
                .attr("class","label-small").attr("text-anchor","middle").text("102fix,301,302");
            d3.select("#deploy-dev-tasks").text("102fix,301,302");
            unhighlightActor("dev");
            return 1500;
        }
    },
    {
        description: "Analyst tests Sprint 3 + 102fix in DEV → QA column",
        action: () => {
            updateTimeline(0.76);
            highlightActor("analyst"); blinkActorHead("analyst");
            d3.select("#test-dev-tasks").text("102fix,301,302");
            d3.select("#card-2").transition().duration(1500).attr("x",colX(1)).attr("fill","#4CAF50");
            d3.select("#card-2-text").transition().duration(1500).attr("x",colCX(1));
            d3.select("#card-6").transition().duration(1500).attr("x",colX(1)).attr("fill","#4CAF50");
            d3.select("#card-6-text").transition().duration(1500).attr("x",colCX(1));
            d3.select("#card-7").transition().duration(1500).attr("x",colX(1)).attr("fill","#4CAF50");
            d3.select("#card-7-text").transition().duration(1500).attr("x",colCX(1));
            unhighlightActor("analyst");
            return 1500;
        }
    },
    {
        description: "TASK-202 moves to UAT (201 already there)",
        action: () => {
            updateTimeline(0.8);
            highlightActor("business"); blinkActorHead("business");
            // UAT indicator
            const uatTestG = svg.append("g").attr("id", "test-uat-group").attr("class", "test-indicator");
            
            uatTestG.append("rect")
                .attr("x", gitSection.x+385)
                .attr("y", gitSection.y+350)
                .attr("width", 30)
                .attr("height", 20)
                .attr("rx", 3)
                .attr("fill", "#FFF3E0")
                .attr("stroke", "#FF9800")
                .attr("stroke-width", 3)
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            uatTestG.append("rect")
                .attr("x", gitSection.x+395)
                .attr("y", gitSection.y+347)
                .attr("width", 10)
                .attr("height", 5)
                .attr("rx", 2)
                .attr("fill", "#FF9800")
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            svg.append("text").attr("id","test-uat-label").attr("x",gitSection.x+400).attr("y",gitSection.y+340)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","8px").text("👔 UAT");
            svg.append("text").attr("id","test-uat-tasks").attr("x",gitSection.x+400).attr("y",gitSection.y+385)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","9px").text("201,202");
            d3.select("#card-5").transition().duration(1500).attr("x",colX(2)).attr("y",jiraSection.y+380);
            d3.select("#card-5-text").transition().duration(1500).attr("x",colCX(2));
            unhighlightActor("business");
            return 2000;
        }
    },
    {
        description: "TASK-102 fix also moves to UAT",
        action: () => {
            updateTimeline(0.83);
            d3.select("#test-uat-tasks").text("102fix,201,202");
            d3.select("#card-2").transition().duration(1500).attr("x",colX(2)).attr("y",jiraSection.y+140);
            d3.select("#card-2-text").transition().duration(1500).attr("x",colCX(2));
            return 1500;
        }
    },
    {
        description: "All UAT cards approved → Ready for Release",
        action: () => {
            updateTimeline(0.87);
            highlightActor("business"); stopBlinkActorHead("business");
            // Keep test indicators visible during approval
            // Approval indicator
            svg.append("line").attr("id","approval-line")
                .attr("x1",actorStrip.x+35).attr("y1",actorStrip.y+430)
                .attr("x2",gitSection.x+370).attr("y2",gitSection.y+360)
                .attr("stroke","#4CAF50").attr("stroke-width",2).attr("stroke-dasharray","4,4")
                .attr("opacity",0).transition().duration(800).attr("opacity",0.5);
            svg.append("text").attr("id","approval-text").attr("x",gitSection.x+400).attr("y",gitSection.y+410)
                .attr("class","label").attr("text-anchor","middle").attr("fill","#4CAF50").attr("font-size","14px")
                .attr("font-weight","700").text("✓ APPROVED")
                .attr("opacity",0).transition().duration(800).attr("opacity",1);
            d3.select("#card-2").transition().duration(1500).attr("x",colX(3)).attr("fill","#2196F3");
            d3.select("#card-2-text").transition().duration(1500).attr("x",colCX(3));
            d3.select("#card-4").transition().duration(1500).attr("x",colX(3)).attr("fill","#FF9800");
            d3.select("#card-4-text").transition().duration(1500).attr("x",colCX(3));
            d3.select("#card-5").transition().duration(1500).attr("x",colX(3)).attr("fill","#FF9800");
            d3.select("#card-5-text").transition().duration(1500).attr("x",colCX(3));
            unhighlightActor("business");
            return 2000;
        }
    },
    {
        description: "All Ready → Merge QA → PROD (Sprint 2)",
        action: () => {
            updateTimeline(0.92);
            highlightActor("dev");
            // Clear approval
            d3.select("#approval-text").transition().duration(500).attr("opacity",0).remove();
            d3.select("#approval-line").transition().duration(500).attr("opacity",0).remove();
            // Clear test indicators
            d3.select("#test-dev-group").remove(); d3.select("#test-dev-label").remove(); d3.select("#test-dev-tasks").remove();
            d3.select("#test-uat-group").remove(); d3.select("#test-uat-label").remove(); d3.select("#test-uat-tasks").remove();
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+200} ${gitSection.y+430} L ${gitSection.x+200} ${gitSection.y+560}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("x",gitSection.x+140).attr("y",gitSection.y+485).attr("width",50).attr("height",40)
                .attr("fill","#FFE082").attr("stroke","#F57C00").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+165).attr("y",gitSection.y+500).attr("class","label-small").attr("text-anchor","middle").text("QA");
            svg.append("text").attr("x",gitSection.x+165).attr("y",gitSection.y+513).attr("class","label-small").attr("text-anchor","middle").text("↓");
            svg.append("text").attr("x",gitSection.x+165).attr("y",gitSection.y+523).attr("class","label-small").attr("text-anchor","middle").text("PROD");
            return 1800;
        }
    },
    {
        description: "Deploy → Cards 102fix,201,202 to Done",
        action: () => {
            updateTimeline(0.96);
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+200).attr("cy",gitSection.y+560).attr("r",15);
            svg.append("text").attr("x",gitSection.x+200).attr("y",gitSection.y+590)
                .attr("class","label-small").attr("text-anchor","middle").text("102fix,201,202");
            svg.append("line").attr("class","arrow animated")
                .attr("x1",gitSection.x+215).attr("y1",gitSection.y+560).attr("x2",gitSection.x+300).attr("y2",gitSection.y+560)
                .attr("marker-end","url(#arrowhead)");
            setTimeout(() => {
                svg.append("rect").attr("class","deployment").attr("x",gitSection.x+300).attr("y",gitSection.y+540).attr("width",120).attr("height",40).attr("rx",4);
                svg.append("text").attr("x",gitSection.x+360).attr("y",gitSection.y+555).attr("class","deploy-text").attr("text-anchor","middle").text("EKS PROD");
                svg.append("text").attr("x",gitSection.x+360).attr("y",gitSection.y+572)
                    .attr("class","deploy-tasks").attr("text-anchor","middle").text("102fix,201,202");
            }, 1200);
            setTimeout(() => {
                [["#card-2"],["#card-4"],["#card-5"]].forEach(([id]) => {
                    d3.select(id).transition().duration(1500).attr("x",colX(4)).attr("fill","#9E9E9E");
                    d3.select(id+"-text").transition().duration(1500).attr("x",colCX(4));
                });
            }, 1500);
            unhighlightActor("dev"); stopBlinkActorHead("analyst");
            return 3500;
        }
    },
    {
        description: "Merge DEV → QA (Sprint 3 cycle begins)",
        action: () => {
            updateTimeline(1.0);
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+250} ${gitSection.y+150} L ${gitSection.x+250} ${gitSection.y+300}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("x",gitSection.x+190).attr("y",gitSection.y+205).attr("width",50).attr("height",40)
                .attr("fill","#E8F5E9").attr("stroke","#4CAF50").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+215).attr("y",gitSection.y+220).attr("class","label-small").attr("text-anchor","middle").text("DEV");
            svg.append("text").attr("x",gitSection.x+215).attr("y",gitSection.y+233).attr("class","label-small").attr("text-anchor","middle").text("↓");
            svg.append("text").attr("x",gitSection.x+215).attr("y",gitSection.y+243).attr("class","label-small").attr("text-anchor","middle").text("QA");
            d3.select("#deploy-dev-tasks").text("—");
            return 2000;
        }
    }
];

async function runAnimation() {
    if (animationState.running) return;
    animationState.running = true;
    
    for (let i = animationState.step; i < steps.length; i++) {
        animationState.step = i;
        updateButtons();
        const delay = steps[i].action();
        await new Promise(resolve => setTimeout(resolve, delay));
    }
    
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
