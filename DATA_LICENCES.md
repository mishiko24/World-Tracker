# Data licences

Every data source World Tracker uses, and the terms it is used under. The same list is on the site's
Sources & method page (about.html; `SOURCES` in src/data/countryData.ts).

## SIPRI: by permission only, not open data

Military spending figures come from the **Stockholm International Peace Research Institute (SIPRI) Military
Expenditure Database** (https://doi.org/10.55163/CQGC9685). SIPRI lets World Tracker show them on these terms:

- Shown on World Tracker only, while the site is free (no ads, sponsorship or other revenue). Commercial use
  needs a paid licence from SIPRI first.
- Not for redistribution, download or reuse. The figures are not in this repository: the deploy fetches them.
- SIPRI is credited, and its terms linked, wherever the figures appear. Share images say they were made on
  World Tracker with data from SIPRI, not by SIPRI.
- The Power Level is World Tracker's own score. SIPRI does not endorse it.

SIPRI's terms and conditions: https://www.sipri.org/about/terms-and-conditions

The site's data files (data/countries/*.json, data/summary.json, data/meta.json) carry the same notice in a
`licence` field. Anyone reusing World Tracker's data files must remove the SIPRI figures, or get SIPRI's permission.

## Open sources

| Source | Used for | Licence |
|---|---|---|
| [World Bank](https://data.worldbank.org) | economy, population, political stability, trends | CC BY 4.0 |
| [Wikidata](https://www.wikidata.org) | government, leaders | CC0 (public domain) |
| [CIA World Factbook](https://github.com/factbook/factbook.json) (final edition) | government, military personnel, other facts | Public domain (U.S. government work) |
| [UN World Population Prospects](https://ourworldindata.org), via Our World in Data | population | CC BY 3.0 IGO (UN), CC BY 4.0 (Our World in Data) |
| [U.S. EIA International Energy Data](https://www.eia.gov/international/data/world) | oil, gas, coal | Public domain (U.S. government work) |
| [USGS Mineral Commodity Summaries](https://www.usgs.gov/centers/national-minerals-information-center/mineral-commodity-summaries) | minerals | Public domain (U.S. government work) |
| [FAOSTAT](https://www.fao.org/faostat) | agriculture | CC BY 4.0 |
| [Ember & Energy Institute](https://github.com/owid/energy-data), via Our World in Data | power generation | CC BY 4.0; Energy Institute Statistical Review, with attribution |
| [Eurostat gov_10a_exp](https://ec.europa.eu/eurostat/databrowser/view/gov_10a_exp/default/table) | government budgets | Reuse with acknowledgement (Commission Decision 2011/833/EU) |
| [OECD Government at a Glance](https://ourworldindata.org/government-spending), via Our World in Data | government budgets | CC BY 4.0 |
| [CEPII BACI](https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37) | trade | Etalab Open Licence 2.0 |
| [Natural Earth](https://www.naturalearthdata.com) | borders | Public domain |
| [flag-icons](https://github.com/lipis/flag-icons) | flags | MIT |
| [NASA GIBS](https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api) | satellite map | NASA open data |
