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
    { name: "DEV", y: 0, h: 130, color: "#FFF9C4", env: "DEV" },
    { name: "feature/big", y: 145, h: 130, color: "#E1BEE7", env: "STAGE" },
    { name: "QA", y: 290, h: 130, color: "#B3E5FC", env: "QA" },
    { name: "PROD", y: 435, h: 130, color: "#C8E6C9", env: "PROD" }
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
            .attr("y", gitSection.y + branch.y + 25)
            .attr("class", "label")
            .attr("font-size", "16px")
            .text(branch.name);
        
        svg.append("text")
            .attr("x", gitSection.x + 20)
            .attr("y", gitSection.y + branch.y + 45)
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
        description: "Sprint 1: Create feature branch for long-running feature",
        action: () => {
            updateTimeline(0.05);
            highlightActor("dev");
            
            svg.append("rect").attr("class","card").attr("id","card-big")
                .attr("x",colX(0)).attr("y",jiraSection.y+60).attr("width",90).attr("height",50).attr("rx",4)
                .attr("stroke","#9C27B0").attr("stroke-width",3);
            svg.append("text").attr("id","card-big-text").attr("x",colCX(0)).attr("y",jiraSection.y+85)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG-FEATURE");
            
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+150).attr("cy",gitSection.y+210).attr("r",0)
                .attr("stroke","#9C27B0").transition().duration(800).attr("r",15);
            svg.append("text").attr("x",gitSection.x+150).attr("y",gitSection.y+240)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG (1/3)");
            unhighlightActor("dev");
            return 2000;
        }
    },
    {
        description: "Deploy to STAGE environment",
        action: () => {
            updateTimeline(0.1);
            svg.append("line").attr("class","arrow animated")
                .attr("x1",gitSection.x+165).attr("y1",gitSection.y+210)
                .attr("x2",gitSection.x+280).attr("y2",gitSection.y+210).attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("class","deployment").attr("x",gitSection.x+280).attr("y",gitSection.y+190)
                .attr("width",100).attr("height",40).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+330).attr("y",gitSection.y+205)
                .attr("class","deploy-text").attr("text-anchor","middle").text("EKS STAGE");
            svg.append("text").attr("x",gitSection.x+330).attr("y",gitSection.y+222)
                .attr("class","deploy-tasks").attr("text-anchor","middle").text("BIG (1/3)");
            return 1500;
        }
    },
    {
        description: "Regular work continues in DEV (small features)",
        action: () => {
            updateTimeline(0.15);
            highlightActor("dev");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+150).attr("cy",gitSection.y+65).attr("r",0)
                .attr("stroke","#2196F3").transition().duration(800).attr("r",15);
            svg.append("text").attr("x",gitSection.x+150).attr("y",gitSection.y+95)
                .attr("class","label-small").attr("text-anchor","middle").text("TASK-101");
            svg.append("rect").attr("class","deployment").attr("id","deploy-dev-1").attr("x",gitSection.x+280).attr("y",gitSection.y+45)
                .attr("width",100).attr("height",40).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+330).attr("y",gitSection.y+60)
                .attr("class","deploy-text").attr("text-anchor","middle").text("EKS DEV");
            svg.append("text").attr("id","deploy-dev-tasks-1").attr("x",gitSection.x+330).attr("y",gitSection.y+77)
                .attr("class","deploy-tasks").attr("text-anchor","middle").text("TASK-101");
            unhighlightActor("dev");
            return 1500;
        }
    },
    {
        description: "End Sprint 1: Merge DEV → feature branch (keep in sync)",
        action: () => {
            updateTimeline(0.2);
            highlightActor("dev");
            
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+150} ${gitSection.y+130} L ${gitSection.x+165} ${gitSection.y+180}`)
                .attr("marker-end","url(#arrowhead)");
            // Note
            svg.append("rect").attr("id","sync-note").attr("x",jiraSection.x).attr("y",jiraSection.y-30)
                .attr("width",460).attr("height",26).attr("fill","#E1F5FE").attr("stroke","#0277BD").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("id","sync-text").attr("x",jiraSection.x+230).attr("y",jiraSection.y-12)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#0277BD")
                .text("🔄 Weekly sync: DEV → feature/big (keep updated)");
            unhighlightActor("dev");
            return 2000;
        }
    },
    {
        description: "Sprint 2: Continue BIG-FEATURE development",
        action: () => {
            updateTimeline(0.35);
            d3.select("#sync-note").remove(); d3.select("#sync-text").remove();
            highlightActor("dev");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+200).attr("cy",gitSection.y+210).attr("r",0)
                .attr("stroke","#9C27B0").transition().duration(800).attr("r",15);
            svg.append("text").attr("x",gitSection.x+200).attr("y",gitSection.y+180)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG (2/3)");
            unhighlightActor("dev");
            return 1500;
        }
    },
    {
        description: "More regular work in DEV (TASK-102, 103)",
        action: () => {
            updateTimeline(0.38);
            highlightActor("dev");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+200).attr("cy",gitSection.y+65).attr("r",0)
                .attr("stroke","#2196F3").transition().duration(800).attr("r",15);
            svg.append("text").attr("x",gitSection.x+200).attr("y",gitSection.y+35)
                .attr("class","label-small").attr("text-anchor","middle").text("102,103");
            d3.select("#deploy-dev-tasks-1").text("101,102,103");
            unhighlightActor("dev");
            return 1500;
        }
    },
    {
        description: "Merge DEV → feature branch (resolve conflicts!)",
        action: () => {
            updateTimeline(0.42);
            highlightActor("dev");
            
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+200} ${gitSection.y+130} L ${gitSection.x+215} ${gitSection.y+180}`)
                .attr("marker-end","url(#arrowhead)");
            // Conflict indicator
            svg.append("rect").attr("id","conflict-bg").attr("x",jiraSection.x).attr("y",jiraSection.y-30)
                .attr("width",460).attr("height",26).attr("fill","#FFCDD2").attr("stroke","#D32F2F").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("id","conflict-text").attr("x",jiraSection.x+230).attr("y",jiraSection.y-12)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#D32F2F")
                .text("⚠️ Merge conflicts! Developer resolves manually");
            unhighlightActor("dev");
            return 2000;
        }
    },
    {
        description: "Sprint 3: Complete BIG-FEATURE",
        action: () => {
            updateTimeline(0.6);
            d3.select("#conflict-bg").remove(); d3.select("#conflict-text").remove();
            highlightActor("dev");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+250).attr("cy",gitSection.y+210).attr("r",0)
                .attr("stroke","#9C27B0").transition().duration(800).attr("r",15);
            svg.append("text").attr("x",gitSection.x+250).attr("y",gitSection.y+180)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG (3/3)");
            unhighlightActor("dev");
            return 1500;
        }
    },
    {
        description: "Analyst tests in STAGE → Move to QA column",
        action: () => {
            updateTimeline(0.65);
            highlightActor("analyst");
            
            // STAGE test indicator
            const stageTestG = svg.append("g").attr("id", "test-stage-group").attr("class", "test-indicator");
            
            stageTestG.append("circle")
                .attr("cx", gitSection.x+450)
                .attr("cy", gitSection.y+210)
                .attr("r", 18)
                .attr("fill", "#E3F2FD")
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            
            stageTestG.append("circle")
                .attr("cx", gitSection.x+450)
                .attr("cy", gitSection.y+210)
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
            
            
            stageTestG.append("line")
                .attr("x1", gitSection.x+462)
                .attr("y1", gitSection.y+222)
                .attr("x2", gitSection.x+470)
                .attr("y2", gitSection.y+230)
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("stroke-linecap", "round")
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            svg.append("text").attr("id","test-stage-label").attr("x",gitSection.x+450).attr("y",gitSection.y+188)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","8px").text("🔍 Testing");
            svg.append("text").attr("id","test-stage-tasks").attr("x",gitSection.x+450).attr("y",gitSection.y+245)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","9px").text("BIG-FEATURE");
            
            d3.select("#card-big").transition().duration(1500).attr("x",colX(1)).attr("fill","#4CAF50");
            d3.select("#card-big-text").transition().duration(1500).attr("x",colCX(1));
            unhighlightActor("analyst");
            return 2000;
        }
    },
    {
        description: "Business UAT in STAGE → Move to UAT column",
        action: () => {
            updateTimeline(0.7);
            highlightActor("business");
            
            // UAT indicator
            const uatTestG = svg.append("g").attr("id", "test-uat-group").attr("class", "test-indicator");
            
            uatTestG.append("rect")
                .attr("x", gitSection.x+535)
                .attr("y", gitSection.y+200)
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
                .attr("x", gitSection.x+545)
                .attr("y", gitSection.y+197)
                .attr("width", 10)
                .attr("height", 5)
                .attr("rx", 2)
                .attr("fill", "#FF9800")
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            svg.append("text").attr("id","test-uat-label").attr("x",gitSection.x+550).attr("y",gitSection.y+190)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","8px").text("👔 UAT");
            svg.append("text").attr("id","test-uat-tasks").attr("x",gitSection.x+550).attr("y",gitSection.y+235)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","9px").text("BIG-FEATURE");
            
            d3.select("#card-big").transition().duration(1500).attr("x",colX(2));
            d3.select("#card-big-text").transition().duration(1500).attr("x",colCX(2));
            unhighlightActor("business");
            return 2000;
        }
    },
    {
        description: "Business approves → Ready for Release",
        action: () => {
            updateTimeline(0.75);
            highlightActor("business");
            
            // Approval indicator
            svg.append("line").attr("id","approval-line")
                .attr("x1",actorStrip.x+35).attr("y1",actorStrip.y+430)
                .attr("x2",gitSection.x+520).attr("y2",gitSection.y+210)
                .attr("stroke","#4CAF50").attr("stroke-width",2).attr("stroke-dasharray","4,4")
                .attr("opacity",0).transition().duration(800).attr("opacity",0.5);
            svg.append("text").attr("id","approval-text").attr("x",gitSection.x+550).attr("y",gitSection.y+260)
                .attr("class","label").attr("text-anchor","middle").attr("fill","#4CAF50").attr("font-size","14px")
                .attr("font-weight","700").text("✓ APPROVED")
                .attr("opacity",0).transition().duration(800).attr("opacity",1);
            
            d3.select("#card-big").transition().duration(1500).attr("x",colX(3)).attr("fill","#2196F3");
            d3.select("#card-big-text").transition().duration(1500).attr("x",colCX(3));
            unhighlightActor("business");
            return 2000;
        }
    },
    {
        description: "Merge feature branch → DEV (after approval)",
        action: () => {
            updateTimeline(0.8);
            // Clear indicators
            d3.select("#approval-text").transition().duration(500).attr("opacity",0).remove();
            d3.select("#approval-line").transition().duration(500).attr("opacity",0).remove();
            d3.select("#test-stage-group").remove();
            d3.select("#test-stage-label").remove();
            d3.select("#test-stage-tasks").remove();
            d3.select("#test-uat-group").remove();
            d3.select("#test-uat-label").remove();
            d3.select("#test-uat-tasks").remove();
            
            highlightActor("dev");
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+250} ${gitSection.y+145} L ${gitSection.x+280} ${gitSection.y+100}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+300).attr("cy",gitSection.y+65).attr("r",15)
                .attr("stroke","#9C27B0");
            svg.append("text").attr("x",gitSection.x+300).attr("y",gitSection.y+95)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG-FEATURE");
            // Note
            svg.append("rect").attr("id","note-bg").attr("x",jiraSection.x).attr("y",jiraSection.y-30)
                .attr("width",460).attr("height",26).attr("fill","#E1F5FE").attr("stroke","#0277BD").attr("stroke-width",2).attr("rx",4);
            svg.append("text").attr("id","note-text").attr("x",jiraSection.x+230).attr("y",jiraSection.y-12)
                .attr("class","label-small").attr("text-anchor","middle").attr("fill","#0277BD")
                .text("✓ Approved feature merged to DEV - needs integration test");
            unhighlightActor("dev");
            return 2000;
        }
    },
    {
        description: "Analyst integration test in DEV",
        action: () => {
            updateTimeline(0.83);
            d3.select("#note-bg").remove(); d3.select("#note-text").remove();
            highlightActor("analyst");
            
            // Integration test indicator
            const devTestG = svg.append("g").attr("id", "test-dev-group").attr("class", "test-indicator");
            
            devTestG.append("circle")
                .attr("cx", gitSection.x+450)
                .attr("cy", gitSection.y+65)
                .attr("r", 18)
                .attr("fill", "#E3F2FD")
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            devTestG.append("circle")
                .attr("cx", gitSection.x+450)
                .attr("cy", gitSection.y+65)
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
                .attr("y1", gitSection.y+77)
                .attr("x2", gitSection.x+470)
                .attr("y2", gitSection.y+85)
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("stroke-linecap", "round")
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            svg.append("text").attr("id","test-dev-label").attr("x",gitSection.x+450).attr("y",gitSection.y+43)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","8px").text("🔍 Integration");
            svg.append("text").attr("id","test-dev-tasks").attr("x",gitSection.x+450).attr("y",gitSection.y+100)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","9px").text("BIG+DEV");
            
            unhighlightActor("analyst");
            return 2000;
        }
    },
    {
        description: "Merge DEV → QA",
        action: () => {
            updateTimeline(0.86);
            d3.select("#test-dev-group").remove();
            d3.select("#test-dev-label").remove();
            d3.select("#test-dev-tasks").remove();
            
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+300} ${gitSection.y+130} L ${gitSection.x+300} ${gitSection.y+355}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+300).attr("cy",gitSection.y+355).attr("r",15);
            svg.append("text").attr("x",gitSection.x+300).attr("y",gitSection.y+325)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG-FEATURE");
            return 1500;
        }
    },
    {
        description: "Deploy to QA → Final verification",
        action: () => {
            updateTimeline(0.89);
            svg.append("line").attr("class","arrow animated")
                .attr("x1",gitSection.x+315).attr("y1",gitSection.y+355)
                .attr("x2",gitSection.x+430).attr("y2",gitSection.y+355).attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("class","deployment").attr("x",gitSection.x+430).attr("y",gitSection.y+335)
                .attr("width",100).attr("height",40).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+480).attr("y",gitSection.y+350)
                .attr("class","deploy-text").attr("text-anchor","middle").text("EKS QA");
            svg.append("text").attr("x",gitSection.x+480).attr("y",gitSection.y+367)
                .attr("class","deploy-tasks").attr("text-anchor","middle").text("BIG-FEATURE");
            
            // Final QA verification
            highlightActor("analyst");
            const qaTestG = svg.append("g").attr("id", "test-qa-group").attr("class", "test-indicator");
            
            qaTestG.append("circle")
                .attr("cx", gitSection.x+580)
                .attr("cy", gitSection.y+355)
                .attr("r", 18)
                .attr("fill", "#E3F2FD")
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            qaTestG.append("line")
                .attr("x1", gitSection.x+592)
                .attr("y1", gitSection.y+367)
                .attr("x2", gitSection.x+600)
                .attr("y2", gitSection.y+375)
                .attr("stroke", "#2196F3")
                .attr("stroke-width", 3)
                .attr("stroke-linecap", "round")
                .attr("opacity", 0)
                .transition().duration(800)
                .attr("opacity", 1);
            
            svg.append("text").attr("id","test-qa-label").attr("x",gitSection.x+580).attr("y",gitSection.y+333)
                .attr("class","label-small").attr("text-anchor","middle").attr("font-size","8px").text("🔍 Final check");
            
            unhighlightActor("analyst");
            return 2000;
        }
    },
    {
        description: "Merge QA → PROD",
        action: () => {
            updateTimeline(0.93);
            d3.select("#test-qa-group").remove();
            d3.select("#test-qa-label").remove();
            
            svg.append("path").attr("class","arrow animated")
                .attr("d",`M ${gitSection.x+300} ${gitSection.y+420} L ${gitSection.x+300} ${gitSection.y+500}`)
                .attr("marker-end","url(#arrowhead)");
            svg.append("circle").attr("class","commit").attr("cx",gitSection.x+300).attr("cy",gitSection.y+500).attr("r",15);
            svg.append("text").attr("x",gitSection.x+300).attr("y",gitSection.y+470)
                .attr("class","label-small").attr("text-anchor","middle").text("BIG-FEATURE");
            return 1500;
        }
    },
    {
        description: "Deploy to PROD → Done!",
        action: () => {
            updateTimeline(1.0);
            svg.append("line").attr("class","arrow animated")
                .attr("x1",gitSection.x+315).attr("y1",gitSection.y+500)
                .attr("x2",gitSection.x+430).attr("y2",gitSection.y+500).attr("marker-end","url(#arrowhead)");
            svg.append("rect").attr("class","deployment").attr("x",gitSection.x+430).attr("y",gitSection.y+480)
                .attr("width",100).attr("height",40).attr("rx",4);
            svg.append("text").attr("x",gitSection.x+480).attr("y",gitSection.y+495)
                .attr("class","deploy-text").attr("text-anchor","middle").text("EKS PROD");
            svg.append("text").attr("x",gitSection.x+480).attr("y",gitSection.y+512)
                .attr("class","deploy-tasks").attr("text-anchor","middle").text("BIG-FEATURE");
            setTimeout(() => {
                d3.select("#card-big").transition().duration(1500).attr("x",colX(4)).attr("fill","#9E9E9E");
                d3.select("#card-big-text").transition().duration(1500).attr("x",colCX(4));
            }, 500);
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
