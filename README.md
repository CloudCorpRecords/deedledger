# deedledger

US property data: coverage, public registers, environmental, tax and loan-limit reads. deedledger is a local forwarding client for the hosted MCP service at heritagedeed.com: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back.

## The tools

- **`list_coverage`** — Where each HeritageDeed product works.
- **`check_coverage`** — Check whether a title search can be ordered for a county (or a borough / city such as Brooklyn, Tampa, Houston). Required: `state`, `county`.
- **`check_address`** — Check an address BEFORE ordering (takes a few seconds). Required: `address`.
- **`get_sample_report`** — A real finished report to look at before ordering.
- **`get_terms`** — Terms, privacy, refund policy and the legal boundary of every product (what a report or lookup is and is not).
- **`rest_api_info`** — How to use HeritageDeed's key-authenticated REST API (v1) instead of, or next to, this MCP server: base URL, how to get a free API key, authentication, endpoints, the live list of report types you can order, limits, signed webhooks, idempotency, batches (JSON or CSV) and the white-label PDF option.
- **`building_records_lookup`** — Building code violations and building permits on record with the city for one address, free, from the city's own records (the same sources the title search report reads). Required: `city`, `address`.
- **`title_insurance_premium`** — Title insurance premiums from the official rate schedule, free: Texas (TDI promulgated basic premium, effective March 1, 2026), Florida (Rule 69O-186.003), Pennsylvania (TIRBOP manual, August 1, 2024) and New York (TIRSA Seventh Revision, October 1, 2024, Zone 1 / Zone 2). Required: `state`.
- **`transfer_tax`** — Real estate transfer taxes on a sale, from the statutes and tax offices, free. Required: `place`, `price`.
- **`seller_net_sheet`** — Seller net proceeds and the buyer's closing costs for a sale, free: Florida, Texas, New York City, New York State outside NYC, Philadelphia. Required: `place`, `price`.
- **`nyc_landlord_lookup`** — NYC 'who is my landlord': the building's HPD Multiple Dwelling Registration by address. Required: `address`, `borough`.
- **`hoa_lookup`** — Which homeowners' association (HOA / POA / condo association) may govern an address, from the official state registries: Texas (HOA management certificates filed with the state, matched by ZIP code and the subdivision words in the appraisal district's legal description) and Utah (Department of Co... Required: `address`.
- **`ucc_lien_search`** — UCC financing statements (and NYC federal tax lien notices) where a BUSINESS is the debtor. Required: `name`.
- **`superfund_sites_near_address`** — EPA Superfund sites near a US street address (50 states and DC), free. Required: `address`.
- **`superfund_sites_by_state`** — Every EPA Superfund National Priorities List (NPL) site in one state (50 states and DC), free: counts (final, proposed, deleted, construction complete), a per-county breakdown, the state's rank, plus other EPA record counts for the state (other Superfund/SEMS sites, leaking and registered undergr... Required: `state`.
- **`superfund_states_summary`** — Superfund National Priorities List counts for every state and DC (final, proposed, deleted, construction complete, rank by final sites) and the national totals, from EPA data refreshed nightly.
- **`flood_zone_lookup`** — FEMA flood zone at a US street address (any of the 50 states or DC), free. Required: `address`.
- **`fair_market_rent_by_county`** — HUD Fair Market Rents (studio to 4 bedrooms, monthly) for one US county, for the current HUD fiscal year and the previous one, which year is in effect, the 90-110% voucher payment standard range, whether the area is a HUD-designated Small Area FMR metro, and the state and national medians. Required: `state`, `county`.
- **`fair_market_rent_by_zip`** — HUD Small Area Fair Market Rents for a 5-digit ZIP code (studio to 4 bedrooms, current and previous HUD fiscal year), with the 90-110% payment standard range and whether the metro is one of HUD's 65 designated Small Area FMR areas (where housing agencies must use the ZIP figures). Required: `zip_code`.
- **`radon_lookup`** — Radon for a US street address or a 5-digit ZIP code: the county's EPA radon zone (Zone 1 = predicted average indoor screening level above 4 pCi/L, Zone 2 = 2-4, Zone 3 = below 2; EPA's 1993 county map) and the radon test results on file for the county (laboratory test data 2008-2017: tests, media...
- **`radon_by_county`** — Radon facts for one US county without an address: EPA radon zone (with the note for counties renamed or created since 1993, and for Connecticut's planning regions the zones of the former counties their towns were in), and the radon test results on file (laboratory and state-program data; NY, PA a... Required: `state`, `county`.
- **`radon_state_summary`** — How many counties of a state are in EPA radon Zone 1, 2 and 3, and the counties with the highest median radon test result in CDC's laboratory data (2008-2017, counties with 20 or more tests). Required: `state`.
- **`fault_lines_near_address`** — USGS-mapped earthquake faults near a US street address: every mapped fault section within 5 miles, nearest first (name, section, distance in miles and feet, direction, age of the most recent movement from 'historic' (< 150 years) to 'undifferentiated Quaternary' (< 1.6 million years), slip rate a... Required: `address`.
- **`power_lines_near_address`** — High-voltage electric transmission lines (100 kV and above) near a US street address, from federal infrastructure data: every mapped line within 1 mile, nearest first, with distance in feet and miles, direction, voltage, owner as recorded, the two substations it connects and its status, plus coun... Required: `address`.
- **`tax_appeal_deadlines`** — Property tax appeal filing deadlines and the free / official filing route.
- **`zoning_lookup`** — Zoning district of a property in New York City, Chicago or Philadelphia, from the city's own zoning data: the district (e.g. Required: `address`, `place`.
- **`recent_sales`** — Recently sold properties (address, sale date and price only; no buyer or seller names) from official open data, the last 90 days each source has published: `area` = 'Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island', 'Cook' / 'Chicago' or 'Philadelphia'; optional 5-digit `zip_code`. Required: `area`.
- **`usda_eligibility_lookup`** — Is a US street address in a USDA Rural Development eligible area (the property-location test for USDA Single Family Housing Direct and Guaranteed loans, Section 502, and Multifamily Housing)? Required: `address`.
- **`census_tract_lookup`** — Census tract of a US street address with the designations lenders and tax-credit programs use: the 11-digit tract GEOID (2020 boundaries), the FFIEC 2026 tract income level (low / moderate / middle / upper, from the tract median family income as a percent of the metro or statewide nonmetro median... Required: `address`.
- **`opportunity_zone_lookup`** — Is a US street address in a designated Qualified Opportunity Zone? Required: `address`.
- **`county_loan_limits`** — FHFA conforming loan limit, FHA loan limit and VA county loan limit for one US county (any of the 3,144 counties in the 50 states and DC), for 1 to 4 unit homes, for the year in effect today, plus next year's once FHFA (late November) or HUD (December) has published it. Required: `state`, `county`.
- **`national_loan_limits`** — This year's national loan limit figures (FHFA conforming baseline and high-cost ceiling, HUD FHA floor and ceiling, for 1 to 4 units), next year's once announced, and each state's lowest and highest county limits.
- **`property_history_lookup`** — What has been recorded against a property, from the official parcel-keyed land records index, free. Required: `place`, `address`.
- **`surplus_funds_search`** — Search the surplus funds (excess proceeds) still on an official list: money left after a tax deed or foreclosure sale that the former owner or lienholders can claim. Required: `state`.
- **`surplus_funds_summary`** — Per county: how many surplus rows are on the official list, their total and the largest, the list's own date and the last refresh, the office and list URL, the statute, the claim rule and how to claim, the deadline note.
- **`tax_sale_search`** — Search properties still on an official tax sale / sheriff sale list. Required: `state`.
- **`tax_sale_summary`** — Per county: rows on the official tax sale list, the next and last sale dates, the total of the published amounts, the list's own date and the last refresh, the office and list URL, the statute, the cited bidding and redemption rules and how to bid, and whether HeritageDeed's title search covers t...
- **`property_tax_rate_by_county`** — Effective property tax rate for one US county (median real estate taxes paid / median home value, Census ACS 5-year), with the state and US rates, the county's rank in its state and nationally, and its neighbours. Required: `state`, `county`.
- **`property_tax_rates_by_state`** — Effective property tax rates of the 50 states and DC, ranked highest first (1 = highest), with median taxes and home values, the US rate, and the counties with the highest and lowest rates.
- **`property_tax_rate_by_zip`** — Effective property tax rate for a 5-digit ZIP code (Census ZIP Code Tabulation Area, ACS 5-year medians), with the US rate. Required: `zip_code`.
- **`property_watch_coverage`** — Where HeritageDeed Property Watch works and what it checks there.
- **`list_products`** — Every HeritageDeed product available through this server: the two reports (ordered with order_title_search) and each free lookup or calculator, with a one-line description and its tools.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/deedledger mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "deedledger": {
      "command": "npx",
      "args": ["-y", "@reneturcios/deedledger", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/deedledger
docker run --rm ghcr.io/cloudcorprecords/deedledger list_coverage '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
deedledger list_coverage '{}'
deedledger check_coverage '{"state":"test state","county":"test county"}'
deedledger --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `UPSTREAM_BASE_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://heritagedeed.com/mcp/public`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so deedledger sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `deedledger error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The kept captured surface is 42 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
