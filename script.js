let pdfChart;
let histogramChart;
let uploadedData = [];

document.addEventListener("DOMContentLoaded", () => {
    createParameterPanel();

    document.getElementById("distribution").addEventListener("change", createParameterPanel);
    document.getElementById("boundA").addEventListener("input", updateDistribution);
    document.getElementById("boundB").addEventListener("input", updateDistribution);
    document.getElementById("probType").addEventListener("change", updateDistribution);
});

function createParameterPanel() {
    const dist = document.getElementById("distribution").value;
    const panel = document.getElementById("parameterPanel");

    if (dist === "uniform") {
        panel.innerHTML = `
        <label>Lower bound (a)</label>
        <input id="a" type="number" value="0" placeholder="Lower bound">
        <label>Upper bound (b)</label>
        <input id="b" type="number" value="10" placeholder="Upper bound">
        `;
    }
    else if (dist === "triangular") {
        panel.innerHTML = `
        <label>Lower bound (a)</label>
        <input id="a" type="number" value="0">
        <label>Upper bound (b)</label>
        <input id="b" type="number" value="10">
        <label>Mode (c)</label>
        <input id="c" type="number" value="5" placeholder="Mode">
        `;
    }
    else if (dist === "linear") {
        panel.innerHTML = `
        <label>Lower bound (a)</label>
        <input id="a" type="number" value="0">
        <label>Upper bound (b)</label>
        <input id="b" type="number" value="10">
        <label>Direction</label>
        <select id="direction">
            <option value="inc">Increasing</option>
            <option value="dec">Decreasing</option>
        </select>
        `;
    }
    else if (dist === "piecewise") {
        panel.innerHTML = `
        <label>Start (a)</label>
        <input id="a" type="number" value="0">
        <label>Split Point (b)</label>
        <input id="b" type="number" value="5">
        <label>End (c)</label>
        <input id="c" type="number" value="10">
        <label>Height of 1st Interval (h1)</label>
        <input id="h1" type="number" value="0.05" step="0.01">
        `;
    }
    else {
        panel.innerHTML = `
        <label>Mean (μ)</label>
        <input id="mu" type="number" value="0">
        <label>Std Dev (σ)</label>
        <input id="sigma" type="number" value="1">
        `;
    }

    const inputs = panel.querySelectorAll("input, select");
    inputs.forEach(input => input.addEventListener("input", updateDistribution));

    updateDistribution();
}

// --- FUNCIONES MATEMÁTICAS PDF ---
function uniformPDF(x, a, b) {
    if (x < a || x > b) return 0;
    return 1 / (b - a);
}

function triangularPDF(x, a, b, c) {
    if (x < a || x > b) return 0;
    if (x <= c) {
        return (c - a) === 0 ? 0 : (2 * (x - a)) / ((b - a) * (c - a));
    }
    return (b - c) === 0 ? 0 : (2 * (b - x)) / ((b - a) * (b - c));
}

function linearPDF(x, a, b, direction) {
    if (x < a || x > b) return 0;
    if ((b - a) === 0) return 0;
    if (direction === "inc")
        return (2 * (x - a)) / ((b - a) ** 2);
    return (2 * (b - x)) / ((b - a) ** 2);
}

function piecewisePDF(x, a, b, c, h1) {
    if (x < a || x > c) return 0;
    const leftWidth = b - a;
    const rightWidth = c - b;
    if (leftWidth <= 0 || rightWidth <= 0) return 0;

    const h2 = (1 - h1 * leftWidth) / rightWidth;
    if (x <= b) return h1;
    return h2;
}

function normalPDF(x, mu, sigma) {
    if (sigma <= 0) return 0;
    return (
        (1 / (sigma * Math.sqrt(2 * Math.PI))) *
        Math.exp(-0.5 * ((x - mu) / sigma) ** 2)
    );
}

