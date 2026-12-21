# Source, citation, and reuse audit

Checked December 21, 2026 against the files in this repository and the source pages linked below. This is a source-by-source rights inventory, not a legal opinion. It distinguishes a source citation from permission to redistribute the source material.

## Findings that still need a decision

1. **UNAIDS spreadsheet extract — reuse rights unclear.** [`map-tour/unaids-2026-data.json`](map-tour/unaids-2026-data.json) contains transformed global annual estimates and country prevalence values from the separate [UNAIDS 2026 spreadsheet](https://www.unaids.org/en/resources/documents/2026/HIV_estimates_with_uncertainty_bounds_1990-present). Its download page does not state a CC0 or other explicit reuse license. The [UNAIDS website terms](https://www.unaids.org/en/terms-of-use) permit limited personal, research, and noncommercial use and require an acknowledgment, but reserve other uses and substantial reproduction for written authorization. The [2026 Global AIDS Update](https://www.unaids.org/en/resources/documents/2026/2026-WAD-report) has a CC BY-NC-SA 3.0 IGO license; that does **not** establish the spreadsheet's license. Obtain written clearance from UNAIDS for distributing the derived JSON and displaying the corresponding global chart and worldwide map, or rebuild those features from a dataset whose license explicitly covers redistribution. Do not describe this extract as CC0 while the question remains open.
2. **amfAR MER export — no CC0 designation.** [`map-tour/amfar-mer-data.json`](map-tour/amfar-mer-data.json) holds six-country, FY2021–FY2025 Q4 `TX_CURR` aggregates derived from amfAR's district-results CSV exports. [amfAR's database description](https://mer.amfar.org/about/database) expressly offers downloads so anyone can analyze the data, and its [sources page](https://mer.amfar.org/about/sources) attributes MER results to PEPFAR. No CC0 designation for the database export was found. The current site credits amfAR and PEPFAR and records download URLs and file hashes. Confirm reuse terms with amfAR if this extract will be redistributed under a public data license; keep the current attribution and avoid a CC0 label in the meantime.
3. **Project-wide reuse license — absent.** This repository has no `LICENSE` file. If the owner wants its *original* code, prose, and schematic SVG artwork dedicated to CC0, add an explicit, scoped dedication after deciding which contributions the owner can license. Exclude Commons photographs, source data and report content, OSM tiles, and Leaflet from that dedication. The absence of a project license is a reuse clarity issue, not evidence that the site infringes another creator's rights.

## Data and map inventory

| Material in site | Source and current credit | Rights finding |
| --- | --- | --- |
| Global trends, 2025 cards, worldwide prevalence map | [UNAIDS 2026 estimates](https://www.unaids.org/en/resources/documents/2026/HIV_estimates_with_uncertainty_bounds_1990-present), [fact sheet](https://www.unaids.org/en/resources/fact-sheet); methods in [`STATISTICS_SOURCES.md`](map-tour/STATISTICS_SOURCES.md) | Spreadsheet redistribution needs the rights check above. Source citation is present. |
| Regional change bars and PEPFAR context | [UNAIDS 2026 Global AIDS Update](https://www.unaids.org/en/resources/documents/2026/2026-WAD-report) | The report carries [CC BY-NC-SA 3.0 IGO](https://creativecommons.org/licenses/by-nc-sa/3.0/igo/); it is credited. Do not apply CC0 to report-derived material. |
| Six-country HIV prevalence extract | [World Bank WDI `SH.DYN.AIDS.ZS`](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SH.DYN.AIDS.ZS), underlying UNAIDS estimates | The indicator metadata says [CC BY 4.0](https://datacatalog.worldbank.org/public-licenses#cc-by). The [dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) request the World Bank, dataset, and data-provider credit and pass-through notice. Credit now included in the methods and JSON: **The World Bank: World Development Indicators: UNAIDS estimates**. |
| PEPFAR-supported treatment chart | [amfAR MER `TX_CURR`](https://mer.amfar.org/location/World/TX_CURR), underlying PEPFAR MER data | Source and transformations documented, with the CC0 uncertainty above. No raw amfAR CSV is committed. |
| Country point coordinates | [World Bank Country API](https://api.worldbank.org/v2/country?format=json&per_page=400) | Source documented; points are approximate reference coordinates. Check the World Bank terms when sharing the combined extract. |
| Map tiles | [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | The maps show contributor attribution and link to OSM copyright. OSM data are under ODbL; the tiles are loaded live, not copied into the repository. Follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/) if traffic or caching changes. |
| Map library | [Leaflet](https://leafletjs.com/) 1.9.4 via CDN | [BSD 2-Clause license](https://github.com/Leaflet/Leaflet/blob/main/LICENSE); license link added to [`SOURCES.md`](map-tour/SOURCES.md). |
| WHO and CDC portals | Links in the Statistics tab | External references only; no WHO or CDC dataset is committed or charted. |

## Photograph inventory

Each displayed photograph is loaded from Wikimedia Commons and links to its file page and applicable license beside the image. The tour states that photographs are scaled for display without content changes and explains when a photo illustrates a location rather than the dated event. These images are **not CC0**; their stated CC BY or CC BY-SA conditions still apply. The original schematic splash SVGs contain no embedded third-party raster images and do not need replacement based on this audit.

| Tour illustration | Creator credited in site | File-page license |
| --- | --- | --- |
| [Los Angeles AIDS Walk](https://commons.wikimedia.org/wiki/File:Tom_Bradley.jpg) | Mr Flikker | CC BY 2.0 |
| [Vancouver HIV education](https://commons.wikimedia.org/wiki/File:TeachAIDS_Around_the_World_6_(5385410807).jpg) | TeachAIDS | CC BY-SA 2.0 |
| [Washington AIDS ribbon](https://commons.wikimedia.org/wiki/File:Red_Ribbon_on_the_HUD_headquarters.jpg) | dbking | CC BY 2.0 |
| [TASO sign, Uganda](https://commons.wikimedia.org/wiki/File:Taso_Entebbe_-_Sign_for_Aids_Support_Organization_-_Entebbe_-_Uganda.jpg) | Adam Jones, Ph.D. | CC BY-SA 3.0 |
| [Umvoti AIDS Centre](https://commons.wikimedia.org/wiki/File:Umvoti_Aids_Centre_-_Where_joy_lives.jpg) | C22kile | CC BY-SA 4.0 |
| [Kampala HIV awareness](https://commons.wikimedia.org/wiki/File:Kampala_(464043292).jpg) | Dave Proffer | CC BY 2.0 |
| [Lesotho training](https://commons.wikimedia.org/wiki/File:Lesotho_Training_Wiki.jpg) | Cjmadson; source Partners In Health | CC BY-SA 3.0 |
| [PEPFAR community grants](https://commons.wikimedia.org/wiki/File:PEPFAR_Community_Grants_Awards_2024_(54083186310).jpg) | USEmbassySA | CC BY 2.0 |
| [World AIDS Day vigil](https://commons.wikimedia.org/wiki/File:25th_WORLD_AIDS_DAY_CANDLELIGHT_VIGIL_at_the_PILLAR_OF_FIR.jpg) | Elvert Barnes | CC BY-SA 2.0 |
| [Gaborone HIV mural](https://commons.wikimedia.org/wiki/File:Infers_Group_Arting_Health_2018_Science_Communication_Sexual_Health_HIV_funded_by_the_welcome_trust_6045x4797.jpg) | James-Alex Matthews for Infers Group; mural artist Refilwe Bantle Wale and concept creator Abraham Mamela now named | CC BY-SA 4.0; the Commons page records a reviewed permission ticket |

The [Wikimedia Commons reuse guide](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia/en) explains author, source, license, and alteration notices. The site's photo credit line provides these elements. No image file, image URL, or original artwork was replaced in this audit. Because there is no proposed replacement, an original-versus-revised image comparison is not applicable; any future image proposal should include that comparison before changing the live site.

## Linked publications, news, and video

[`NEWS.md`](NEWS.md) contains publication year, outlet, headline, link, and short descriptions, in descending year order. The News tab renders these links and descriptions; it does not copy article bodies or publishers' photographs. The Reuters item links to a syndicated publisher page and identifies Reuters as its publisher. Article URLs with unusual spellings in their slugs were checked and resolve to the corresponding publisher pages. News links are not offered under CC0.

The tour links to videos on publisher or video-platform pages; it does not store or embed the videos. [`REFERENCES.md`](REFERENCES.md) gives DOI or publisher links to research and books, without redistributing their PDFs or illustrations. The attached 2026 World AIDS Day report was used as a referenced publication; no PDF copy is committed. Claims and historical stops have source links in [`SOURCES.md`](map-tour/SOURCES.md). External sources retain their own rights.

## Repair status

- Added the mural's artist and concept creator to visible photo credit and the media source table; the photograph itself is unchanged.
- Added World Bank indicator license, required attribution wording, and dataset terms to the methods, bibliography, and downloadable six-country JSON.
- Added explicit Leaflet license and UNAIDS/amfAR reuse-status notes to source documentation.
- No image replacement is proposed. The remaining decisions are written UNAIDS clearance or a clearly licensed data substitute, amfAR reuse confirmation before applying an open-data license, and whether to license the repository's own contributions under CC0.
