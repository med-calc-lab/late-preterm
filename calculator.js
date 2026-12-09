
"use strict";

/*
 * Калькулятор риска поздних преждевременных родов.
 * Интерфейс и оформление создаются средствами JavaScript.
 * Расчётная модель, коэффициенты, кодирование переменных и порог
 * перенесены из исходной версии без изменения.
 */

(function () {
    const MODEL = Object.freeze({
        intercept: -0.23686,
        x1_prpo: 1.72196,
        x2_covid: 0.40773,
        x3_acuteRespiratory: -1.63527,
        x4_infection: 2.85379,
        x5_urinary: -1.08715,
        x6_threat: 0.92675,
        x7_bmi: 0.33550,
        x8_placental: -0.73888,
        x9_growth: 1.70876,
        threshold: 0.424399
    });

    function bmiCode(bmi) {
        if (bmi < 16) return 2;
        if (bmi < 18.5) return 1;
        if (bmi <= 25) return 0;
        if (bmi <= 30) return 1;
        if (bmi <= 35) return 2;
        if (bmi <= 40) return 3;
        return 4;
    }

    function fieldValue(id) {
        const element = document.getElementById(id);
        if (element.value === "") return null;
        return Number(element.value);
    }

    function calculateProbability(values) {
        const z =
            MODEL.intercept
            + MODEL.x1_prpo * values.x1
            + MODEL.x2_covid * values.x2
            + MODEL.x3_acuteRespiratory * values.x3
            + MODEL.x4_infection * values.x4
            + MODEL.x5_urinary * values.x5
            + MODEL.x6_threat * values.x6
            + MODEL.x7_bmi * values.x7
            + MODEL.x8_placental * values.x8
            + MODEL.x9_growth * values.x9;

        const probability = 1 / (1 + Math.exp(-z));
        return { z: z, probability: probability };
    }

    const css = `
:root {
    --primary: #0077b6;
    --primary-dark: #023e8a;
    --bg: #f0f4f8;
    --card: #ffffff;
    --text: #1e293b;
    --muted: #64748b;
    --border: #e2e8f0;
    --radius: 16px;
    --warning-bg: #fff7ed;
    --warning-border: #fed7aa;
    --warning-text: #9a3412;
    --success-bg: #f0fdf4;
    --success-border: #bbf7d0;
    --success-text: #166534;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: var(--text);
    margin: 0;
    padding: 20px;
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: flex-start;
}
.container {
    background: var(--card);
    max-width: 760px;
    width: 100%;
    border-radius: var(--radius);
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    overflow: hidden;
    margin: 20px auto;
}
header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 30px;
    text-align: center;
}
header h1 { margin: 0; font-size: 24px; font-weight: 700; }
header p { margin: 8px 0 0; font-size: 14px; opacity: 0.9; }
.content { padding: 30px; }
.section-title {
    font-size: 14px;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--primary);
    font-weight: 700;
    margin: 25px 0 15px;
    padding-bottom: 8px;
    border-bottom: 2px solid var(--bg);
}
.section-title:first-child { margin-top: 0; }
.form-row { margin-bottom: 18px; }
label {
    display: block;
    font-weight: 600;
    font-size: 14px;
    margin-bottom: 8px;
    line-height: 1.4;
}
input[type="number"], select {
    width: 100%;
    min-height: 46px;
    padding: 12px 15px;
    border: 1px solid var(--border);
    border-radius: 10px;
    font-size: 16px;
    background: #f8fafc;
    color: var(--text);
    outline: none;
}
input[type="number"]:focus, select:focus {
    border-color: var(--primary);
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(0, 119, 182, 0.15);
}
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
.helper-text { font-size: 12px; color: var(--muted); margin-top: 5px; line-height: 1.45; }
.btn-group { display: flex; gap: 15px; margin-top: 30px; }
button {
    flex: 1;
    min-height: 48px;
    padding: 16px;
    border: 0;
    border-radius: 12px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s, background-color 0.2s, color 0.2s, box-shadow 0.2s;
}
button:focus-visible, summary:focus-visible { outline: 3px solid rgba(0, 119, 182, 0.35); outline-offset: 3px; }
.btn-calc {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}
.btn-calc:hover { transform: translateY(-2px); }
.btn-calc:active { transform: translateY(0); }
.btn-reset { background: #f1f5f9; color: var(--muted); }
.btn-reset:hover { background: #e2e8f0; color: var(--text); }
#result {
    margin-top: 30px;
    padding: 30px;
    border-radius: var(--radius);
    display: none;
    background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    border: 2px solid #e2e8f0;
}
.result-header { text-align: center; }
.result-label { font-size: 16px; color: var(--muted); margin-bottom: 15px; font-weight: 500; }
.result-percent {
    font-size: 56px;
    font-weight: 800;
    margin: 10px 0;
    font-variant-numeric: tabular-nums;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    color: #4f46a5;
}
.threshold-status { max-width: 520px; margin: 18px auto 0; padding: 12px 14px; border-radius: 10px; font-size: 14px; font-weight: 700; line-height: 1.45; }
.threshold-status.above { background: var(--warning-bg); border: 1px solid var(--warning-border); color: var(--warning-text); }
.threshold-status.below { background: var(--success-bg); border: 1px solid var(--success-border); color: var(--success-text); }
.progress-container {
    width: 100%; height: 16px; background: rgba(255, 255, 255, 0.6);
    border-radius: 8px; overflow: hidden; margin: 25px 0;
    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
}
.progress-bar {
    height: 100%; border-radius: 8px; transition: width 1s ease-out;
    background: linear-gradient(90deg, #10b981 0%, #3b82f6 50%, #ef4444 100%);
}
.methodology-note { font-size: 12px; color: var(--muted); text-align: left; margin-top: 20px; padding-top: 15px; border-top: 1px solid #e2e8f0; line-height: 1.6; }
.warning { background: var(--warning-bg); border: 1px solid var(--warning-border); color: var(--warning-text); border-radius: 10px; padding: 12px 14px; font-size: 12px; line-height: 1.5; margin-bottom: 20px; }
.coding-reference { margin-top: 30px; padding: 25px; background: #f8fafc; border-radius: var(--radius); border: 1px solid var(--border); }
.coding-reference summary { cursor: pointer; font-weight: 700; color: var(--primary-dark); font-size: 15px; list-style: none; display: flex; align-items: center; gap: 8px; min-height: 44px; }
.coding-reference summary::-webkit-details-marker { display: none; }
.coding-reference summary::before { content: "📋"; font-size: 18px; }
.coding-reference[open] summary::before { content: "📖"; }
.table-wrap { overflow-x: auto; margin-top: 15px; }
.coding-table { width: 100%; border-collapse: collapse; font-size: 13px; table-layout: fixed; }
.coding-table th { background: var(--primary); color: #ffffff; padding: 10px 12px; text-align: left; font-weight: 600; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
.coding-table th:first-child { border-radius: 8px 0 0 0; width: 35%; }
.coding-table th:nth-child(2) { width: 15%; }
.coding-table th:last-child { border-radius: 0 8px 0 0; width: 50%; }
.coding-table td { padding: 10px 12px; border-bottom: 1px solid var(--border); vertical-align: top; word-wrap: break-word; overflow-wrap: break-word; }
.coding-table tr:last-child td { border-bottom: 0; }
.coding-table .var-name { font-weight: 600; color: var(--primary-dark); line-height: 1.4; }
.coding-table .code-badge { display: inline-block; background: #e0e7ff; color: var(--primary-dark); padding: 2px 8px; border-radius: 4px; font-weight: 600; font-size: 12px; margin-right: 6px; min-width: 20px; text-align: center; }
.coding-table .code-desc { color: var(--text); line-height: 1.5; }
.coding-note { margin-top: 15px; padding: 12px; background: #ffffff; border: 1px solid var(--border); border-radius: 6px; font-size: 12px; color: var(--muted); line-height: 1.5; }
@media (max-width: 600px) {
    .grid-2 { grid-template-columns: 1fr; }
    body { padding: 10px; }
    .container { margin: 10px auto; }
    .content { padding: 20px; }
    header { padding: 24px 18px; }
    header h1 { font-size: 21px; }
    .btn-group { flex-direction: column-reverse; }
    .result-percent { font-size: 46px; }
    #result { padding: 22px; }
    .coding-reference { padding: 18px; }
    .coding-table { min-width: 620px; }
}
@media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    * { transition-duration: 0.01ms !important; }
}`;

    const styleElement = document.createElement("style");
    styleElement.textContent = css;
    document.head.appendChild(styleElement);

    function create(tag, className, text, parent) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        if (parent) parent.appendChild(node);
        return node;
    }

    function addOption(select, value, text, disabled, selected) {
        const option = create("option", "", text, select);
        option.value = value;
        option.disabled = Boolean(disabled);
        option.selected = Boolean(selected);
    }

    function addField(parent, id, labelText, options) {
        const row = create("div", "form-row", null, parent);
        const label = create("label", "", labelText, row);
        label.htmlFor = id;
        let control;

        if (options.type === "number") {
            control = create("input", "", null, row);
            control.type = "number";
            control.min = "0.1";
            control.max = "100";
            control.step = "0.1";
            control.inputMode = "decimal";
            control.placeholder = "Например: 27.5";
            control.required = true;
        } else {
            control = create("select", "", null, row);
            control.required = true;
            addOption(control, "", "Выберите вариант", true, true);
            options.values.forEach(function (item) {
                addOption(control, String(item[0]), item[1], false, false);
            });
        }
        control.id = id;

        if (options.help) create("div", "helper-text", options.help, row);
        return control;
    }

    function addSection(parent, text) {
        return create("div", "section-title", text, parent);
    }

    function addTableCell(row, tag, className, text) {
        return create(tag, className || "", text, row);
    }

    const existing = document.getElementById("risk-calculator-root");
    if (existing) existing.remove();

    document.body.replaceChildren();
    document.body.className = "";

    const main = create("main", "container", null, document.body);
    main.id = "risk-calculator-root";

    const header = create("header", "", null, main);
    create("h1", "", "Калькулятор риска поздних преждевременных родов", header);
    create("p", "", "Логистическая регрессия (метод GLS)", header);

    const content = create("div", "content", null, main);
    const warning = create("div", "warning", null, content);
    create("strong", "", "Важно. ", warning);
    warning.appendChild(document.createTextNode(
        "Калькулятор воспроизводит математическую модель логистической регрессии. " +
        "Результат — расчётная вероятность поздних преждевременных родов (y = 1). " +
        "Не заменяет клиническое решение врача."
    ));

    const form = create("form", "", null, content);
    form.id = "risk-form";
    form.noValidate = true;

    addSection(form, "Осложнения и факторы риска");
    const grid1 = create("div", "grid-2", null, form);
    const yesNo = [[0, "Нет (0)"], [1, "Да (1)"]];

    addField(grid1, "x1", "1. Преждевременный разрыв плодных оболочек — x₁", { values: yesNo });
    addField(grid1, "x2", "2. Новая коронавирусная инфекция (COVID-19) — x₂", {
        values: [
            [0, "Не болела (0)"],
            [4, "0–6 недель беременности (4)"],
            [2, "7–12 недель беременности (2)"],
            [3, "13–27 недель беременности (3)"],
            [4, "28–40 недель беременности (4)"]
        ]
    });
    addField(grid1, "x3", "3. Острая респираторная инфекция — x₃", { values: yesNo });
    addField(grid1, "x4", "4. Инфекция, вызванная Ureoplasma, Mycoplasma, Toxoplasma или Chlamidia — x₄", { values: yesNo });
    addField(grid1, "x5", "5. Инфекция мочевыводящих путей, МКБ — x₅", { values: yesNo });
    addField(grid1, "x6", "6. Угроза прерывания беременности — x₆", { values: yesNo });

    addSection(form, "Антропометрия");
    addField(form, "x7", "7. Индекс массы тела (ИМТ), кг/м² — x₇", {
        type: "number",
        help: "Система автоматически переведёт значение в код от 0 до 4."
    });

    addSection(form, "Плацентарные нарушения и развитие плода");
    const grid2 = create("div", "grid-2", null, form);
    addField(grid2, "x8", "8. Другие плацентарные нарушения — x₈", { values: yesNo });
    addField(grid2, "x9", "9. Недостаточный рост плода, требующий предоставления медицинской помощи матери — x₉", { values: yesNo });

    const buttonGroup = create("div", "btn-group", null, form);
    const resetButton = create("button", "btn-reset", "Сбросить", buttonGroup);
    resetButton.type = "button";
    resetButton.id = "reset-button";
    const calculateButton = create("button", "btn-calc", "Рассчитать вероятность", buttonGroup);
    calculateButton.type = "submit";

    const result = create("div", "", null, content);
    result.id = "result";
    result.setAttribute("role", "status");
    result.setAttribute("aria-live", "polite");

    const details = create("details", "coding-reference", null, content);
    create("summary", "", "Справочник кодировки переменных модели", details);
    const tableWrap = create("div", "table-wrap", null, details);
    const table = create("table", "coding-table", null, tableWrap);
    const thead = create("thead", "", null, table);
    const headingRow = create("tr", "", null, thead);
    ["Переменная", "Код", "Значение"].forEach(function (heading) {
        addTableCell(headingRow, "th", "", heading);
    });
    const tbody = create("tbody", "", null, table);

    function addReferenceRow(name, code, description, options) {
        const row = create("tr", "", null, tbody);
        if (name !== null) {
            const nameCell = addTableCell(row, "td", "var-name", name);
            if (options && options.rowSpan) nameCell.rowSpan = options.rowSpan;
        }
        const codeCell = create("td", "", null, row);
        if (code !== null) {
            String(code).split("/").forEach(function (part, index) {
                if (index > 0) codeCell.appendChild(document.createTextNode(" / "));
                create("span", "code-badge", part.trim(), codeCell);
            });
        }
        const descriptionCell = addTableCell(row, "td", "code-desc", description || "");
        if (options && options.descriptionColSpan) descriptionCell.colSpan = options.descriptionColSpan;
        return row;
    }

    addReferenceRow("x₁ — Преждевременный разрыв плодных оболочек", "0 / 1", "0 — нет, 1 — да");

    addReferenceRow("x₂ — Новая коронавирусная инфекция (COVID-19)", "0", "Не болела", { rowSpan: 5 });
    addReferenceRow(null, "2", "7–12 недель беременности");
    addReferenceRow(null, "3", "13–27 недель беременности");
    addReferenceRow(null, "4", "0–6 недель или 28–40 недель беременности");
    {
        const row = create("tr", "", null, tbody);
        const cell = create("td", "code-desc", null, row);
        cell.colSpan = 2;
        create("em", "", "Код 4 присваивается критическим периодам.", cell);
    }

    addReferenceRow("x₃ — Острая респираторная инфекция", "0 / 1", "0 — нет, 1 — да");
    addReferenceRow("x₄ — Инфекция, вызванная Ureoplasma, Mycoplasma, Toxoplasma или Chlamidia", "0 / 1", "0 — нет, 1 — да");
    addReferenceRow("x₅ — Инфекция мочевыводящих путей, МКБ", "0 / 1", "0 — нет, 1 — да");
    addReferenceRow("x₆ — Угроза прерывания беременности", "0 / 1", "0 — нет, 1 — да");

    addReferenceRow("x₇ — Код ИМТ (индекс массы тела)", "0", "18,5 ≤ ИМТ ≤ 25 кг/м²", { rowSpan: 6 });
    addReferenceRow(null, "1", "16 ≤ ИМТ < 18,5 кг/м² или 25 < ИМТ ≤ 30 кг/м²");
    addReferenceRow(null, "2", "ИМТ < 16 кг/м² или 30 < ИМТ ≤ 35 кг/м²");
    addReferenceRow(null, "3", "35 < ИМТ ≤ 40 кг/м²");
    addReferenceRow(null, "4", "ИМТ > 40 кг/м²");
    {
        const row = create("tr", "", null, tbody);
        const cell = create("td", "code-desc", null, row);
        cell.colSpan = 2;
        create("em", "", "Границы соответствуют кодированию, использованному при расчёте модели.", cell);
    }

    addReferenceRow("x₈ — Другие плацентарные нарушения", "0 / 1", "0 — нет, 1 — да");
    addReferenceRow("x₉ — Недостаточный рост плода, требующий предоставления медицинской помощи матери", "0 / 1", "0 — нет, 1 — да");

    const codingNote = create("div", "coding-note", null, details);

    function noteLine(parent, text, strong) {
        if (strong) create("strong", "", text, parent);
        else parent.appendChild(document.createTextNode(text));
        parent.appendChild(document.createElement("br"));
    }

    noteLine(codingNote, "Последовательность факторов:", true);
    noteLine(codingNote, "x₁ — преждевременный разрыв плодных оболочек;", false);
    noteLine(codingNote, "x₂ — новая коронавирусная инфекция;", false);
    noteLine(codingNote, "x₃ — острая респираторная инфекция;", false);
    noteLine(codingNote, "x₄ — инфекция, вызванная Ureoplasma, Mycoplasma, Toxoplasma или Chlamidia;", false);
    noteLine(codingNote, "x₅ — инфекция мочевыводящих путей, МКБ;", false);
    noteLine(codingNote, "x₆ — угроза прерывания беременности;", false);
    noteLine(codingNote, "x₇ — код ИМТ;", false);
    noteLine(codingNote, "x₈ — другие плацентарные нарушения;", false);
    noteLine(codingNote, "x₉ — недостаточный рост плода.", false);
    codingNote.appendChild(document.createElement("br"));
    noteLine(codingNote, "Целевая переменная:", true);
    noteLine(codingNote, "y = 1 — поздние преждевременные роды, y = 0 — доношенные роды.", false);
    noteLine(codingNote, "Метод построения модели:", true);
    noteLine(codingNote, "пошаговая логистическая регрессия GLS, пакет Statistica.", false);
    noteLine(codingNote, "Качество модели:", true);
    codingNote.appendChild(document.createTextNode("AUC = 0,8244. Порог по индексу Юдена: 0,424399."));

    function calculate(event) {
        event.preventDefault();

        const bmiElement = document.getElementById("x7");
        const bmi = Number(bmiElement.value);

        if (
            bmiElement.value === ""
            || !Number.isFinite(bmi)
            || bmi <= 0
            || bmi > 100
        ) {
            alert("Введите корректное значение ИМТ от 0,1 до 100 кг/м².");
            bmiElement.focus();
            return;
        }

        const values = {
            x1: fieldValue("x1"),
            x2: fieldValue("x2"),
            x3: fieldValue("x3"),
            x4: fieldValue("x4"),
            x5: fieldValue("x5"),
            x6: fieldValue("x6"),
            x7: bmiCode(bmi),
            x8: fieldValue("x8"),
            x9: fieldValue("x9")
        };

        const requiredSelects = ["x1", "x2", "x3", "x4", "x5", "x6", "x8", "x9"];
        const missingId = requiredSelects.find(function (id) {
            return fieldValue(id) === null;
        });

        if (missingId) {
            alert("Пожалуйста, заполните все поля.");
            document.getElementById(missingId).focus();
            return;
        }

        const calculation = calculateProbability(values);
        const z = calculation.z;
        const probability = calculation.probability;
        const percent = probability * 100;
        const aboveThreshold = probability >= MODEL.threshold;
        const thresholdMessage = aboveThreshold
            ? "Расчётная вероятность равна или выше порога модели 42,4399%."
            : "Расчётная вероятность ниже порога модели 42,4399%.";
        const thresholdClass = aboveThreshold ? "above" : "below";

        result.replaceChildren();
        result.style.display = "block";
        const resultHeader = create("div", "result-header", null, result);
        create("div", "result-label", "Вероятность поздних преждевременных родов (y = 1)", resultHeader);
        create("div", "result-percent", percent.toFixed(2) + "%", resultHeader);
        create("div", "threshold-status " + thresholdClass, thresholdMessage, resultHeader);

        const progressContainer = create("div", "progress-container", null, resultHeader);
        const progressBar = create("div", "progress-bar", null, progressContainer);
        progressBar.style.width = Math.min(Math.max(percent, 0), 100) + "%";
        progressContainer.setAttribute("aria-hidden", "true");

        const note = create("div", "methodology-note", null, resultHeader);
        create("strong", "", "Входные данные модели в порядке таблицы Parameter estimates:", note);
        note.appendChild(document.createElement("br"));

        const inputLines = [
            "x₁ (преждевременный разрыв плодных оболочек) = " + values.x1,
            "x₂ (новая коронавирусная инфекция) = " + values.x2,
            "x₃ (острая респираторная инфекция) = " + values.x3,
            "x₄ (инфекция, вызванная Ureoplasma, Mycoplasma, Toxoplasma или Chlamidia) = " + values.x4,
            "x₅ (инфекция мочевыводящих путей, МКБ) = " + values.x5,
            "x₆ (угроза прерывания беременности) = " + values.x6,
            "x₇ (код ИМТ) = " + values.x7 + " при ИМТ " + bmi.toFixed(1) + " кг/м²",
            "x₈ (другие плацентарные нарушения) = " + values.x8,
            "x₉ (недостаточный рост плода) = " + values.x9
        ];

        inputLines.forEach(function (line) {
            note.appendChild(document.createTextNode(line));
            note.appendChild(document.createElement("br"));
        });

        note.appendChild(document.createElement("br"));
        create("strong", "", "Линейный предиктор:", note);
        note.appendChild(document.createTextNode(" z = " + z.toFixed(5)));
        note.appendChild(document.createElement("br"));
        create("strong", "", "Формула:", note);
        note.appendChild(document.createTextNode(" p = 1 / (1 + e⁻ᶻ) = " + percent.toFixed(4) + "%"));
        note.appendChild(document.createElement("br"));
        note.appendChild(document.createElement("br"));
        note.appendChild(document.createTextNode(
            "Порог относится к математической классификации модели и не является самостоятельным клиническим диагнозом."
        ));

        result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function resetForm() {
    form.reset();

    form.querySelectorAll("select").forEach(function (select) {
        select.value = "";
    });

    result.style.display = "none";
    result.replaceChildren();

    document.getElementById("x1").focus();
}
    form.addEventListener("submit", calculate);
    resetButton.addEventListener("click", resetForm);
})();