function probability(pdf, min, max) {
    const dx = 0.01;
    let area = 0;
    for (let x = min; x < max; x += dx) {
        area += pdf(x) * dx;
    }
    return area;
}

function updateDistribution() {
    const dist = document.getElementById("distribution").value;
    let xValues = [];
    let yValues = [];
    let pdf;
    let start;
    let end;

    if (dist === "uniform") {
        const a = Number(document.getElementById("a").value);
        const b = Number(document.getElementById("b").value);
        pdf = x => uniformPDF(x, a, b);
        start = a - 2; end = b + 2;
    }
    else if (dist === "triangular") {
        const a = Number(document.getElementById("a").value);
        const b = Number(document.getElementById("b").value);
        const c = Number(document.getElementById("c").value);
        pdf = x => triangularPDF(x, a, b, c);
        start = a - 2; end = b + 2;
    }
    else if (dist === "linear") {
        const a = Number(document.getElementById("a").value);
        const b = Number(document.getElementById("b").value);
        const dir = document.getElementById("direction").value;
        pdf = x => linearPDF(x, a, b, dir);
        start = a - 2; end = b + 2;
    }
    else if (dist === "piecewise") {
        const a = Number(document.getElementById("a").value);
        const b = Number(document.getElementById("b").value);
        const c = Number(document.getElementById("c").value);
        const h1 = Number(document.getElementById("h1").value);
        pdf = x => piecewisePDF(x, a, b, c, h1);
        start = a - 2; end = c + 2;
    }
    else {
        const mu = Number(document.getElementById("mu").value);
        const sigma = Number(document.getElementById("sigma").value);
        pdf = x => normalPDF(x, mu, sigma);
        start = mu - 4 * sigma; end = mu + 4 * sigma;
    }

    for (let x = start; x <= end; x += 0.05) {
        xValues.push(Number(x.toFixed(2)));
        yValues.push(pdf(x));
    }

    drawPDF(xValues, yValues);
    calculateProbability(pdf);
}

function calculateProbability(pdf) {
    const type = document.getElementById("probType").value;
    const a = Number(document.getElementById("boundA").value);
    const b = Number(document.getElementById("boundB").value);
    let result = 0;

    if (type === "below") result = probability(pdf, -100, a);
    else if (type === "above") result = probability(pdf, a, 100);
    else result = probability(pdf, a, b);

    if (result < 0) result = 0;
    if (result > 1) result = 1;

    document.getElementById("probabilityOutput").innerText = "Probability = " + result.toFixed(4);
}

function drawPDF(xValues, yValues) {
    const type = document.getElementById("probType").value;
    const a = Number(document.getElementById("boundA").value);
    const b = Number(document.getElementById("boundB").value);
    const shadedData = [];

    for (let i = 0; i < xValues.length; i++) {
        const x = xValues[i];
        let shade = false;
        if (type === "below") shade = x <= a;
        else if (type === "above") shade = x >= a;
        else shade = x >= a && x <= b;
        shadedData.push(shade ? yValues[i] : null);
    }

    const ctx = document.getElementById("pdfChart");
    if (pdfChart) pdfChart.destroy();

    pdfChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: xValues,
            datasets: [
                {
                    label: "PDF Teórica",
                    data: yValues,
                    borderColor: "#2563eb",
                    borderWidth: 3,
                    fill: false,
                    pointRadius: 0
                },
                {
                    label: "Región de Probabilidad",
                    data: shadedData,
                    borderColor: "rgba(16,185,129,1)",
                    backgroundColor: "rgba(16,185,129,0.4)",
                    borderWidth: 2,
                    fill: true,
                    pointRadius: 0
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                x: { title: { display: true, text: "X" } },
                y: { beginAtZero: true, title: { display: true, text: "PDF" } }
            }
        }
    });
}

