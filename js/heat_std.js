function parseStatStdCSV(text){
    statMap = {};
    if(!text) return;
    const lines = text.trim().split("\n");
    const head = lines[0].split(",");
    const idx = name => head.indexOf(name);

    lines.slice(1).forEach(row=>{
        const a = row.split(",");
        const d = a[idx("date")];
        statMap[d] = {
            mean:   parseFloat(a[idx("mean_heat")]),
            median: parseFloat(a[idx("median_heat")]),
            std:    parseFloat(a[idx("std_heat")]),
            width:  parseFloat(a[idx("width_ratio")])
        };
    });
    render();
}

function drawReference(wCell){
    const n = dateList.length;
    refCanvas.width = wCell;
    refCanvas.height = refH;
    rctx.clearRect(0, 0, wCell, refH);
    if(n === 0) return;

    const padT = 18, padB = 14;
    const plotH = refH - padT - padB;
    const yHeat = v => padT + (100 - Math.max(0, Math.min(100, v))) / 100 * plotH;
    const yWidth = v => padT + (1 - Math.max(0, Math.min(1, v))) * plotH;
    const yStd = v => padT + (1 - Math.max(0, Math.min(40, v)) / 40) * plotH;
    const xOf = i => i * cellW + cellW / 2;

    if(hoverXi !== null){
        // rctx.fillStyle = "rgba(255, 200, 0, 0.15)";
        rctx.fillStyle = "rgba(0,220,255,0.8)";
        rctx.fillRect(hoverXi * cellW, 0, cellW, refH);
    } 

    rctx.strokeStyle = "#ddd";
    rctx.lineWidth = 1;
    rctx.setLineDash([3,3]);
    [0,50,100].forEach(v=>{
        rctx.beginPath();
        rctx.moveTo(0, yHeat(v));
        rctx.lineTo(wCell, yHeat(v));
        rctx.stroke();
    });
    rctx.setLineDash([]);

    rctx.fillStyle = "#666";
    rctx.font = "8px system-ui";
    rctx.textAlign = "left";
    [0,50,100].forEach(v=>{
        rctx.fillText(String(v), 2, yHeat(v) - 2);
    });

    let mean=[], median=[], std=[], width=[];
    dateList.forEach(d=>{
        const s = statMap[d];
        if(!s){
            mean.push(null); median.push(null); std.push(null); width.push(null);
        }else{
            mean.push(s.mean); median.push(s.median); std.push(s.std); width.push(s.width);
        }
    });

    function series(values, yMap, color, lw, dash){
        rctx.strokeStyle = color;
        rctx.lineWidth = lw;
        rctx.lineJoin = "round";
        rctx.lineCap = "round";
        if(dash) rctx.setLineDash(dash);
        rctx.beginPath();
        let started = false;
        values.forEach((v,i)=>{
            if(v === null || isNaN(v)){ started = false; return; }
            const x = xOf(i);
            const y = yMap(v);
            if(!started){ rctx.moveTo(x,y); started=true; }
            else rctx.lineTo(x,y);
        })
        rctx.stroke();
        rctx.setLineDash([]);
    }
    series(median, yHeat, "#1f6feb", 2.6);
    series(mean, yHeat, "#ff8a1f", 2.2);
    series(std, yStd, "#22c55e", 1.8, [4,3]);
    series(width, yWidth, "#ef3333", 2.0);

    const scrollBox = document.getElementById("canvasScroll");
    const viewLeft = scrollBox.scrollLeft;
    const legendX = viewLeft + 30;
    rctx.font = "12px system-ui";
    rctx.textAlign = "left";
    rctx.fillStyle = "#1f6feb"; rctx.fillText("中位数", legendX, 10);
    rctx.fillStyle = "#ff8a1f"; rctx.fillText("平均值", legendX + 58, 10);
    rctx.fillStyle = "#22c55e"; rctx.fillText("标准差", legendX + 116, 10);
    rctx.fillStyle = "#ef3333"; rctx.fillText("宽度占比", legendX + 174, 10);
}