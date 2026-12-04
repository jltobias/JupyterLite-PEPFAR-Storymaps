"""Build the selected-country TX_CURR extract from amfAR MER district CSV exports.

Run ``python scripts/build_amfar_mer_data.py`` from the repository root.
The public site uses the committed JSON, so visitors do not need an amfAR API call.
"""

from __future__ import annotations

import csv
import hashlib
import io
import json
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlencode, quote
from urllib.request import urlopen


COUNTRIES = [
    ("BWA", "Botswana"),
    ("LSO", "Lesotho"),
    ("ZAF", "South Africa"),
    ("UGA", "Uganda"),
    ("ZMB", "Zambia"),
    ("KEN", "Kenya"),
]
YEARS = list(range(2021, 2026))
EXPECTED_COLUMNS = {
    "COPCC", "SNU1", "SNU2", "SNU3", "PRIORITY", "FY", "QUARTER",
    "INDICATOR", "SERVICE", "VALUE",
}
BASE_URL = "https://mer.amfar.org/download"


def read_country(code: str, name: str) -> dict:
    params = {"country": name, "page": "TX_CURR", "format": "csv", "level": "Results"}
    download_url = BASE_URL + "?" + urlencode(params)
    with urlopen(download_url, timeout=60) as response:
        content = response.read()
        disposition = response.headers.get("Content-Disposition", "")
    if "csv" not in disposition.lower():
        raise ValueError(f"amfAR did not return a CSV export for {name}")
    reader = csv.DictReader(io.StringIO(content.decode("utf-8-sig")))
    if set(reader.fieldnames or ()) != EXPECTED_COLUMNS:
        raise ValueError(f"Unexpected amfAR CSV columns for {name}: {reader.fieldnames}")

    totals: dict[int, int] = defaultdict(int)
    row_counts: dict[int, int] = defaultdict(int)
    for row in reader:
        if row["COPCC"] != name or row["INDICATOR"] != "TX_CURR":
            raise ValueError(f"Unexpected country or indicator in {name} export")
        if row["SERVICE"] != "NA":
            raise ValueError(f"Unexpected TX_CURR service disaggregation in {name} export")
        if row["QUARTER"] != "Q4":
            continue
        year = int(row["FY"])
        value = int(row["VALUE"])
        if value < 0:
            raise ValueError(f"Negative TX_CURR value in {name} FY{year}")
        if year in YEARS:
            totals[year] += value
            row_counts[year] += 1

    if any(row_counts[year] == 0 for year in YEARS):
        raise ValueError(f"Missing Q4 observations for {name}")
    return {
        "code": code,
        "name": name,
        "indicatorPage": f"https://mer.amfar.org/location/{quote(name)}/TX_CURR",
        "downloadUrl": download_url,
        "csvSha256": hashlib.sha256(content).hexdigest(),
        "values": {str(year): totals[year] for year in YEARS},
    }


def main() -> None:
    countries = [read_country(code, name) for code, name in COUNTRIES]
    result = {
        "source": "amfAR PEPFAR Monitoring, Evaluation, and Reporting Database",
        "sourceUrl": "https://mer.amfar.org/",
        "indicator": "TX_CURR",
        "measure": "Number of adults and children currently receiving antiretroviral therapy under PEPFAR support",
        "period": "Fiscal-year fourth quarter (Q4) result; not a sum of quarters",
        "retrieved": datetime.now(timezone.utc).date().isoformat(),
        "years": YEARS,
        "countries": countries,
    }
    target = Path(__file__).resolve().parents[1] / "map-tour/amfar-mer-data.json"
    target.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(countries)} countries and {len(YEARS)} fiscal-year Q4 values to {target}")


if __name__ == "__main__":
    main()