// --- HISTOGRAMA INICIAL (FRECUENCIA ABSOLUTA) ---
function drawHistogram() {
    if (uploadedData.length === 0) return;

    const bins = 10;
    const min = Math.min(...uploadedData);
    const max = Math.max(...uploadedData);
    const width = (max - min) / bins;

    let freq = new Array(bins).fill(0);

    uploadedData.forEach(value => {
        let index = Math.floor((value - min) / width);
        if (index >= bins) index = bins - 1;
        if (index < 0) index = 0;
        freq[index]++;
    });

    const labels = [];
    for (let i = 0; i < bins; i++) {
        labels.push((min + i * width).toFixed(1));
    }

    const ctx = document.getElementById("histogramChart");
    if (histogramChart) histogramChart.destroy();

    histogramChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Dataset Histogram",
                data: freq,
                backgroundColor: "rgba(139, 92, 246, 0.6)",
                borderColor: "rgba(139, 92, 246, 1)",
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                x: { title: { display: true, text: "Valores Observados" } },
                y: { beginAtZero: true, title: { display: true, text: "Frecuencia Absoluta" } }
            }
        }
    });
}

function loadData() {
    const text = document.getElementById("dataInput").value;
    uploadedData = text.split(",").map(Number).filter(x => !isNaN(x));
    alert(uploadedData.length + " values loaded.");
    drawHistogram();
}

// --- AJUSTE, SUPERPOSICIÓN E INDICADOR DE EXACTITUD ---
function fitDistribution() {
    if (uploadedData.length === 0) return;

    const fit = document.getElementById("fitDistribution").value;
    const min = Math.min(...uploadedData);
    const max = Math.max(...uploadedData);
    const mean = uploadedData.reduce((a, b) => a + b, 0) / uploadedData.length;
    const variance = uploadedData.reduce((s, x) => s + (x - mean) ** 2, 0) / uploadedData.length;
    const sd = Math.sqrt(variance);

    let result = "";
    let fittedPDF;

    if (fit === "uniform") {
        result = `a=${min.toFixed(2)}, b=${max.toFixed(2)}`;
        fittedPDF = x => uniformPDF(x, min, max);
    }
    else if (fit === "triangular") {
        result = `a=${min.toFixed(2)}, b=${max.toFixed(2)}, mode≈${mean.toFixed(2)}`;
        fittedPDF = x => triangularPDF(x, min, max, mean);
    }
    else if (fit === "linear") {
        result = `a=${min.toFixed(2)}, b=${max.toFixed(2)} (Creciente)`;
        fittedPDF = x => linearPDF(x, min, max, "inc");
    }
    else if (fit === "piecewise") {
        const mid = (min + max) / 2;
        const h1 = 1 / (max - min); 
        result = `Piecewise Uniform<br>Interval 1: ${min.toFixed(2)} to ${mid.toFixed(2)}<br>Interval 2: ${mid.toFixed(2)} to ${max.toFixed(2)}`;
        fittedPDF = x => piecewisePDF(x, min, mid, max, h1);
    }
    else {
        result = `μ=${mean.toFixed(2)}, σ=${sd.toFixed(2)}`;
        fittedPDF = x => normalPDF(x, mean, sd);
    }

    // Calcular el nivel de adaptabilidad (Exactitud)
    const exactnessLabel = evaluateFitExactness(fittedPDF, min, max);

    // Inyectar los resultados y el letrero visual en la sección correspondiente
    document.getElementById("fitResults").innerHTML = `
        <div>${result}</div>
        <div style="margin-top: 10px; padding: 6px 12px; border-radius: 6px; display: inline-block; font-weight: bold; font-size: 0.9rem; ${exactnessLabel.style}">
            ${exactnessLabel.text}
        </div>
    `;

    drawHistogramAndCurve(fittedPDF, min, max);
}

