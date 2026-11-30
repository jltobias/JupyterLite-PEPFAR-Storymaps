/* UNAIDS 2026 global trends and country snapshots, adapted for this PEPFAR StoryMap. */
(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const panel = $("statistics-view");
  const svgNS = "http://www.w3.org/2000/svg";
  const metrics = {
    newInfections: {label: "New HIV infections", color: "#a22845"},
    aidsDeaths: {label: "AIDS-related deaths", color: "#aa5634"},
    livingWithHiv: {label: "People living with HIV", color: "#176d72"}
  };
  const number = value => new Intl.NumberFormat("en-US").format(value);
  const short = value => value === 0 ? "0" : value >= 1_000_000 ? `${+(value / 1_000_000).toFixed(1)}m` : `${Math.round(value / 1_000)}k`;
  const svg = (tag, attrs = {}) => {
    const node = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    return node;
  };
  let data;
  let metric = "newInfections";
  let map;
  let mapLayer;
  let markers = new Map();
  let selectedCountry = "";
  let loading = false;

  function drawTable() {
    const body = $("global-data-table").querySelector("tbody");
    body.replaceChildren(...data.global.map(row => {
      const tr = document.createElement("tr");
      for (const value of [row.year, ...Object.keys(metrics).map(key => `${number(row[key][0])} (${number(row[key][1])}–${number(row[key][2])})`)]) {
        const cell = document.createElement("td");
        cell.textContent = value;
        tr.appendChild(cell);
      }
      return tr;
    }));
  }

  function drawTrend() {
    const chart = $("global-trend-chart");
    chart.replaceChildren();
    const rows = data.global;
    const width = 820, height = 330, left = 72, right = 23, top = 20, bottom = 45;
    const plotWidth = width - left - right, plotHeight = height - top - bottom;
    const maxValue = Math.max(...rows.map(row => row[metric][2]));
    const unit = 10 ** Math.ceil(Math.log10(maxValue / 5));
    const yMax = Math.ceil(maxValue * 1.05 / unit) * unit;
    const x = year => left + (year - 1990) / 35 * plotWidth;
    const y = value => top + plotHeight - value / yMax * plotHeight;
    const title = svg("title");
    title.textContent = `${metrics[metric].label}, 1990–2025. The shaded band shows UNAIDS lower and upper estimates.`;
    chart.appendChild(title);
    for (let i = 0; i <= yMax / unit; i++) {
      const value = unit * i;
      chart.appendChild(svg("line", {x1: left, x2: width - right, y1: y(value), y2: y(value), class: "chart-grid"}));
      const label = svg("text", {x: left - 10, y: y(value) + 4, "text-anchor": "end", class: "chart-axis"});
      label.textContent = short(value);
      chart.appendChild(label);
    }
    for (const year of [1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025]) {
      const tick = svg("text", {x: x(year), y: height - 17, "text-anchor": "middle", class: "chart-axis"});
      tick.textContent = year;
      chart.appendChild(tick);
    }
    const upper = rows.map(row => `${x(row.year)},${y(row[metric][2])}`);
    const lower = [...rows].reverse().map(row => `${x(row.year)},${y(row[metric][1])}`);
    chart.appendChild(svg("polygon", {points: [...upper, ...lower].join(" "), fill: metrics[metric].color, "fill-opacity": 0.15}));
    chart.appendChild(svg("polyline", {points: rows.map(row => `${x(row.year)},${y(row[metric][0])}`).join(" "), fill: "none", stroke: metrics[metric].color, "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round"}));
    for (const row of rows) {
      const circle = svg("circle", {cx: x(row.year), cy: y(row[metric][0]), r: 8, fill: "transparent", tabindex: 0, "aria-label": `${row.year}: ${number(row[metric][0])} ${metrics[metric].label.toLowerCase()}`});
      const pointTitle = svg("title");
      pointTitle.textContent = `${row.year}: ${number(row[metric][0])} (${number(row[metric][1])}–${number(row[metric][2])})`;
      circle.appendChild(pointTitle);
      const describe = () => { $("global-trend-summary").textContent = `${row.year}: ${number(row[metric][0])} ${metrics[metric].label.toLowerCase()} (UNAIDS range ${number(row[metric][1])}–${number(row[metric][2])}).`; };
      circle.addEventListener("focus", describe);
      circle.addEventListener("mouseenter", describe);
      chart.appendChild(circle);
    }
    const latest = rows.at(-1);
    $("global-trend-summary").textContent = `${latest.year}: ${number(latest[metric][0])} ${metrics[metric].label.toLowerCase()} (UNAIDS range ${number(latest[metric][1])}–${number(latest[metric][2])}).`;
    chart.setAttribute("aria-label", `${metrics[metric].label} from 1990 to 2025 with UNAIDS uncertainty range`);
  }

  function drawRegions() {
    const container = $("regional-chart");
    container.replaceChildren(...data.regionalNewInfectionChange.map(item => {
      const row = document.createElement("div");
      row.className = "region-row";
      const label = document.createElement("span");
      label.className = "region-label";
      label.textContent = item.region;
      const track = document.createElement("span");
      track.className = "region-track";
      const bar = document.createElement("span");
      bar.className = "region-bar " + (item.percent < 0 ? "decline" : "increase");
      bar.style.width = Math.abs(item.percent) / 80 * 50 + "%";
      track.appendChild(bar);
      const value = document.createElement("span");
      value.className = "region-value";
      value.textContent = `${item.percent > 0 ? "+" : ""}${item.percent}%`;
      row.append(label, track, value);
      return row;
    }));
  }

  const prevalenceColor = value => value === "<0.1" ? "#a8c9c3" : value < 1 ? "#5da59b" : value < 5 ? "#efb56d" : value < 10 ? "#df785e" : "#a22845";
  const prevalenceRadius = value => value === "<0.1" ? 4 : value < 1 ? 5 : value < 5 ? 7 : value < 10 ? 9 : 11;
  const prevalenceLabel = value => value === "<0.1" ? "<0.1%" : `${value}%`;

  function selectCountry(code, pan = false) {
    const country = data.countries.find(item => item.code === code);
    const year = $("world-year").value;
    if (!country || !(year in country.adultPrevalence)) return;
    if (selectedCountry && markers.has(selectedCountry)) markers.get(selectedCountry).setStyle({weight: 1, color: "#fff"});
    selectedCountry = code;
    const marker = markers.get(code);
    if (marker) marker.setStyle({weight: 3, color: "#132f39"}).bringToFront();
    $("world-country").value = code;
    $("world-country-name").textContent = country.name;
    $("world-country-value").textContent = prevalenceLabel(country.adultPrevalence[year]);
    $("world-country-note").textContent = `${year} UNAIDS estimate for adults ages 15–49. This is a prevalence percentage, not a count of people or new infections.`;
    if (pan && map) map.panTo([country.lat, country.lon]);
  }

  function drawCountryMap() {
    if (!data || !map) return;
    const year = $("world-year").value;
    mapLayer.clearLayers();
    markers = new Map();
    const selector = $("world-country");
    selector.replaceChildren(new Option("Choose a country", ""));
    const available = data.countries.filter(country => year in country.adultPrevalence);
    for (const country of available) {
      selector.add(new Option(country.name, country.code));
      const value = country.adultPrevalence[year];
      const marker = L.circleMarker([country.lat, country.lon], {radius: prevalenceRadius(value), color: "#fff", weight: 1, fillColor: prevalenceColor(value), fillOpacity: 0.88}).addTo(mapLayer);
      const tooltip = document.createElement("span");
      tooltip.textContent = `${country.name}: ${prevalenceLabel(value)}`;
      marker.bindTooltip(tooltip);
      marker.on("click", () => selectCountry(country.code));
      markers.set(country.code, marker);
    }
    $("world-count").textContent = `${available.length} countries with a published value`;
    if (selectedCountry && markers.has(selectedCountry)) selectCountry(selectedCountry);
    else {
      selectedCountry = "";
      $("world-country-name").textContent = "Choose a country";
      $("world-country-value").textContent = "—";
      $("world-country-note").textContent = "Select a marker or country name to see the published value.";
    }
  }

  function ensureMap() {
    if (panel.hidden) return;
    if (map) { requestAnimationFrame(() => map.invalidateSize({pan: false})); return; }
    if (!window.L) { $("world-map").textContent = "The map library is unavailable. Use the UNAIDS data portal linked above."; return; }
    try {
      map = L.map("world-map", {scrollWheelZoom: false}).setView([12, 15], 2);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom: 8, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
      mapLayer = L.layerGroup().addTo(map);
      drawCountryMap();
      requestAnimationFrame(() => map.invalidateSize({pan: false}));
    } catch (error) {
      $("world-map").textContent = "The map could not load. Use the country data portals below.";
      console.warn("Global country map unavailable:", error);
    }
  }

  async function load() {
    if (data) { ensureMap(); return; }
    if (loading) return;
    loading = true;
    try {
      const response = await fetch("./unaids-2026-data.json");
      if (!response.ok) throw new Error("HTTP " + response.status);
      data = await response.json();
      if (data.global?.length !== 36 || data.countries?.length < 100 || data.regionalNewInfectionChange?.length !== 8) throw new Error("Unexpected UNAIDS data");
      drawTable();
      drawTrend();
      drawRegions();
      ensureMap();
      $("global-status").textContent = "UNAIDS 2026 estimate vintage · 1990–2025 global trends · 2025 latest country snapshot";
    } catch (error) {
      data = undefined;
      $("global-status").textContent = "The global data could not load. Use the source links below for the full series.";
      $("global-trend-summary").textContent = "The global chart is unavailable. Open the UNAIDS source data above.";
      console.warn("Global statistics unavailable:", error);
    } finally {
      loading = false;
    }
  }

  document.querySelectorAll(".global-metric-button").forEach(button => button.addEventListener("click", () => {
    metric = button.dataset.metric;
    document.querySelectorAll(".global-metric-button").forEach(peer => {
      const selected = peer === button;
      peer.classList.toggle("active", selected);
      peer.setAttribute("aria-pressed", String(selected));
    });
    if (data) drawTrend();
  }));
  $("world-year").addEventListener("change", drawCountryMap);
  $("world-country").addEventListener("change", event => { if (event.target.value) selectCountry(event.target.value, true); });
  window.addEventListener("statistics:shown", load);
  window.addEventListener("resize", () => { if (map && !panel.hidden) map.invalidateSize({pan: false}); });
  if (!panel.hidden) load();
})();
