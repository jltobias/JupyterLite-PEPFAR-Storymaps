(() => {
  "use strict";

  const panel = document.getElementById("statistics-view");
  const status = document.getElementById("stats-status");
  const slider = document.getElementById("stats-year");
  const yearLabel = document.getElementById("stats-year-label");
  const chart = document.getElementById("stats-trend");
  const legend = document.getElementById("stats-legend");
  const bars = document.getElementById("stats-bars");
  const tableBody = document.querySelector("#stats-table tbody");
  const mapFallback = document.getElementById("stats-map-fallback");
  const svgNS = "http://www.w3.org/2000/svg";
  let data;
  let selectedYear = 2024;
  let map;
  let circles = [];
  let started = false;

  function svgNode(tag, attributes, text) {
    const node = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function valueAt(country, year) {
    const value = country.values[String(year)];
    return Number.isFinite(value) ? value : null;
  }

  function drawTrend() {
    const width = 760, height = 318;
    const plot = {left: 50, right: 18, top: 18, bottom: 42};
    const x = year => plot.left + (year - 1990) / 34 * (width - plot.left - plot.right);
    const maximum = Math.ceil(Math.max(...data.countries.flatMap(country => Object.values(country.values))) / 5) * 5;
    const y = value => height - plot.bottom - value / maximum * (height - plot.top - plot.bottom);
    const svg = svgNode("svg", {viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": "Line chart of estimated adult HIV prevalence from 1990 to 2024 for Botswana, Lesotho, South Africa, Uganda, Zambia, and Kenya"});
    const description = svgNode("desc", {}, "Six annual country series. Use the comparison table for exact values in the selected year.");
    svg.appendChild(description);

    for (let tick = 0; tick <= maximum; tick += 5) {
      svg.appendChild(svgNode("line", {x1: plot.left, x2: width - plot.right, y1: y(tick), y2: y(tick), class: "chart-grid"}));
      svg.appendChild(svgNode("text", {x: plot.left - 10, y: y(tick) + 4, "text-anchor": "end", class: "chart-axis"}, String(tick)));
    }
    for (const year of [1990, 2000, 2010, 2020, 2024]) {
      svg.appendChild(svgNode("text", {x: x(year), y: height - 12, "text-anchor": "middle", class: "chart-axis"}, String(year)));
    }
    svg.appendChild(svgNode("line", {x1: x(selectedYear), x2: x(selectedYear), y1: plot.top, y2: height - plot.bottom, class: "chart-selected-year"}));

    for (const country of data.countries) {
      let path = "";
      let previous = false;
      for (let year = 1990; year <= 2024; year++) {
        const value = valueAt(country, year);
        if (value === null) { previous = false; continue; }
        path += (previous ? " L" : " M") + x(year).toFixed(1) + " " + y(value).toFixed(1);
        previous = true;
      }
      svg.appendChild(svgNode("path", {d: path.trim(), fill: "none", stroke: country.color, "stroke-width": 2.6, "stroke-linejoin": "round", "stroke-linecap": "round"}));
      const selectedValue = valueAt(country, selectedYear);
      if (selectedValue !== null) {
        const dot = svgNode("circle", {cx: x(selectedYear), cy: y(selectedValue), r: 5, fill: country.color, stroke: "#fff", "stroke-width": 2});
        dot.appendChild(svgNode("title", {}, `${country.name}: ${selectedValue.toFixed(1)}% in ${selectedYear}`));
        svg.appendChild(dot);
      }
    }
    chart.replaceChildren(svg);
    legend.replaceChildren(...data.countries.map(country => {
      const item = document.createElement("span");
      const swatch = document.createElement("i");
      swatch.style.backgroundColor = country.color;
      item.append(swatch, document.createTextNode(country.name));
      return item;
    }));
  }

  function drawBars() {
    const rows = [...data.countries].sort((a, b) => (valueAt(b, selectedYear) ?? -1) - (valueAt(a, selectedYear) ?? -1));
    const maxValue = Math.max(1, ...rows.map(country => valueAt(country, selectedYear) ?? 0));
    bars.replaceChildren(...rows.map(country => {
      const value = valueAt(country, selectedYear);
      const row = document.createElement("div");
      row.className = "bar-row";
      row.setAttribute("aria-hidden", "true");
      const name = document.createElement("span");
      name.textContent = country.name;
      const track = document.createElement("span");
      track.className = "bar-track";
      const fill = document.createElement("span");
      fill.className = "bar-fill";
      fill.style.width = value === null ? "0" : (value / maxValue * 100).toFixed(1) + "%";
      fill.style.backgroundColor = country.color;
      track.appendChild(fill);
      const number = document.createElement("strong");
      number.textContent = value === null ? "n/a" : value.toFixed(1) + "%";
      row.append(name, track, number);
      return row;
    }));
  }

  function drawTable() {
    tableBody.replaceChildren(...data.countries.map(country => {
      const row = document.createElement("tr");
      const name = document.createElement("th");
      name.scope = "row";
      name.textContent = country.name;
      const value = document.createElement("td");
      const number = valueAt(country, selectedYear);
      value.textContent = number === null ? "Not available" : number.toFixed(1) + "%";
      row.append(name, value);
      return row;
    }));
  }

  function ensureMap() {
    if (panel.hidden || map) {
      if (map) requestAnimationFrame(() => map.invalidateSize({pan: false}));
      return;
    }
    if (!window.L) { mapFallback.hidden = false; return; }
    try {
      map = L.map("stats-map", {scrollWheelZoom: false, zoomControl: false, minZoom: 2, maxZoom: 9});
      L.control.zoom({position: "bottomright"}).addTo(map);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
      }).addTo(map);
      map.fitBounds([[-35, 15], [8, 43]], {padding: [28, 28]});
      drawMap();
      requestAnimationFrame(() => map.invalidateSize({pan: false}));
    } catch (error) {
      mapFallback.hidden = false;
      console.warn("Statistics map unavailable:", error);
    }
  }

  function drawMap() {
    if (!map) return;
    circles.forEach(circle => circle.remove());
    circles = [];
    for (const country of data.countries) {
      const value = valueAt(country, selectedYear);
      if (value === null) continue;
      const circle = L.circleMarker([country.lat, country.lon], {
        radius: 5 + Math.sqrt(value) * 3.4,
        color: "#fff", weight: 2, fillColor: country.color, fillOpacity: 0.85
      }).addTo(map);
      circle.bindPopup(`${country.name}: ${value.toFixed(1)}% adult HIV prevalence in ${selectedYear}`);
      circle.bindTooltip(country.name + " · " + value.toFixed(1) + "%");
      circles.push(circle);
    }
  }

  function selectYear(year) {
    selectedYear = year;
    slider.value = String(year);
    slider.setAttribute("aria-valuetext", String(year));
    yearLabel.value = String(year);
    document.querySelectorAll(".selected-year").forEach(node => { node.textContent = String(year); });
    drawTrend();
    drawBars();
    drawTable();
    drawMap();
  }

  async function load() {
    if (started) { ensureMap(); return; }
    started = true;
    try {
      const response = await fetch("./statistics-data.json");
      if (!response.ok) throw new Error("HTTP " + response.status);
      data = await response.json();
      if (data.indicator !== "SH.DYN.AIDS.ZS" || data.countries.length !== 6) throw new Error("Unexpected statistics data");
      status.textContent = "World Bank series updated " + data.sourceLastUpdated + " · six selected countries";
      selectYear(selectedYear);
      ensureMap();
    } catch (error) {
      status.textContent = "The country charts could not load. Use the source links below for the full data.";
      mapFallback.hidden = false;
      console.warn("Statistics data unavailable:", error);
      started = false;
    }
  }

  slider.addEventListener("input", () => { if (data) selectYear(Number(slider.value)); });
  window.addEventListener("statistics:shown", load);
  window.addEventListener("resize", () => { if (map && !panel.hidden) map.invalidateSize({pan: false}); });
  if (!panel.hidden) load();
})();
