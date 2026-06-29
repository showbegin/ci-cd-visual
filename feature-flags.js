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
    { name: "QA", y: 220, h: 230, color: "#B3E5FC", env: "QA" },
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
            .text(`Sprint ${week}`);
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
        description: "Sprint 1: Start long feature (BIG-FEATURE) with flag ON in DEV",
        action: () => {
            updateTimeline(0.05);
            highlightActor("dev");
            // Feature card
            svg.append("rect").attr("class","card").attr("id","card-big")
                .attr("x",colX(0)).attr("y",jiraSection.y+60).attr("width",90).attr("height",50).attr("rx",4)
                .attr("stroke","#9C27B0").attr("stroke-width",3);
            svg.append("text").attr("id","card-big-text").attr("x",colCX(0)).attr("y",jiraSection.y+85)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG-FEATURE");
            
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+150).attr("cy",gitSection.y+80).attr("r",0)
                .attr("stroke","#9C27B0").transition().duration(800).attr("r",15);
            svg.append("text").attr("x",gitSection.x+150).attr("y",gitSection.y+110)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG (1/3)");
            // Flag indicator
            svg.append("rect").attr("id","flag-dev").attr("x",gitSection.x+500).attr("y",gitSection.y+65)
                .attr("width",60).attr("height",30).attr("rx",4).attr("fill","#C8E6C9").attr("stroke","#4CAF50").attr("stroke-width",2);
            svg.append("text").attr("x",gitSection.x+530).attr("y",gitSection.y+85)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#4CAF50").text("🚩 ON");
            unhighlightActor("dev");
            return 2000;
        }
    },
    {
        description: "Deploy to DEV (feature visible for testing)",
        action: () => {
            updateTimeline(0.1);
            svg.append("line").attr("class","arrow animated")
                .attr("x1",gitSection.x+165).attr("y1",gitSection.y+80)
                .attr("x2",gitSection.x+300).attr("y2",gitSection.y+80).attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("class","deployment").attr("x",gitSection.x+300).attr("y",gitSection.y+60)
                .attr("width",100).attr("height",40).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+350).attr("y",gitSection.y+75)
                .attr("class","deploy-text").attr("text-anchor","middle").text("EKS DEV");
            svg.append("text").attr("x",gitSection.x+350).attr("y",gitSection.y+92)
                .attr("class","deploy-tasks").attr("text-anchor","middle").text("BIG (visible)");
            return 1500;
        }
    },
    {
        description: "Analyst tests in DEV",
        action: () => {
            updateTimeline(0.13);
            highlightActor("analyst");
            
            // DEV test indicator
            const devTestG = svg.append("g").attr("id", "test-dev-group").attr("class", "test-indicator");
            
            devTestG.append("circle")
                .attr("cx", gitSection.x+450)
                .attr("cy", gitSection.y+80)
                .attr("r", 18)
                .attr("fill", "#E3F2FD")
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            
            devTestG.append("circle")
                .attr("cx", gitSection.x+450)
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
                .attr("x1", gitSection.x+462)
                .attr("y1", gitSection.y+92)
                .attr("x2", gitSection.x+470)
                .attr("y2", gitSection.y+100)
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("stroke-linecap", "round")
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            svg.append("text").attr("id","test-dev-label").attr("x",gitSection.x+450).attr("y",gitSection.y+58)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","8px").text("🔍 Testing");
            svg.append("text").attr("id","test-dev-tasks").attr("x",gitSection.x+450).attr("y",gitSection.y+115)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","9px").text("BIG (1/3)");
            
            // Note
            svg.append("rect").attr("id","note-bg").attr("x",jiraSection.x).attr("y",jiraSection.y-30)
                .attr("width",420).attr("height",26).attr("fill","#E1F5FE").attr("stroke","#0277BD").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("id","note-text").attr("x",jiraSection.x+210).attr("y",jiraSection.y-12)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#0277BD")
                .text("🔍 Analyst tests BIG (1/3) in DEV");
            
            setTimeout(() => {
                d3.select("#card-big").transition().duration(1500).attr("x",colX(1)).attr("fill","#4CAF50");
                d3.select("#card-big-text").transition().duration(1500).attr("x",colCX(1));
            }, 1000);
            unhighlightActor("analyst");
            return 2500;
        }
    },
    {
        description: "End Sprint 1: Merge DEV → QA (flag OFF in QA)",
        action: () => {
            updateTimeline(0.18);
            d3.select("#note-bg").remove(); d3.select("#note-text").remove();
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+150} ${gitSection.y+150} L ${gitSection.x+150} ${gitSection.y+300}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+150).attr("cy",gitSection.y+300).attr("r",15);
            svg.append("text").attr("x",gitSection.x+150).attr("y",gitSection.y+330)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG (1/3)");
            // Flag OFF in QA
            svg.append("rect").attr("id","flag-qa").attr("x",gitSection.x+500).attr("y",gitSection.y+285)
                .attr("width",60).attr("height",30).attr("rx",4).attr("fill","#FFCDD2").attr("stroke","#D32F2F").attr("stroke-width",2);
            svg.append("text").attr("id","flag-qa-text").attr("x",gitSection.x+530).attr("y",gitSection.y+305)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#D32F2F").text("🚩 OFF");
            return 1500;
        }
    },
    {
        description: "Deploy to QA (feature hidden from business)",
        action: () => {
            updateTimeline(0.22);
            svg.append("line").attr("class","arrow animated")
                .attr("x1",gitSection.x+165).attr("y1",gitSection.y+300)
                .attr("x2",gitSection.x+300).attr("y2",gitSection.y+300).attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("class","deployment").attr("x",gitSection.x+300).attr("y",gitSection.y+280)
                .attr("width",100).attr("height",40).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+350).attr("y",gitSection.y+295)
                .attr("class","deploy-text").attr("text-anchor","middle").text("EKS QA");
            svg.append("text").attr("x",gitSection.x+350).attr("y",gitSection.y+312)
                .attr("class","deploy-tasks").attr("text-anchor","middle").text("BIG (hidden)");
            return 1500;
        }
    },
    {
        description: "Merge QA → PROD (flag OFF in PROD)",
        action: () => {
            updateTimeline(0.27);
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+150} ${gitSection.y+430} L ${gitSection.x+150} ${gitSection.y+560}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+150).attr("cy",gitSection.y+560).attr("r",15);
            svg.append("text").attr("x",gitSection.x+150).attr("y",gitSection.y+590)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG (1/3)");
            // Flag OFF in PROD
            svg.append("rect").attr("id","flag-prod").attr("x",gitSection.x+500).attr("y",gitSection.y+545)
                .attr("width",60).attr("height",30).attr("rx",4).attr("fill","#FFCDD2").attr("stroke","#D32F2F").attr("stroke-width",2);
            svg.append("text").attr("id","flag-prod-text").attr("x",gitSection.x+530).attr("y",gitSection.y+565)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#D32F2F").text("🚩 OFF");
            return 1500;
        }
    },
    {
        description: "Deploy to PROD (feature hidden in production)",
        action: () => {
            updateTimeline(0.32);
            svg.append("line").attr("class","arrow animated")
                .attr("x1",gitSection.x+165).attr("y1",gitSection.y+560)
                .attr("x2",gitSection.x+300).attr("y2",gitSection.y+560).attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("class","deployment").attr("x",gitSection.x+300).attr("y",gitSection.y+540)
                .attr("width",100).attr("height",40).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+350).attr("y",gitSection.y+555)
                .attr("class","deploy-text").attr("text-anchor","middle").text("EKS PROD");
            svg.append("text").attr("x",gitSection.x+350).attr("y",gitSection.y+572)
                .attr("class","deploy-tasks").attr("text-anchor","middle").text("BIG (hidden)");
            // Note
            svg.append("rect").attr("id","note-bg").attr("x",jiraSection.x).attr("y",jiraSection.y-30)
                .attr("width",420).attr("height",26).attr("fill","#E1F5FE").attr("stroke","#0277BD").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("id","note-text").attr("x",jiraSection.x+210).attr("y",jiraSection.y-12)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#0277BD")
                .text("✓ Code in PROD, but feature hidden behind flag");
            return 2000;
        }
    },
    {
        description: "Sprint 2: Continue development (part 2/3)",
        action: () => {
            updateTimeline(0.35);
            d3.select("#note-bg").remove(); d3.select("#note-text").remove();
            highlightActor("dev");
            
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+200).attr("cy",gitSection.y+80).attr("r",0)
                .attr("stroke","#9C27B0").transition().duration(800).attr("r",15);
            svg.append("text").attr("x",gitSection.x+200).attr("y",gitSection.y+50)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG (2/3)");
            unhighlightActor("dev");
            return 1500;
        }
    },
    {
        description: "Analyst tests BIG (2/3) in DEV",
        action: () => {
            updateTimeline(0.38);
            highlightActor("analyst");
            
            
            d3.select("#test-dev-tasks").text("BIG (2/3)");
            
            svg.append("rect").attr("id","note-bg").attr("x",jiraSection.x).attr("y",jiraSection.y-30)
                .attr("width",420).attr("height",26).attr("fill","#E1F5FE").attr("stroke","#0277BD").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("id","note-text").attr("x",jiraSection.x+210).attr("y",jiraSection.y-12)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#0277BD")
                .text("🔍 Analyst tests BIG (2/3) in DEV");
            unhighlightActor("analyst");
            return 2000;
        }
    },
    {
        description: "Merge DEV → QA → PROD (continuous flow)",
        action: () => {
            updateTimeline(0.42);
            d3.select("#note-bg").remove(); d3.select("#note-text").remove();
            // QA
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+200} ${gitSection.y+150} L ${gitSection.x+200} ${gitSection.y+300}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+200).attr("cy",gitSection.y+300).attr("r",15);
            svg.append("text").attr("x",gitSection.x+200).attr("y",gitSection.y+270)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG (2/3)");
            setTimeout(() => {
                // PROD
                svg.append("path").attr("class","arrow animated")
                    .attr("d",`M ${gitSection.x+200} ${gitSection.y+430} L ${gitSection.x+200} ${gitSection.y+560}`)
                    .attr("marker-end","url(#arrowhead)");
                svg.append("circle").attr("class","commit").attr("cx",gitSection.x+200).attr("cy",gitSection.y+560).attr("r",15);
                svg.append("text").attr("x",gitSection.x+200).attr("y",gitSection.y+530)
                    .attr("class","label-small").attr("text-anchor","middle").text("BIG (2/3)");
            }, 1000);
            return 2500;
        }
    },
    {
        description: "Sprint 3: Complete feature (part 3/3)",
        action: () => {
            updateTimeline(0.5);
            highlightActor("dev");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+250).attr("cy",gitSection.y+80).attr("r",0)
                .attr("stroke","#9C27B0").transition().duration(800).attr("r",15);
            svg.append("text").attr("x",gitSection.x+250).attr("y",gitSection.y+50)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG (3/3)");
            unhighlightActor("dev");
            return 1500;
        }
    },
    {
        description: "Analyst tests BIG (3/3) in DEV - all parts complete",
        action: () => {
            updateTimeline(0.53);
            highlightActor("analyst");
            
            
            d3.select("#test-dev-tasks").text("BIG (3/3)");
            
            svg.append("rect").attr("id","note-bg").attr("x",jiraSection.x).attr("y",jiraSection.y-30)
                .attr("width",460).attr("height",26).attr("fill","#E1F5FE").attr("stroke","#0277BD").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("id","note-text").attr("x",jiraSection.x+230).attr("y",jiraSection.y-12)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#0277BD")
                .text("🔍 Analyst tests BIG (3/3) - All parts complete!");
            
            setTimeout(() => {
                d3.select("#card-big").transition().duration(1500).attr("x",colX(2));
                d3.select("#card-big-text").transition().duration(1500).attr("x",colCX(2));
                
                d3.select("#test-dev-group").remove();
                d3.select("#test-dev-label").remove();
                d3.select("#test-dev-tasks").remove();
            }, 1000);
            unhighlightActor("analyst");
            return 2500;
        }
    },
    {
        description: "Merge to QA → PROD (still hidden)",
        action: () => {
            updateTimeline(0.6);
            d3.select("#note-bg").remove(); d3.select("#note-text").remove();
            // QA
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+250} ${gitSection.y+150} L ${gitSection.x+250} ${gitSection.y+300}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+250).attr("cy",gitSection.y+300).attr("r",15);
            svg.append("text").attr("x",gitSection.x+250).attr("y",gitSection.y+270)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG (3/3)");
            setTimeout(() => {
                // PROD
                svg.append("path").attr("class","arrow animated")
                    .attr("d",`M ${gitSection.x+250} ${gitSection.y+430} L ${gitSection.x+250} ${gitSection.y+560}`)
                    .attr("marker-end","url(#arrowhead)");
                svg.append("circle").attr("class","commit").attr("cx",gitSection.x+250).attr("cy",gitSection.y+560).attr("r",15);
                svg.append("text").attr("x",gitSection.x+250).attr("y",gitSection.y+530)
                    .attr("class","label-small").attr("text-anchor","middle").text("BIG (3/3)");
            }, 1000);
            return 2500;
        }
    },
    {
        description: "Enable flag in QA for UAT",
        action: () => {
            updateTimeline(0.7);
            d3.select("#flag-qa").transition().duration(800).attr("fill","#C8E6C9").attr("stroke","#4CAF50");
            d3.select("#flag-qa-text").remove();
            svg.append("text").attr("x",gitSection.x+530).attr("y",gitSection.y+305)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#4CAF50").text("🚩 ON");
            
            // UAT indicator
            const uatTestG = svg.append("g").attr("id", "test-uat-group").attr("class", "test-indicator");
            
            uatTestG.append("rect")
                .attr("x", gitSection.x+435)
                .attr("y", gitSection.y+290)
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
                .attr("x", gitSection.x+445)
                .attr("y", gitSection.y+287)
                .attr("width", 10)
                .attr("height", 5)
                .attr("rx", 2)
                .attr("fill", "#FF9800")
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            svg.append("text").attr("id","test-uat-label").attr("x",gitSection.x+450).attr("y",gitSection.y+280)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","8px").text("👔 UAT");
            svg.append("text").attr("id","test-uat-tasks").attr("x",gitSection.x+450).attr("y",gitSection.y+325)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","9px").text("BIG-FEATURE");
            
            // Note
            svg.append("rect").attr("id","note-bg3").attr("x",jiraSection.x).attr("y",jiraSection.y-30)
                .attr("width",460).attr("height",26).attr("fill","#FFF3E0").attr("stroke","#F57F17").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("id","note-text3").attr("x",jiraSection.x+230).attr("y",jiraSection.y-12)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#F57F17")
                .text("🚩 Developer enables flag in QA → Business can test");
            return 2000;
        }
    },
    {
        description: "Business UAT → Approve",
        action: () => {
            updateTimeline(0.8);
            d3.select("#note-bg3").remove(); d3.select("#note-text3").remove();
            highlightActor("business");
            
            // Approval indicator
            svg.append("line").attr("id","approval-line")
                .attr("x1",actorStrip.x+35).attr("y1",actorStrip.y+430)
                .attr("x2",gitSection.x+420).attr("y2",gitSection.y+300)
                .attr("stroke","#4CAF50").attr("stroke-width",2).attr("stroke-dasharray","4,4")
                .attr("opacity",0).transition().duration(800).attr("opacity",0.5);
            svg.append("text").attr("id","approval-text").attr("x",gitSection.x+450).attr("y",gitSection.y+350)
                .attr("class","label").attr("text-anchor","middle").attr("fill","#4CAF50").attr("font-size","14px")
                .attr("font-weight","700").text("✓ APPROVED")
                .attr("opacity",0).transition().duration(800).attr("opacity",1);
            
            
            setTimeout(() => {
                d3.select("#card-big").transition().duration(1500).attr("x",colX(3)).attr("fill","#2196F3");
                d3.select("#card-big-text").transition().duration(1500).attr("x",colCX(3));
            }, 1000);
            unhighlightActor("business");
            return 2500;
        }
    },
    {
        description: "Enable flag in PROD → Feature goes live!",
        action: () => {
            updateTimeline(0.9);
            
            // Clear indicators
            d3.select("#approval-text").transition().duration(500).attr("opacity",0).remove();
            d3.select("#approval-line").transition().duration(500).attr("opacity",0).remove();
            d3.select("#test-uat-group").remove();
            d3.select("#test-uat-label").remove();
            d3.select("#test-uat-tasks").remove();
            
            d3.select("#flag-prod").transition().duration(800).attr("fill","#C8E6C9").attr("stroke","#4CAF50");
            d3.select("#flag-prod-text").remove();
            svg.append("text").attr("x",gitSection.x+530).attr("y",gitSection.y+565)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#4CAF50").text("🚩 ON");
            
            svg.append("rect").attr("x",jiraSection.x).attr("y",jiraSection.y-30)
                .attr("width",420).attr("height",26).attr("fill","#C8E6C9").attr("stroke","#4CAF50").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("x",jiraSection.x+210).attr("y",jiraSection.y-12)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#2E7D32")
                .text("✓ Feature enabled in PROD! No code deployment needed");
            return 2000;
        }
    },
    {
        description: "Move to Done",
        action: () => {
            updateTimeline(1.0);
            d3.select("#card-big").transition().duration(1500).attr("x",colX(4)).attr("fill","#9E9E9E");
            d3.select("#card-big-text").transition().duration(1500).attr("x",colCX(4));
            return 1500;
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
