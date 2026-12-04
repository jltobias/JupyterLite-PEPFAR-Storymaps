/* Selected-country PEPFAR TX_CURR results from amfAR MER CSV exports. */
(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const panel = $("statistics-view");
  const palette = {
    BWA: "#bb764c", LSO: "#c45b6d", ZAF: "#16747a",
    UGA: "#5b83a0", ZMB: "#8b6fa8", KEN: "#95a04f"
  };
  const svgNS = "http://www.w3.org/2000/svg";
  const fmt = new Intl.NumberFormat("en-US");
  const svgNode = (tag, attributes = {}, text) => {
    const node = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  };
  let data;
  let selectedYear = 2025;
  let loading = false;

  const valueAt = (country, year) => country.values[String(year)];
  const indexAt = (country, year) => valueAt(country, year) / valueAt(country, 2021) * 100;
  const changeAt = (country, year) => (indexAt(country, year) - 100).toFixed(1);

  function drawTrend() {
    const width = 760, height = 310;
    const plot = {left: 52, right: 20, top: 20, bottom: 42};
    const indices = data.countries.flatMap(country => data.years.map(year => indexAt(country, year)));
    const yMin = Math.floor(Math.min(100, ...indices) / 10) * 10 - 10;
    const yMax = Math.ceil(Math.max(100, ...indices) / 10) * 10 + 10;
    const x = year => plot.left + (year - 2021) / 4 * (width - plot.left - plot.right);
    const y = value => height - plot.bottom - (value - yMin) / (yMax - yMin) * (height - plot.top - plot.bottom);
    const chart = svgNode("svg", {viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": "Indexed PEPFAR-supported treatment results for six countries, FY2021 to FY2025 fourth quarters"});
    chart.appendChild(svgNode("desc", {}, "Each country starts at 100 in FY2021 Q4. Read the table below for exact treatment counts and percentage changes."));
    for (let tick = yMin; tick <= yMax; tick += 10) {
      chart.appendChild(svgNode("line", {x1: plot.left, x2: width - plot.right, y1: y(tick), y2: y(tick), class: "chart-grid"}));
      chart.appendChild(svgNode("text", {x: plot.left - 10, y: y(tick) + 4, "text-anchor": "end", class: "chart-axis"}, String(tick)));
    }
    for (const year of data.years) {
      chart.appendChild(svgNode("text", {x: x(year), y: height - 12, "text-anchor": "middle", class: "chart-axis"}, String(year)));
    }
    chart.appendChild(svgNode("line", {x1: x(selectedYear), x2: x(selectedYear), y1: plot.top, y2: height - plot.bottom, class: "chart-selected-year"}));
    for (const country of data.countries) {
      const points = data.years.map(year => `${x(year).toFixed(1)},${y(indexAt(country, year)).toFixed(1)}`).join(" ");
      chart.appendChild(svgNode("polyline", {points, fill: "none", stroke: palette[country.code], "stroke-width": 2.8, "stroke-linecap": "round", "stroke-linejoin": "round"}));
      const dot = svgNode("circle", {cx: x(selectedYear), cy: y(indexAt(country, selectedYear)), r: 5, fill: palette[country.code], stroke: "#fff", "stroke-width": 2});
      dot.appendChild(svgNode("title", {}, `${country.name}: ${fmt.format(valueAt(country, selectedYear))} people on ART in FY${selectedYear} Q4 (${changeAt(country, selectedYear)}% from FY2021 Q4)`));
      chart.appendChild(dot);
    }
    $("mer-trend").replaceChildren(chart);
    $("mer-legend").replaceChildren(...data.countries.map(country => {
      const item = document.createElement("span");
      const swatch = document.createElement("i");
      swatch.style.backgroundColor = palette[country.code];
      item.append(swatch, document.createTextNode(country.name));
      return item;
    }));
  }

  function drawBars() {
    const countries = [...data.countries].sort((a, b) => valueAt(b, selectedYear) - valueAt(a, selectedYear));
    const maxValue = valueAt(countries[0], selectedYear);
    $("mer-bars").replaceChildren(...countries.map(country => {
      const row = document.createElement("div");
      row.className = "mer-bar-row";
      row.setAttribute("aria-hidden", "true");
      const name = document.createElement("span");
      name.textContent = country.name;
      const track = document.createElement("span");
      track.className = "bar-track";
      const fill = document.createElement("span");
      fill.className = "bar-fill";
      fill.style.width = (valueAt(country, selectedYear) / maxValue * 100).toFixed(1) + "%";
      fill.style.backgroundColor = palette[country.code];
      track.appendChild(fill);
      const value = document.createElement("strong");
      value.textContent = fmt.format(valueAt(country, selectedYear));
      row.append(name, track, value);
      return row;
    }));
  }

  function drawTable() {
    $("mer-table").querySelector("tbody").replaceChildren(...data.countries.map(country => {
      const row = document.createElement("tr");
      const name = document.createElement("th");
      name.scope = "row";
      const link = document.createElement("a");
      link.href = country.indicatorPage;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = country.name;
      name.appendChild(link);
      const count = document.createElement("td");
      count.textContent = fmt.format(valueAt(country, selectedYear));
      const change = document.createElement("td");
      const percentage = Number(changeAt(country, selectedYear));
      change.textContent = (percentage > 0 ? "+" : "") + percentage.toFixed(1) + "%";
      row.append(name, count, change);
      return row;
    }));
  }

  function selectYear(year) {
    selectedYear = year;
    $("mer-year").value = String(year);
    $("mer-year").setAttribute("aria-valuetext", `FY${year} Q4`);
    $("mer-year-label").value = String(year);
    document.querySelectorAll(".mer-selected-year").forEach(node => { node.textContent = String(year); });
    drawTrend();
    drawBars();
    drawTable();
  }

  async function load() {
    if (data || loading) return;
    loading = true;
    try {
      const response = await fetch("./amfar-mer-data.json");
      if (!response.ok) throw new Error("HTTP " + response.status);
      data = await response.json();
      if (data.indicator !== "TX_CURR" || data.countries?.length !== 6 || data.years?.join(",") !== "2021,2022,2023,2024,2025") throw new Error("Unexpected amfAR MER extract");
      selectYear(selectedYear);
      $("mer-status").textContent = `amfAR MER TX_CURR · six selected countries · retrieved ${data.retrieved}`;
    } catch (error) {
      data = undefined;
      $("mer-status").textContent = "The amfAR MER chart could not load. Open the source database and CSV downloads using the links below.";
      console.warn("amfAR MER data unavailable:", error);
    } finally {
      loading = false;
    }
  }

  $("mer-year").addEventListener("input", () => { if (data) selectYear(Number($("mer-year").value)); });
  window.addEventListener("statistics:shown", load);
  if (!panel.hidden) load();
})();
