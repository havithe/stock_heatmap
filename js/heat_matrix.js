// 矩阵解析
function parseStatCSV(text){
    if(!text) return;
    const lines = text.trim().split("\n");
    const head = lines[0].split(",");
    const di = head.indexOf("date");
    const ii = head.indexOf("industry");
    const hpi = head.indexOf("heat_p");
    const hmi = head.indexOf("heat_m");

    fullRows = [];
    const dateSet = new Set();
    const indSet = new Set();

    lines.slice(1).forEach(row=>{
        const arr = row.split(",");
        const d = arr[di];
        const ind = arr[ii];
        const hp = parseFloat(arr[hpi]);
        const hm = parseFloat(arr[hmi]);
        fullRows.push({date:d, industry:ind, hp:hp, hm:hm});
        dateSet.add(d);
        indSet.add(ind);
    })

    dateList = Array.from(dateSet).sort();
    indList = Array.from(indSet);
    dateIndexMap.clear();
    indIndexMap.clear();
    dateList.forEach((d,idx)=>dateIndexMap.set(d,idx));
    indList.forEach((n,idx)=>indIndexMap.set(n,idx));

    applyMode();
    render();
}

// 矩阵主渲染
function render(){
    const wCell = dateList.length * cellW + 100;
    const h = headerH + indList.length * cellH;

    drawReference(wCell);

    canvas.width = wCell;
    canvas.height = h;
    ctx.clearRect(0,0,wCell,h);

    const yearGroups = [];
    dateList.forEach((d, x)=>{
        const yr = getYearStr(d);
        const last = yearGroups[yearGroups.length - 1];
        if(last && last.year === yr){
            last.end = x;
        }else{
            yearGroups.push({ year: yr, start: x, end: x });
        }
    });

    ctx.font = "8px sans-serif";
    yearGroups.forEach(g=>{
        const x0 = g.start * cellW;
        const w = (g.end - g.start + 1) * cellW;
        ctx.fillStyle = "#f2f2f2";
        ctx.fillRect(x0, 0, w, yearRowH);
        ctx.strokeStyle = "#333";
        ctx.lineWidth = 1;
        ctx.strokeRect(x0, 0, w, yearRowH);
        ctx.fillStyle = "#222";
        ctx.textAlign = "center";
        ctx.fillText(g.year, x0 + w/2, yearRowH/2 + 3);
    });

    ctx.fillStyle="#222";
    ctx.font="7px sans-serif";
    dateList.forEach((d, x)=>{
        ctx.save();
        ctx.translate(x*cellW + cellW/2, yearRowH + dateRowH - 4);
        ctx.textAlign="center";
        ctx.fillText(getMonthDayStr(d),0,0);
        ctx.restore();
    })

    rawData.forEach(it=>{
        const x = dateIndexMap.get(it.date) * cellW;
        const y = indIndexMap.get(it.industry) * cellH + headerH;
        ctx.fillStyle = heat2rgb(it.heat);
        ctx.fillRect(x, y, cellW, cellH);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 0.618;
        ctx.strokeRect(x, y, cellW, cellH);
    })
    drawColorBar();

    const bodyH = indList.length * cellH;
    labelCanvas.width = labelW;
    labelCanvas.height = bodyH;
    labelCanvas.style.marginTop = headerH + "px";
    lctx.clearRect(0, 0, labelW, bodyH);
    lctx.fillStyle = "#fff";
    lctx.fillRect(0, 0, labelW, bodyH);
    lctx.fillStyle = "#222";
    lctx.font = "7px sans-serif";
    lctx.textAlign = "right";
    indList.forEach((name,y)=>{
        lctx.fillText(name, labelW - 6, y*cellH + cellH*0.65);
    })

    drawHighlight();
}

// 色条
function drawColorBar(){
    const barW = 220;
    const barH = 16;
    const bx = 0;
    const by = headerH + indList.length*cellH + 12;
    for(let i=0;i<barW;i++){
        let hv = (i/barW)*100;
        ctx.fillStyle = heat2rgb(hv);
        ctx.fillRect(bx+i, by,1,barH);
    }
    ctx.fillStyle="#000";
    ctx.font="12px";
    ctx.fillText("0", bx-8, by+barH+14);
    ctx.fillText("50", bx + barW/2, by+barH+14);
    ctx.fillText("100", bx + barW - 12, by+barH+14);
}