// Función matemática auxiliar para evaluar la precisión del modelo continuo
function evaluateFitExactness(fittedPDF, min, max) {
    const bins = 10;
    const width = (max - min) / bins;
    let counts = new Array(bins).fill(0);

    uploadedData.forEach(value => {
        let index = Math.floor((value - min) / width);
        if (index >= bins) index = bins - 1;
        if (index < 0) index = 0;
        counts[index]++;
    });

    const totalPoints = uploadedData.length;
    let totalSquaredError = 0;

    // Medimos la distancia vertical promedio entre cada barra y el punto de la curva teórica
    for (let i = 0; i < bins; i++) {
        const binCenter = min + i * width + (width / 2);
        const empiricalDensity = counts[i] / (totalPoints * width);
        const theoreticalDensity = fittedPDF(binCenter);
        
        totalSquaredError += (empiricalDensity - theoreticalDensity) ** 2;
    }

    const mse = totalSquaredError / bins;

    // Umbral estadístico empírico para definir la calidad de la adaptación
    if (mse < 0.015) {
        return {
            text: "🟢 The model has a good fit",
            style: "background-color: #d1fae5; color: #065f46; border: 1px solid #34d399;"
        };
    } else {
        return {
            text: "⚠️ The model has a low fit",
            style: "background-color: #ffedd5; color: #9a3412; border: 1px solid #fb923c;"
        };
    }
}

function drawHistogramAndCurve(fittedPDF, min, max) {
    const bins = 10;
    const width = (max - min) / bins;
    let counts = new Array(bins).fill(0);

    uploadedData.forEach(value => {
        let index = Math.floor((value - min) / width);
        if (index >= bins) index = bins - 1;
        if (index < 0) index = 0;
        counts[index]++;
    });

    const totalPoints = uploadedData.length;
    let densityData = counts.map(count => count / (totalPoints * width));

    const labels = [];
    for (let i = 0; i < bins; i++) {
        labels.push((min + i * width).toFixed(1));
    }

    let curveXValues = [];
    let curveYValues = [];
    const curveStart = min - width;
    const curveEnd = max + width;

    for (let x = curveStart; x <= curveEnd; x += (curveEnd - curveStart) / 100) {
        curveXValues.push(Number(x.toFixed(2)));
        curveYValues.push(fittedPDF(x));
    }

    const ctx = document.getElementById("histogramChart");
    if (histogramChart) histogramChart.destroy();

    histogramChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [
                {
                    type: "bar",
                    label: "Densidad de Datos (Histograma)",
                    data: densityData,
                    backgroundColor: "rgba(139, 92, 246, 0.4)",
                    borderColor: "rgba(139, 92, 246, 1)",
                    borderWidth: 1,
                    order: 2
                },
                {
                    type: "line",
                    label: "Modelo Ajustado (PDF)",
                    data: curveYValues,
                    borderColor: "#ef4444", 
                    borderWidth: 3,
                    fill: false,
                    pointRadius: 0,
                    order: 1,
                    parsing: false,
                    data: curveXValues.map((x, idx) => ({ x: x, y: curveYValues[idx] }))
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                x: {
                    type: 'linear',
                    position: 'bottom',
                    title: { display: true, text: "Valores Observados (X)" },
                    min: Number(curveStart.toFixed(1)),
                    max: Number(curveEnd.toFixed(1))
                },
                y: {
                    beginAtZero: true,
                    title: { display: true, text: "Densidad de Probabilidad" }
                }
            }
        }
    });
}

async function loadFile(){
    const file = document.getElementById("fileInput").files[0];
    if(!file){
        alert("Please select a file.");
        return;
    }

    const extension = file.name.split(".").pop().toLowerCase();
    uploadedData = [];

    if(extension === "csv"){
        const text = await file.text();
        uploadedData = text.split(/[\n,;]/).map(Number).filter(x => !isNaN(x));
    }
    else {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        rows.forEach(row => {
            row.forEach(value => {
                const num = Number(value);
                if(!isNaN(num) && value !== ""){
                    uploadedData.push(num);
                }
            });
        });
    }

    document.getElementById("fileStatus").innerHTML = uploadedData.length + " values loaded.";
    drawHistogram();
}