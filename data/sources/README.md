> Note for this repository: `libraries-canada.csv` here has the NB, NT and NU rows removed (no open licence).
> The notes below describe the full compilation. Rebuild the site data with `npm run import`.
> Postal code areas come from GeoNames (https://download.geonames.org/export/zip/), CC BY 4.0, via `npm run import:postal`.

> Map outlines (`src/data/outlines.json`): Natural Earth 1:10m "Admin 1 - States, Provinces", version 5.1.2, Canada only,
> from https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_1_states_provinces.geojson,
> retrieved 2026-12-26. Licence: public domain (https://www.naturalearthdata.com/about/terms-of-use/); attribution is not
> required, and the map page credits Natural Earth anyway. Changes: projected like the markers, simplified, small islands
> dropped. Rebuild with `npm run import:outlines -- <downloaded file>`. Statistics Canada boundary files were not used:
> the download host answered automated requests with a challenge.

# Canadian public libraries dataset (compiled 2026-12-25)

File: `libraries-canada.csv` - 3,393 rows (systems and branches).

## Columns and rules
`name, system, type, province, city, address, postal_code, phone, website, source, source_year, website_checked_status`

- Blank means the source did not give the value. Nothing was filled in from memory.
- `type`: `system` = an organisation or headquarters (regional system, multi-location library, and in Ontario every library organisation in the provincial statistics). `branch` = a physical service point. **Do not add the two together as a count of locations** (Ontario and BC systems also appear as branches).
- Spacing, postal code format, `http://` prefixes and (ODCAF only) capitalisation were normalised.
- Addresses may be mailing addresses (PO boxes), especially AB, ON systems and NU.
- NT phone numbers are 7 digits as published (no area code).
- Excluded: school, university, college, private and special libraries, and archives (name-based filter on ODCAF, so check for strays). Public libraries housed in a school building are kept (common in SK, NL, NT, NB "public-school libraries").
- No staff names or email addresses were collected into the CSV.

## Counts
| Province | System rows | Branch rows | Source year |
|---|---|---|---|
| BC | 17 | 249 | 2021 (phones 2018) |
| AB | 11 | 328 | 2026 |
| SK | 0 | 343 | 2020 |
| MB | 0 | 74 | 2020 / 2026 (Winnipeg) |
| ON | 290 | 728 | systems 2025 names + 2014 contact; branches 2020 |
| QC | 61 | 1,031 | 2025 |
| NB | 7 | 63 | 2026 (page retrieval) |
| NS | 5 | 60 | 2020 |
| PE | 0 | 0 | none |
| NL | 0 | 97 | 2012 |
| YT | 0 | 0 | none |
| NT | 0 | 21 | 2026 (page retrieval) |
| NU | 0 | 8 | 2026 (page retrieval) |

## Sources, licences and reuse on a public website
| `source` value | URL | Licence | Public reuse |
|---|---|---|---|
| BC Data Catalogue service points (+ 2018 locations file for phones) | https://catalogue.data.gov.bc.ca/dataset/bc-public-libraries-systems-branches-and-locations | OGL - British Columbia | Yes, with "Contains information licensed under the Open Government Licence - British Columbia." |
| Alberta Public Library Directory (Dec 2026 PDF) | https://open.alberta.ca/dataset/9f4a2390-0b09-4480-b081-a23384732463 | OGL - Alberta | Yes, with "Contains information licensed under the Open Government Licence - Alberta." |
| Bottin des bibliothèques publiques du Québec (BAnQ) | https://www.donneesquebec.ca/recherche/dataset/bibliotheques-du-quebec | CC BY 4.0 | Yes, credit Bibliothèque et Archives nationales du Québec, link the licence, note changes. |
| Ontario public library statistics (2014 CSV, 2025 xlsx) | https://data.ontario.ca/dataset/ontario-public-library-statistics | OGL - Ontario | Yes, with "Contains information licensed under the Open Government Licence - Ontario." |
| Statistics Canada ODCAF v1.0 (SK, MB, ON branches, NS) | https://www.statcan.gc.ca/en/lode/databases/odcaf | OGL - Canada | Yes, with "Contains information licensed under the Open Government Licence - Canada" and credit to Statistics Canada. |
| NL Open Data: Public Libraries (KMZ) | https://opendata.gov.nl.ca/public/opendata/page/?page-id=datasetdetails&id=85 | OGL - Newfoundland and Labrador | Yes, with the matching attribution statement. |
| City of Winnipeg Open Data: Library | https://data.winnipeg.ca/d/bt47-pkkm | Portal metadata: Open Government Licence - Canada | Yes, credit City of Winnipeg. |
| GNB: Libraries by community | https://www.gnb.ca/en/topic/education-training/public-libraries/libraries-by-community.html | **No open licence found** (terms page not located) | **Confirm permission first** (Government of New Brunswick). |
| GNWT: NWT Public Libraries | https://gnwt.ca/arts-culture-and-languages/museums-archives-and-libraries/nwt-public-libraries | **No open licence found** | **Confirm permission first.** |
| Nunavut Public Library Services branch pages | https://www.publiclibraries.nu.ca/ | **"All rights reserved"** | **Ask permission first.** |

The licence notes are a reading of the publishers' metadata, not legal advice.

## Website checks
`website_checked_status` comes from one gentle GET per unique URL (1.5 s pause per host). It describes the URL only, not whether the library's details are current. `no_website` = the row has no URL. `ok_redirect_other_domain` = loads, but on another domain (check it). `blocked_*` = the site refused the request and was not retried; `not_checked_host_blocks` = skipped for the same reason.

| Status | Unique URLs | Rows |
|---|---|---|
| no_website | - | 2482 |
| ok | 519 | 534 |
| timeout | 22 | 122 |
| dns_error | 84 | 91 |
| http_404 | 47 | 47 |
| curl_error_52 | 35 | 35 |
| ok_redirect_other_domain | 33 | 33 |
| not_checked_host_blocks | 21 | 21 |
| blocked_403 | 11 | 11 |
| tls_cert_error | 4 | 4 |
| connect_failed | 2 | 2 |
| http_444 | 2 | 2 |
| http_522 | 2 | 2 |
| http_409 | 2 | 2 |
| http_502 | 1 | 1 |
| curl_error_3 | 1 | 1 |
| http_520 | 1 | 1 |
| http_530 | 1 | 1 |
| tls_error | 1 | 1 |

## Coverage gaps and caveats
- **PE and YT: no rows.** ODCAF has no public-library entries for them after filtering. The PEI library site served a human-verification challenge and yukon.ca / open.yukon.ca returned 403, so they were not pursued. Ask those library services for a list.
- **SK, MB, NS, ON branches are 2020 data** (ODCAF), often without phone or website, and may include closed sites or book deposits. SK and MB have no system rows or system names; ON and NS branches have no system names.
- **Ontario** contact details are from 2014; libraries newer or renamed since then have name only. 2014 websites are the most likely to be dead.
- **NL** data is dated 2012 and most websites point to the provincial home page.
- **Quebec** has no phone or website; "affiliated" points are listed under their regional service centre (CRSBP).
- **BC** phones come from the 2018 file; newer service points have none.
- **AB** was parsed from a two-column PDF; spot-check before publishing. Branch listings (Calgary, Edmonton) have no per-branch phone or website.
- **NT** addresses are often a building name, not a street address.
- Before publishing a row, verify it against the library's own site.

## Access notes
Generic User-Agent, no personal details sent. `gov.mb.ca/robots.txt` disallows AI crawlers (including ClaudeBot); its library page had already been fetched once before this was read, no data from it is used, and no further requests were made to that site. `saskatchewan.ca` was fetched once and not used.

## Fixes applied by the import (2026-12-25)

- BC phone numbers from the 2018 file are not shown. The 2018 BC locations file matches the service point list on ID, name and address,
  but its own phone column is wrong for some rows (for example Vancouver Central and Port Alice share one number).
- A number listed for libraries in different towns, or with an area code outside its province, is not shown.
- `odcaf-city-corrections.csv`: for three ODCAF data providers (Waterloo region, Middlesex and Huron counties) the
  city column repeats the provider's name. It is replaced by the census subdivision from the same ODCAF row.
- Organisation websites are never attached to a location by town name.
- `bc-official.csv`: website, phone and newer address for BC locations, read on each library system's own site
  (robots rules followed; vpl.ca, tnrl.ca and other sites that refuse automated requests were skipped). Each row has
  the page and the date. A blank phone means the page did not clearly give one for that location.

## Website lookups (`websites.csv`)

One row per entry that had no website, keyed by `id` (province/slug). `status` is `verified` (an official page of the
library, its system or its municipality showed the library name with its town or address), `unverified` (name seen,
not confirmed; never linked) or `not_found` (`reason` says why). `source_page_url` is the page read, `retrieved` the date.
`npm run import` links verified rows only. Robots rules were followed, with at least 3 seconds between requests to a
host; sites that refused automated requests were not retried. Matching was automatic, so report wrong links.