// 十字高亮
function drawHighlight(){
    if(hoverXi === null || hoverYi === null) return;
    const gridW = dateList.length * cellW;
    const gridH = indList.length * cellH;
    const rowY = headerH + hoverYi * cellH;
    const colX = hoverXi * cellW;

    ctx.fillStyle = "rgba(255, 200, 0, 0.12)";
    ctx.fillRect(0, rowY, gridW, cellH);
    ctx.fillRect(colX, headerH, cellW, gridH);

    ctx.strokeStyle = "#000";
    ctx.lineWidth = 1;
    for(let x = 0; x < dateList.length; x++){
        ctx.strokeRect(x * cellW, rowY, cellW, cellH);
    }
    for(let y = 0; y < indList.length; y++){
        ctx.strokeRect(colX, headerH + y*cellH, cellW, cellH);
    }
    ctx.lineWidth = 1.5;
    ctx.strokeRect(colX, rowY, cellW, cellH);

    ctx.fillStyle = "rgba(255, 200, 0, 0.35)";
    ctx.fillRect(colX, 0, cellW, yearRowH + dateRowH);

    lctx.fillStyle = "rgba(255, 200, 0, 0.35)";
    lctx.fillRect(0, hoverYi*cellH, labelW, cellH);
}

// 鼠标事件
canvas.onmousemove = function(e){
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    tipDom.style.display = "none";

    if(my < headerH){
        hoverXi = null;
        hoverYi = null;
        render();
        return;
    }
    const xi = Math.floor(mx / cellW);
    const yi = Math.floor((my - headerH) / cellH);
    const d = dateList[xi];
    const ind = indList[yi];
    if(!d || !ind){
        hoverXi = null;
        hoverYi = null;
        render();
        return;
    }
    const hit = rawData.find(x=>x.date===d && x.industry===ind);
    if(!hit){
        hoverXi = null;
        hoverYi = null;
        render();
        return;
    }
    hoverXi = xi;
    hoverYi = yi;
    render();
    tipDom.style.display = "block";
    tipDom.style.left = (e.pageX + 12) + "px";
    tipDom.style.top = (e.pageY + 12) + "px";
    tipDom.innerText = `行业:${hit.industry}\n日期:${hit.date}\n热度:${hit.heat.toFixed(1)}`;
}
canvas.onmouseleave = function(){
    hoverXi = null;
    hoverYi = null;
    tipDom.style.display = "none";
    render();
}
document.getElementById("canvasScroll").addEventListener("scroll", ()=>{
    render();
});
// // 方向键横向滚动：默认一屏，Shift+方向键单格滚动
// document.addEventListener('keydown', function(e) {
//     // 输入框/文本域里面打字时不拦截方向键
//     const tag = document.activeElement.tagName;
//     if (tag === 'INPUT' || tag === 'TEXTAREA') return;

//     const box = document.getElementById("canvasScroll");
//     const cellW = 30; // 和你色块宽度保持一致
//     let step;

//     if (e.shiftKey) {
//         step = cellW;        // Shift + ← → 单格步进
//     } else {
//         step = box.clientWidth; // 直接一屏滚动
//     }

//     if (e.key === 'ArrowLeft') {
//         box.scrollLeft -= step;
//         e.preventDefault();
//     } else if (e.key === 'ArrowRight') {
//         box.scrollLeft += step;
//         e.preventDefault();
//     }
// });

// 方向键：左右滚动 / 上下缩放格子宽度
document.addEventListener("keydown", (e)=>{
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if(tag === "INPUT" || tag === "TEXTAREA") return;

    const box = document.getElementById("canvasScroll");

    // ---- 左右：横向滚动，默认一屏，Shift 单格 ----
    if(e.key === "ArrowLeft" || e.key === "ArrowRight"){
        const step = e.shiftKey ? cellW : box.clientWidth;
        box.scrollLeft += (e.key === "ArrowLeft" ? -step : step);
        e.preventDefault();
        return;
    }

    // ---- 上下：缩放格子宽度，下键变窄，上键变宽 ----
    if(e.key === "ArrowUp" || e.key === "ArrowDown"){
        // const MIN_W = 8, MAX_W = 120;          // 缩放上下限，防呆
        const MIN_W = 3, MAX_W = 60;          // 缩放上下限，防呆
        const RATE  = 1.15;                     // 每次缩放比例
        const oldW  = cellW;
        let newW = (e.key === "ArrowUp") ? oldW * RATE : oldW / RATE;
        newW = Math.max(MIN_W, Math.min(MAX_W, newW));
        newW = Math.round(newW * 10) / 10;      // 保留一位小数
        if(newW === oldW){ e.preventDefault(); return; }

        // 记录缩放前，可视区中心对应的横向比例位置
        const oldFullW = dateList.length * oldW + 100;
        const centerRatio = oldFullW > 0
            ? (box.scrollLeft + box.clientWidth / 2) / oldFullW
            : 0;

        cellW = newW;
        render();                               // 重绘，wCell 随 cellW 变化

        // 缩放后把同一比例位置拉回可视中心，避免画面乱跳
        const newFullW = dateList.length * cellW + 100;
        box.scrollLeft = centerRatio * newFullW - box.clientWidth / 2;

        e.preventDefault();
        return;
    }
});

