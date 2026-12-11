/**
 * deedledger core: a forwarding client for the hosted
 * MCP server at https://heritagedeed.com/mcp/public.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://heritagedeed.com/mcp/public
 * and may be replaced with the UPSTREAM_BASE_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `deedledger error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://heritagedeed.com/mcp/public";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/deedledger.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "name": "list_coverage",
    "description": "Where each HeritageDeed product works. Title search: the states and counties (with main cities) where a report\n    can be ordered, what it includes and does not, and the price. Also: the Environmental Records Report, flood zone and\n    Superfund lookups (any US address), the cities with building records, the places with property history, the\n    counties with surplus funds and tax sale lists, and the calculators' states. Call this before ordering if you are\n    unsure of the county; the list is live (new counties appear automatically).",
    "inputSchema": {
      "properties": {},
      "title": "list_coverageArguments",
      "type": "object"
    }
  },
  {
    "name": "check_coverage",
    "description": "Check whether a title search can be ordered for a county (or a borough / city such as Brooklyn, Tampa,\n    Houston). Returns the exact `state` and `county` values to pass to order_title_search. (The Environmental Records\n    Report and the flood / Superfund lookups work at any US address and need no coverage check.)",
    "inputSchema": {
      "properties": {
        "state": {
          "title": "State",
          "type": "string",
          "description": "The state argument for check_coverage. Type: string."
        },
        "county": {
          "title": "County",
          "type": "string",
          "description": "The county argument for check_coverage. Type: string."
        }
      },
      "required": [
        "state",
        "county"
      ],
      "title": "check_coverageArguments",
      "type": "object"
    }
  },
  {
    "name": "check_address",
    "description": "Check an address BEFORE ordering (takes a few seconds). For a title search (report_type 'current_owner', the\n    default) give `state` and `county`: it matches the address to a real parcel in the county's records. For\n    report_type 'environmental' only the address is needed: it is matched with the US Census geocoder (any US address).\n    status 'matched' = safe to order; 'not_found' = ask the user to correct the address; 'not_covered' = the county is\n    not covered; 'unavailable' = the county / Census service is down right now (a title search can still be ordered\n    and retries; an environmental order needs the geocoder, so try again later).",
    "inputSchema": {
      "properties": {
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for check_address. Type: string."
        },
        "state": {
          "default": "",
          "title": "State",
          "type": "string",
          "description": "The state argument for check_address. Type: string. Default: ."
        },
        "county": {
          "default": "",
          "title": "County",
          "type": "string",
          "description": "The county argument for check_address. Type: string. Default: ."
        },
        "report_type": {
          "default": "current_owner",
          "title": "Report Type",
          "type": "string",
          "description": "The report type argument for check_address. Type: string. Default: current_owner."
        }
      },
      "required": [
        "address"
      ],
      "title": "check_addressArguments",
      "type": "object"
    }
  },
  {
    "name": "get_sample_report",
    "description": "A real finished report to look at before ordering. report_type 'current_owner' (default): the title search for\n    350 Fifth Avenue, New York (Empire State Building). 'environmental': the Environmental Records Report for 300 Bond\n    Street, Brooklyn. Returns the page and the PDF.",
    "inputSchema": {
      "properties": {
        "report_type": {
          "default": "current_owner",
          "enum": [
            "current_owner",
            "environmental"
          ],
          "title": "Report Type",
          "type": "string",
          "description": "The report type argument for get_sample_report. Type: string. One of: current_owner, environmental. Default: current_owner."
        }
      },
      "title": "get_sample_reportArguments",
      "type": "object"
    }
  },
  {
    "name": "get_terms",
    "description": "Terms, privacy, refund policy and the legal boundary of every product (what a report or lookup is and is not).",
    "inputSchema": {
      "properties": {},
      "title": "get_termsArguments",
      "type": "object"
    }
  },
  {
    "name": "rest_api_info",
    "description": "How to use HeritageDeed's key-authenticated REST API (v1) instead of, or next to, this MCP server: base URL,\n        how to get a free API key, authentication, endpoints, the live list of report types you can order, limits,\n        signed webhooks, idempotency, batches (JSON or CSV) and the white-label PDF option. Use it when a developer\n        wants to integrate title searches (O&E reports), lien and encumbrance checks or environmental records reports\n        into their own software, or asks for an API key. This MCP server itself needs no key.",
    "inputSchema": {
      "properties": {},
      "title": "rest_api_infoArguments",
      "type": "object"
    }
  },
  {
    "name": "building_records_lookup",
    "description": "Building code violations and building permits on record with the city for one address, free, from the city's\n        own records (the same sources the title search report reads). `city`: chicago, philadelphia, cincinnati, mesa,\n        glendale-az (Glendale, Arizona), gilbert, buffalo or provo (list_coverage returns the current list). `address`:\n        street address starting with the house number, e.g. \"233 S Wacker Dr\"; the city is added when missing.\n\n        Returns counts over every record on file (total, open, severe, in court, balances due, active / expired permits)\n        and the most relevant violations and permits: the first 5 of each without an account (`gated: true`, `wall`\n        holds the true totals and `message` says how a person unlocks the rest on the page; the counts are complete).\n        Some cities publish only one of the two (Glendale: violations;\n        Gilbert, Provo: permits). status: 'ok'; 'not_found' (no parcel matches: ask the user to check the address);\n        'not_searched' (outside city limits: the message says why); 'unavailable' (the city's service did not answer:\n        not a 'no violations' answer; retry later).",
    "inputSchema": {
      "properties": {
        "city": {
          "title": "City",
          "type": "string",
          "description": "The city argument for building_records_lookup. Type: string."
        },
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for building_records_lookup. Type: string."
        }
      },
      "required": [
        "city",
        "address"
      ],
      "title": "building_records_lookupArguments",
      "type": "object"
    }
  },
  {
    "name": "title_insurance_premium",
    "description": "Title insurance premiums from the official rate schedule, free: Texas (TDI promulgated basic premium,\n        effective March 1, 2026), Florida (Rule 69O-186.003), Pennsylvania (TIRBOP manual, August 1, 2024) and\n        New York (TIRSA Seventh Revision, October 1, 2024, Zone 1 / Zone 2). `state`: TX, FL, PA or NY.\n        `owner_amount`: owner's policy amount, usually the price (0 for a refinance = loan policy only);\n        `loan_amount`: lender's policy amount (0 for cash). New York: `ny_county` (e.g. \"Erie\", \"Kings\", \"Brooklyn\")\n        or `ny_zone` (1 or 2; NYC and downstate are Zone 2, the default). Pennsylvania: `pa_homeowner` for the ALTA\n        Homeowner's Policy (+10%). Florida: `fl_prior_policy` = the seller's prior owner's policy amount when the\n        reissue rate applies.\n\n        Returns owner, loan and fee totals, every line with its rule, notes on what is excluded, the schedule's\n        regulator, manual and effective date, and the sources. An estimate: endorsements and settlement fees are extra.",
    "inputSchema": {
      "properties": {
        "state": {
          "title": "State",
          "type": "string",
          "description": "The state argument for title_insurance_premium. Type: string."
        },
        "owner_amount": {
          "default": 0,
          "title": "Owner Amount",
          "type": "number",
          "description": "The owner amount argument for title_insurance_premium. Type: number. Default: 0."
        },
        "loan_amount": {
          "default": 0,
          "title": "Loan Amount",
          "type": "number",
          "description": "The loan amount argument for title_insurance_premium. Type: number. Default: 0."
        },
        "ny_county": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Ny County",
          "description": "The ny county argument for title_insurance_premium. Default: None."
        },
        "ny_zone": {
          "anyOf": [
            {
              "type": "integer"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Ny Zone",
          "description": "The ny zone argument for title_insurance_premium. Default: None."
        },
        "pa_homeowner": {
          "default": false,
          "title": "Pa Homeowner",
          "type": "boolean",
          "description": "The pa homeowner argument for title_insurance_premium. Type: boolean. Default: False."
        },
        "fl_prior_policy": {
          "default": 0,
          "title": "Fl Prior Policy",
          "type": "number",
          "description": "The fl prior policy argument for title_insurance_premium. Type: number. Default: 0."
        }
      },
      "required": [
        "state"
      ],
      "title": "title_insurance_premiumArguments",
      "type": "object"
    }
  },
  {
    "name": "transfer_tax",
    "description": "Real estate transfer taxes on a sale, from the statutes and tax offices, free. `place`: nyc (all five\n        boroughs), ny (New York State outside NYC), fl (Florida outside Miami-Dade), philadelphia, chicago, cook (Cook\n        County outside Chicago), nc, sc, ar, tx or az (state or city names work too). `price`: the consideration in\n        dollars. `kind`: residential or other (NYC rates differ). `mortgage`: Florida only, the new mortgage amount\n        (adds note stamps and the intangible tax).\n\n        Returns each tax with its amount and who customarily pays (seller, buyer, negotiable), the total, flags for\n        what is not included (NYC supplemental tax, local municipal taxes), and the sources. An estimate, not tax advice.",
    "inputSchema": {
      "properties": {
        "place": {
          "title": "Place",
          "type": "string",
          "description": "The place argument for transfer_tax. Type: string."
        },
        "price": {
          "title": "Price",
          "type": "number",
          "description": "The price argument for transfer_tax. Type: number."
        },
        "kind": {
          "default": "residential",
          "title": "Kind",
          "type": "string",
          "description": "The kind argument for transfer_tax. Type: string. Default: residential."
        },
        "mortgage": {
          "default": 0,
          "title": "Mortgage",
          "type": "number",
          "description": "The mortgage argument for transfer_tax. Type: number. Default: 0."
        }
      },
      "required": [
        "place",
        "price"
      ],
      "title": "transfer_taxArguments",
      "type": "object"
    }
  },
  {
    "name": "seller_net_sheet",
    "description": "Seller net proceeds and the buyer's closing costs for a sale, free: Florida, Texas, New York City, New York\n        State outside NYC, Philadelphia. `place`: fl, tx, nyc, ny or philadelphia. `price`; `payoff` (the seller's\n        mortgage payoffs); `commission_pct` (total commission, e.g. 5.5); `loan_amount` (the buyer's new loan, for the\n        lender's policy and Florida mortgage taxes); `owner_policy_payer` seller or buyer (default: local custom,\n        seller in FL and TX, buyer in NY and Philadelphia); `seller_share_of_split_tax` 0 to 1 for taxes the contract\n        splits (Philadelphia, default 0.5); `ny_county` for the TIRSA zone outside NYC; `recording_pages` (FL and TX,\n        statutory fee) or `recording_amount` (NY, Philadelphia: entered); `other_seller_costs` (prorated taxes, HOA,\n        repairs); `fl_prior_policy` (Florida reissue rate).\n\n        Returns the seller's lines and total, the net to the seller, the buyer's lines and total, flags, and the sources\n        of every rate. An estimate, not a closing disclosure.",
    "inputSchema": {
      "properties": {
        "place": {
          "title": "Place",
          "type": "string",
          "description": "The place argument for seller_net_sheet. Type: string."
        },
        "price": {
          "title": "Price",
          "type": "number",
          "description": "The price argument for seller_net_sheet. Type: number."
        },
        "payoff": {
          "default": 0,
          "title": "Payoff",
          "type": "number",
          "description": "The payoff argument for seller_net_sheet. Type: number. Default: 0."
        },
        "commission_pct": {
          "default": 0,
          "title": "Commission Pct",
          "type": "number",
          "description": "The commission pct argument for seller_net_sheet. Type: number. Default: 0."
        },
        "loan_amount": {
          "default": 0,
          "title": "Loan Amount",
          "type": "number",
          "description": "The loan amount argument for seller_net_sheet. Type: number. Default: 0."
        },
        "owner_policy_payer": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Owner Policy Payer",
          "description": "The owner policy payer argument for seller_net_sheet. Default: None."
        },
        "seller_share_of_split_tax": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Seller Share Of Split Tax",
          "description": "The seller share of split tax argument for seller_net_sheet. Default: None."
        },
        "kind": {
          "default": "residential",
          "title": "Kind",
          "type": "string",
          "description": "The kind argument for seller_net_sheet. Type: string. Default: residential."
        },
        "ny_county": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Ny County",
          "description": "The ny county argument for seller_net_sheet. Default: None."
        },
        "recording_pages": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Recording Pages",
          "description": "The recording pages argument for seller_net_sheet. Default: None."
        },
        "recording_amount": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Recording Amount",
          "description": "The recording amount argument for seller_net_sheet. Default: None."
        },
        "other_seller_costs": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Other Seller Costs",
          "description": "The other seller costs argument for seller_net_sheet. Default: None."
        },
        "fl_prior_policy": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Fl Prior Policy",
          "description": "The fl prior policy argument for seller_net_sheet. Default: None."
        }
      },
      "required": [
        "place",
        "price"
      ],
      "title": "seller_net_sheetArguments",
      "type": "object"
    }
  },
  {
    "name": "nyc_landlord_lookup",
    "description": "NYC 'who is my landlord': the building's HPD Multiple Dwelling Registration by address. `borough` is one of\n        manhattan, brooklyn, queens, bronx, staten-island; `address` is the street address with house number (e.g. '2400\n        Davidson Ave'). Returns registration status (current or expired, end date), the registered owner (company name, or\n        initials for a person), head officer and officers (initials), managing agent company, HPD violation counts (open by\n        class A/B/C), the grantee on the newest ACRIS deed for comparison, and the HPD Online link with the full registration.\n        status 'not_registered' means HPD has no registration on file (not 'no owner').",
    "inputSchema": {
      "properties": {
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for nyc_landlord_lookup. Type: string."
        },
        "borough": {
          "title": "Borough",
          "type": "string",
          "description": "The borough argument for nyc_landlord_lookup. Type: string."
        }
      },
      "required": [
        "address",
        "borough"
      ],
      "title": "nyc_landlord_lookupArguments",
      "type": "object"
    }
  },
  {
    "name": "hoa_lookup",
    "description": "Which homeowners' association (HOA / POA / condo association) may govern an address, from the official state\n        registries: Texas (HOA management certificates filed with the state, matched by ZIP code and the subdivision words in the appraisal\n        district's legal description) and Utah (Department of Commerce HOA Registry, matched through the Utah County\n        subdivision name). `address`: full street address with city and state. `community` (optional): the subdivision or\n        community name, which ranks the candidates. Returns candidates with how each matched, the management certificate PDF\n        (Texas) or registration number, status, expiry and management company (Utah). Candidates only: the recorded\n        declaration (CC&Rs) on the lot decides. Other states: status 'unsupported' with guidance.",
    "inputSchema": {
      "properties": {
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for hoa_lookup. Type: string."
        },
        "community": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Community",
          "description": "The community argument for hoa_lookup. Default: None."
        }
      },
      "required": [
        "address"
      ],
      "title": "hoa_lookupArguments",
      "type": "object"
    }
  },
  {
    "name": "ucc_lien_search",
    "description": "UCC financing statements (and NYC federal tax lien notices) where a BUSINESS is the debtor. `name`: the debtor\n        business name as registered (e.g. 'Publix Super Markets, Inc.'). `where`: 'all' (default), 'FL' (Florida Secured\n        Transaction Registry, statewide), 'NYC' (ACRIS personal property records: fixture and co-op filings and federal tax\n        liens, four boroughs), 'CO' or 'CT' (state open data). Returns each filing's number, type, filing date, lapse date,\n        status, secured parties and, in NYC, the property. New York State (DOS), Texas, Illinois, Ohio, Arizona and\n        Pennsylvania are not searched automatically; `not_automated` gives each official search link and why. Refuses a\n        person's name.",
    "inputSchema": {
      "properties": {
        "name": {
          "title": "Name",
          "type": "string",
          "description": "The name argument for ucc_lien_search. Type: string."
        },
        "where": {
          "default": "all",
          "title": "Where",
          "type": "string",
          "description": "The where argument for ucc_lien_search. Type: string. Default: all."
        }
      },
      "required": [
        "name"
      ],
      "title": "ucc_lien_searchArguments",
      "type": "object"
    }
  },
  {
    "name": "superfund_sites_near_address",
    "description": "EPA Superfund sites near a US street address (50 states and DC), free. `address` = full street address with\n        house number, city and state.\n\n        Returns the National Priorities List (NPL) sites within 3 miles (name, EPA id, status: final / proposed /\n        deleted, listing and deletion dates, distance in miles and direction, EPA site page), how many active NPL sites\n        are within 1 and 3 miles, the number of other Superfund (SEMS) sites within 1 mile and of EPA-regulated\n        facilities within 0.5 mile, all measured from the address's geocoded point.\n\n        status 'invalid' = the address could not be matched (the message says why); 'unavailable' = EPA or the Census\n        address lookup did not answer (NOT a 'no sites' answer, retry later). Tell the user it is a records lookup, not a\n        Phase I Environmental Site Assessment. The full search (RCRA, tanks, brownfields, flood, wetlands, radon, map)\n        is the Environmental Records Report: order_title_search(address, report_type='environmental').",
    "inputSchema": {
      "properties": {
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for superfund_sites_near_address. Type: string."
        }
      },
      "required": [
        "address"
      ],
      "title": "superfund_sites_near_addressArguments",
      "type": "object"
    }
  },
  {
    "name": "superfund_sites_by_state",
    "description": "Every EPA Superfund National Priorities List (NPL) site in one state (50 states and DC), free: counts (final,\n        proposed, deleted, construction complete), a per-county breakdown, the state's rank, plus other EPA record counts\n        for the state (other Superfund/SEMS sites, leaking and registered underground storage tanks, brownfields, radon\n        zones). Data is EPA's, refreshed nightly; `measured` gives each source's date.\n\n        `state`: two-letter code or name. Optional filters: `county` (e.g. \"Middlesex\"), `status` ('final', 'proposed'\n        or 'deleted'). `limit` caps the site rows returned (1 to 500; counts always cover every site).",
    "inputSchema": {
      "properties": {
        "state": {
          "title": "State",
          "type": "string",
          "description": "The state argument for superfund_sites_by_state. Type: string."
        },
        "county": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "County",
          "description": "The county argument for superfund_sites_by_state. Default: None."
        },
        "status": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Status",
          "description": "The status argument for superfund_sites_by_state. Default: None."
        },
        "limit": {
          "default": 50,
          "title": "Limit",
          "type": "integer",
          "description": "The limit argument for superfund_sites_by_state. Type: integer. Default: 50."
        }
      },
      "required": [
        "state"
      ],
      "title": "superfund_sites_by_stateArguments",
      "type": "object"
    }
  },
  {
    "name": "superfund_states_summary",
    "description": "Superfund National Priorities List counts for every state and DC (final, proposed, deleted, construction\n        complete, rank by final sites) and the national totals, from EPA data refreshed nightly. No site rows: use\n        superfund_sites_by_state for one state's sites.",
    "inputSchema": {
      "properties": {},
      "title": "superfund_states_summaryArguments",
      "type": "object"
    }
  },
  {
    "name": "flood_zone_lookup",
    "description": "FEMA flood zone at a US street address (any of the 50 states or DC), free. `address` = full street address\n        with house number, city and state, e.g. \"1600 Pennsylvania Ave NW, Washington, DC 20500\".\n\n        Returns the zone (A/AE/V/VE = Special Flood Hazard Area, shaded X = 0.2% annual chance, X, D), a plain-language\n        label and explanation, whether federal rules require flood insurance for a federally backed mortgage, base flood\n        elevation where FEMA publishes one, and a FEMA Flood Map Service Center link for the official map panel.\n\n        status: 'ok'; 'invalid' (the address could not be matched: the message says why; ask the user to correct it);\n        'unavailable' (the flood map or the address lookup did not answer: the zone was NOT determined, this is never a\n        'no flood zone' answer; retry later); 'rate_limited'. Always tell the user this is a screening from FEMA's\n        layer, not an official flood zone determination (lenders use FEMA's Standard Flood Hazard Determination Form).",
    "inputSchema": {
      "properties": {
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for flood_zone_lookup. Type: string."
        }
      },
      "required": [
        "address"
      ],
      "title": "flood_zone_lookupArguments",
      "type": "object"
    }
  },
  {
    "name": "fair_market_rent_by_county",
    "description": "HUD Fair Market Rents (studio to 4 bedrooms, monthly) for one US county, for the current HUD fiscal year and\n        the previous one, which year is in effect, the 90-110% voucher payment standard range, whether the area is a\n        HUD-designated Small Area FMR metro, and the state and national medians.\n        `state`: two-letter code or name. `county`: name or FIPS (\"Harris\", \"Cook County\", \"17031\"). New England counties\n        list each HUD area with its towns.",
    "inputSchema": {
      "properties": {
        "state": {
          "title": "State",
          "type": "string",
          "description": "The state argument for fair_market_rent_by_county. Type: string."
        },
        "county": {
          "title": "County",
          "type": "string",
          "description": "The county argument for fair_market_rent_by_county. Type: string."
        }
      },
      "required": [
        "state",
        "county"
      ],
      "title": "fair_market_rent_by_countyArguments",
      "type": "object"
    }
  },
  {
    "name": "fair_market_rent_by_zip",
    "description": "HUD Small Area Fair Market Rents for a 5-digit ZIP code (studio to 4 bedrooms, current and previous HUD\n        fiscal year), with the 90-110% payment standard range and whether the metro is one of HUD's 65 designated Small\n        Area FMR areas (where housing agencies must use the ZIP figures). Non-metropolitan ZIP codes have none: use\n        fair_market_rent_by_county for those.",
    "inputSchema": {
      "properties": {
        "zip_code": {
          "title": "Zip Code",
          "type": "string",
          "description": "The zip code argument for fair_market_rent_by_zip. Type: string."
        }
      },
      "required": [
        "zip_code"
      ],
      "title": "fair_market_rent_by_zipArguments",
      "type": "object"
    }
  },
  {
    "name": "radon_lookup",
    "description": "Radon for a US street address or a 5-digit ZIP code: the county's EPA radon zone (Zone 1 = predicted average\n        indoor screening level above 4 pCi/L, Zone 2 = 2-4, Zone 3 = below 2; EPA's 1993 county map) and the radon test\n        results on file for the county (laboratory test data 2008-2017: tests, median pCi/L, percent at or above\n        4 pCi/L; CDC state-program data for the latest year reported; New York DOH, Pennsylvania DEP and Tennessee DOH\n        state data). A ZIP code returns every county its Census ZIP Code Tabulation Area overlaps, by land share, and in\n        Pennsylvania the DEP results for the ZIP itself. Give `address` (house number, street, city, state) OR `zip_code`.\n        Returns the county page URL. Not a radon measurement of any building.",
    "inputSchema": {
      "properties": {
        "address": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Address",
          "description": "The address argument for radon_lookup. Default: None."
        },
        "zip_code": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Zip Code",
          "description": "The zip code argument for radon_lookup. Default: None."
        }
      },
      "title": "radon_lookupArguments",
      "type": "object"
    }
  },
  {
    "name": "radon_by_county",
    "description": "Radon facts for one US county without an address: EPA radon zone (with the note for counties renamed or created\n        since 1993, and for Connecticut's planning regions the zones of the former counties their towns were in), and the\n        radon test results on file (laboratory and state-program data; NY, PA and TN state data, with PA results by ZIP\n        code and NY results by town). `state` is the two-letter code, `county` the county name ('Adams', 'Baltimore city',\n        'Capitol Planning Region'). Returns the county page URL.",
    "inputSchema": {
      "properties": {
        "state": {
          "title": "State",
          "type": "string",
          "description": "The state argument for radon_by_county. Type: string."
        },
        "county": {
          "title": "County",
          "type": "string",
          "description": "The county argument for radon_by_county. Type: string."
        }
      },
      "required": [
        "state",
        "county"
      ],
      "title": "radon_by_countyArguments",
      "type": "object"
    }
  },
  {
    "name": "radon_state_summary",
    "description": "How many counties of a state are in EPA radon Zone 1, 2 and 3, and the counties with the highest median radon\n        test result in CDC's laboratory data (2008-2017, counties with 20 or more tests). `state` is the two-letter code.\n        Returns the state page URL and the national counts.",
    "inputSchema": {
      "properties": {
        "state": {
          "title": "State",
          "type": "string",
          "description": "The state argument for radon_state_summary. Type: string."
        }
      },
      "required": [
        "state"
      ],
      "title": "radon_state_summaryArguments",
      "type": "object"
    }
  },
  {
    "name": "fault_lines_near_address",
    "description": "USGS-mapped earthquake faults near a US street address: every mapped fault section within 5 miles, nearest\n        first (name, section, distance in miles and feet, direction, age of the most recent movement from 'historic'\n        (< 150 years) to 'undifferentiated Quaternary' (< 1.6 million years), slip rate and sense, mapping scale, USGS\n        report link), or the nearest mapped fault within 100 miles; plus the USGS 2014 seismic hazard map value (peak\n        ground acceleration with a 2% chance of exceedance in 50 years, %g). Takes a few seconds. Returns the tool page\n        URL. Mapped faults only: not a geotechnical or fault-rupture assessment.",
    "inputSchema": {
      "properties": {
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for fault_lines_near_address. Type: string."
        }
      },
      "required": [
        "address"
      ],
      "title": "fault_lines_near_addressArguments",
      "type": "object"
    }
  },
  {
    "name": "power_lines_near_address",
    "description": "High-voltage electric transmission lines (100 kV and above) near a US street address, from federal infrastructure\n        data: every mapped line within 1 mile, nearest first, with distance in feet and miles, direction, voltage,\n        owner as recorded, the two substations it connects and its status, plus counts within 500 ft, 1/4, 1/2 and 1\n        mile. Local distribution lines on street poles are NOT in the data. Returns the tool page URL.",
    "inputSchema": {
      "properties": {
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for power_lines_near_address. Type: string."
        }
      },
      "required": [
        "address"
      ],
      "title": "power_lines_near_addressArguments",
      "type": "object"
    }
  },
  {
    "name": "tax_appeal_deadlines",
    "description": "Property tax appeal filing deadlines and the free / official filing route. `place`: 'cook' (Cook County,\n        Illinois: the Assessor's live township calendar with each township's last file date and Board of Review window),\n        'nyc' (Tax Commission: March 1 for tax classes 2-4, March 15 for class 1) or 'philadelphia' (Board of Revision of\n        Taxes: first Monday of October). Optional `township` narrows Cook to one township (e.g. 'Berwyn', 'Lake View').",
    "inputSchema": {
      "properties": {
        "place": {
          "default": "",
          "title": "Place",
          "type": "string",
          "description": "The place argument for tax_appeal_deadlines. Type: string. Default: ."
        },
        "township": {
          "default": "",
          "title": "Township",
          "type": "string",
          "description": "The township argument for tax_appeal_deadlines. Type: string. Default: ."
        }
      },
      "title": "tax_appeal_deadlinesArguments",
      "type": "object"
    }
  },
  {
    "name": "zoning_lookup",
    "description": "Zoning district of a property in New York City, Chicago or Philadelphia, from the city's own zoning data: the\n        district (e.g. R6B, DC-16, RM-1), commercial overlays / overlay districts, special or planned development\n        districts, and links to the city's zoning text. `place`: an NYC borough ('Manhattan', 'Brooklyn', 'Queens',\n        'Bronx', 'Staten Island'; 'nyc' works when the address names its borough or ZIP), 'chicago' or 'philadelphia'.\n        Not an official zoning determination.",
    "inputSchema": {
      "properties": {
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for zoning_lookup. Type: string."
        },
        "place": {
          "title": "Place",
          "type": "string",
          "description": "The place argument for zoning_lookup. Type: string."
        }
      },
      "required": [
        "address",
        "place"
      ],
      "title": "zoning_lookupArguments",
      "type": "object"
    }
  },
  {
    "name": "recent_sales",
    "description": "Recently sold properties (address, sale date and price only; no buyer or seller names) from official open\n        data, the last 90 days each source has published: `area` = 'Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten\n        Island', 'Cook' / 'Chicago' or 'Philadelphia'; optional 5-digit `zip_code`. Includes the median price, counts by\n        ZIP and the date the data runs through (NYC and Cook publish with a lag).",
    "inputSchema": {
      "properties": {
        "area": {
          "title": "Area",
          "type": "string",
          "description": "The area argument for recent_sales. Type: string."
        },
        "zip_code": {
          "default": "",
          "title": "Zip Code",
          "type": "string",
          "description": "The zip code argument for recent_sales. Type: string. Default: ."
        },
        "page": {
          "default": 1,
          "title": "Page",
          "type": "integer",
          "description": "The page argument for recent_sales. Type: integer. Default: 1."
        }
      },
      "required": [
        "area"
      ],
      "title": "recent_salesArguments",
      "type": "object"
    }
  },
  {
    "name": "usda_eligibility_lookup",
    "description": "Is a US street address in a USDA Rural Development eligible area (the property-location test for USDA Single\n        Family Housing Direct and Guaranteed loans, Section 502, and Multifamily Housing)? Give a full street address with\n        city and state. Locates the address, then checks the point against USDA's official\n        ineligible-area map layer (the one USDA's own Property Eligibility map uses). Returns eligible true/false, the\n        matched address and county. NOT an official USDA determination (Rural Development decides on a complete\n        application) and location only: household income limits (USDA income tool linked in the answer), credit and loan\n        approval are separate. status 'not_determined' means USDA's map service did not answer: never read it as yes or no.",
    "inputSchema": {
      "properties": {
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for usda_eligibility_lookup. Type: string."
        }
      },
      "required": [
        "address"
      ],
      "title": "usda_eligibility_lookupArguments",
      "type": "object"
    }
  },
  {
    "name": "census_tract_lookup",
    "description": "Census tract of a US street address with the designations lenders and tax-credit programs use: the 11-digit\n        tract GEOID (2020 boundaries), the FFIEC 2026 tract income level (low / moderate / middle / upper, from the tract\n        median family income as a percent of the metro or statewide nonmetro median; low and moderate = LMI tract for\n        CRA), HUD Qualified Census Tract status for 2026 and 2027, HUD Difficult Development Area status (by ZIP Code\n        Tabulation Area in metro areas, by county outside them), and Opportunity Zone status. Read from the official lists;\n        a point near a tract boundary can fall in the neighbouring tract, so confirm with the agency before relying on it.",
    "inputSchema": {
      "properties": {
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for census_tract_lookup. Type: string."
        }
      },
      "required": [
        "address"
      ],
      "title": "census_tract_lookupArguments",
      "type": "object"
    }
  },
  {
    "name": "opportunity_zone_lookup",
    "description": "Is a US street address in a designated Qualified Opportunity Zone? Checks the address's 2010 census tract (the\n        boundaries the designated zones keep) against the official list (IRS Notice 2018-48 and Notice 2019-42, 8,764\n        tracts; designations end December 31, 2028, Puerto Rico's December 31, 2027), and its 2020 tract against the Rev.\n        Proc. 2026-14 list of tracts ELIGIBLE FOR NOMINATION as 2027 zones (eligible is not designated: governors nominate,\n        Treasury designates, new zones run January 1, 2027 to December 31, 2036). designated null = the 2010 tract service\n        did not answer (not a no). Not tax advice.",
    "inputSchema": {
      "properties": {
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for opportunity_zone_lookup. Type: string."
        }
      },
      "required": [
        "address"
      ],
      "title": "opportunity_zone_lookupArguments",
      "type": "object"
    }
  },
  {
    "name": "county_loan_limits",
    "description": "FHFA conforming loan limit, FHA loan limit and VA county loan limit for one US county (any of the 3,144\n        counties in the 50 states and DC), for 1 to 4 unit homes, for the year in effect today, plus next year's once\n        FHFA (late November) or HUD (December) has published it.\n        `state`: two-letter code or name (\"TX\", \"Texas\"). `county`: name or FIPS (\"Harris\", \"Harris County\", \"48201\",\n        \"St. Louis city\", \"Orleans Parish\"). Returns the limits, whether the county is high-cost, HUD's area and median\n        price behind the FHA limit, the state range, the page URL and sources.",
    "inputSchema": {
      "properties": {
        "state": {
          "title": "State",
          "type": "string",
          "description": "The state argument for county_loan_limits. Type: string."
        },
        "county": {
          "title": "County",
          "type": "string",
          "description": "The county argument for county_loan_limits. Type: string."
        }
      },
      "required": [
        "state",
        "county"
      ],
      "title": "county_loan_limitsArguments",
      "type": "object"
    }
  },
  {
    "name": "national_loan_limits",
    "description": "This year's national loan limit figures (FHFA conforming baseline and high-cost ceiling, HUD FHA floor and\n        ceiling, for 1 to 4 units), next year's once announced, and each state's lowest and highest county limits.\n        Use county_loan_limits for one county.",
    "inputSchema": {
      "properties": {},
      "title": "national_loan_limitsArguments",
      "type": "object"
    }
  },
  {
    "name": "property_history_lookup",
    "description": "What has been recorded against a property, from the official parcel-keyed land records index, free.\n        `place`: manhattan, brooklyn, queens, bronx, staten-island, philadelphia, cook (Cook County IL, Chicago),\n        hamilton (Hamilton County OH, Cincinnati) or utah (Utah County UT, Provo/Orem); county or city names work too.\n        `address`: street address starting with the house number; in Hamilton and Utah counties add the city after a\n        comma (e.g. \"851 W 300 S, Orem\"), since street addresses repeat between towns.\n\n        Returns counts of recorded documents by kind (transfers, mortgages, releases, other) and by year, document\n        types, the first and latest recorded event, the transfers with date, type and recorded consideration (the\n        first 5 without an account: `gated: true`, `wall.total` is the true count, `message` says how to unlock the rest), the\n        parcel id and index searched, and building record counts where available. People's names are masked to\n        initials; businesses and public bodies are shown as recorded. It does NOT say which mortgage is open or\n        released (that matching is the title search report). status: 'ok', 'not_found' (no parcel matched),\n        'ambiguous' (several parcels: the message lists them), 'unavailable' (the county did not answer: not 'nothing\n        recorded'; retry later), 'invalid'.",
    "inputSchema": {
      "properties": {
        "place": {
          "title": "Place",
          "type": "string",
          "description": "The place argument for property_history_lookup. Type: string."
        },
        "address": {
          "title": "Address",
          "type": "string",
          "description": "The address argument for property_history_lookup. Type: string."
        }
      },
      "required": [
        "place",
        "address"
      ],
      "title": "property_history_lookupArguments",
      "type": "object"
    }
  },
  {
    "name": "surplus_funds_search",
    "description": "Search the surplus funds (excess proceeds) still on an official list: money left after a tax deed or\n        foreclosure sale that the former owner or lienholders can claim. `state`: two-letter code or name;\n        `county`: optional county name (e.g. \"Duval\"); `min_amount`: optional floor in dollars; `sort`: amount_desc,\n        amount_asc, deadline_asc, deadline_desc or sale_date_desc; `page_number` from 1, `per_page` 1 to 100.\n\n        Each row: case or certificate number, parcel id, property address, former owner (people as initials, businesses\n        as recorded), sale type and date, amount as published, claim deadline and its basis, and the official list URL.\n        Amounts are as the office published them; claims, deadlines and eligibility are decided by that office (the\n        county page and surplus_funds_summary give the statute and how to claim). list_coverage lists covered counties.\n\n        Free preview: this tool returns the first 10 rows of each county's list (page_number above 1 is empty) with the\n        county's true `total_rows`; the full list and the CSV need HeritageDeed Pro ($39 a month) on the county\n        page (the `message` field says so). Summaries are complete.",
    "inputSchema": {
      "properties": {
        "state": {
          "title": "State",
          "type": "string",
          "description": "The state argument for surplus_funds_search. Type: string."
        },
        "county": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "County",
          "description": "The county argument for surplus_funds_search. Default: None."
        },
        "min_amount": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Min Amount",
          "description": "The min amount argument for surplus_funds_search. Default: None."
        },
        "sort": {
          "default": "amount_desc",
          "title": "Sort",
          "type": "string",
          "description": "The sort argument for surplus_funds_search. Type: string. Default: amount_desc."
        },
        "page_number": {
          "default": 1,
          "title": "Page Number",
          "type": "integer",
          "description": "The page number argument for surplus_funds_search. Type: integer. Default: 1."
        },
        "per_page": {
          "default": 25,
          "title": "Per Page",
          "type": "integer",
          "description": "The per page argument for surplus_funds_search. Type: integer. Default: 25."
        }
      },
      "required": [
        "state"
      ],
      "title": "surplus_funds_searchArguments",
      "type": "object"
    }
  },
  {
    "name": "surplus_funds_summary",
    "description": "Per county: how many surplus rows are on the official list, their total and the largest, the list's own\n        date and the last refresh, the office and list URL, the statute, the claim rule and how to claim, the deadline\n        note. Optional `state` (code or name) narrows it. Use before surplus_funds_search to see what is covered.",
    "inputSchema": {
      "properties": {
        "state": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "State",
          "description": "The state argument for surplus_funds_summary. Default: None."
        }
      },
      "title": "surplus_funds_summaryArguments",
      "type": "object"
    }
  },
  {
    "name": "tax_sale_search",
    "description": "Search properties still on an official tax sale / sheriff sale list. `state`: two-letter code or name;\n        `county`: optional county name (e.g. \"Horry\"; New York City boroughs by county: \"Kings\" for Brooklyn);\n        `sort`: sale_date_asc, sale_date_desc, amount_desc or amount_asc; `page_number` from 1, `per_page` 1 to 100.\n\n        Each row: case or certificate number, parcel id, property address, owner (people as initials, businesses as\n        recorded), sale type and date, the amount as the office labels it (opening bid, judgment, taxes due; some lists\n        publish none), appraised value where given, status and the official list URL. Rows leave the list when the\n        office removes them (paid, redeemed, sold, cancelled). Before bidding, a title search on the parcel shows the\n        other liens and mortgages of record: order_title_search where the county is covered.\n\n        Free preview: this tool returns the first 10 rows of each county's list (page_number above 1 is empty) with the\n        county's true `total_rows`; the full list and the CSV need HeritageDeed Pro ($39 a month) on the county\n        page (the `message` field says so). Summaries are complete.",
    "inputSchema": {
      "properties": {
        "state": {
          "title": "State",
          "type": "string",
          "description": "The state argument for tax_sale_search. Type: string."
        },
        "county": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "County",
          "description": "The county argument for tax_sale_search. Default: None."
        },
        "sort": {
          "default": "sale_date_asc",
          "title": "Sort",
          "type": "string",
          "description": "The sort argument for tax_sale_search. Type: string. Default: sale_date_asc."
        },
        "page_number": {
          "default": 1,
          "title": "Page Number",
          "type": "integer",
          "description": "The page number argument for tax_sale_search. Type: integer. Default: 1."
        },
        "per_page": {
          "default": 25,
          "title": "Per Page",
          "type": "integer",
          "description": "The per page argument for tax_sale_search. Type: integer. Default: 25."
        }
      },
      "required": [
        "state"
      ],
      "title": "tax_sale_searchArguments",
      "type": "object"
    }
  },
  {
    "name": "tax_sale_summary",
    "description": "Per county: rows on the official tax sale list, the next and last sale dates, the total of the published\n        amounts, the list's own date and the last refresh, the office and list URL, the statute, the cited bidding and\n        redemption rules and how to bid, and whether HeritageDeed's title search covers the county. Optional `state`\n        (code or name) narrows it.",
    "inputSchema": {
      "properties": {
        "state": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "State",
          "description": "The state argument for tax_sale_summary. Default: None."
        }
      },
      "title": "tax_sale_summaryArguments",
      "type": "object"
    }
  },
  {
    "name": "property_tax_rate_by_county",
    "description": "Effective property tax rate for one US county (median real estate taxes paid / median home value, Census ACS\n        5-year), with the state and US rates, the county's rank in its state and nationally, and its neighbours.\n        `state`: two-letter code or name. `county`: name or FIPS (\"Harris\", \"Essex County\", \"34013\").",
    "inputSchema": {
      "properties": {
        "state": {
          "title": "State",
          "type": "string",
          "description": "The state argument for property_tax_rate_by_county. Type: string."
        },
        "county": {
          "title": "County",
          "type": "string",
          "description": "The county argument for property_tax_rate_by_county. Type: string."
        }
      },
      "required": [
        "state",
        "county"
      ],
      "title": "property_tax_rate_by_countyArguments",
      "type": "object"
    }
  },
  {
    "name": "property_tax_rates_by_state",
    "description": "Effective property tax rates of the 50 states and DC, ranked highest first (1 = highest), with median taxes\n        and home values, the US rate, and the counties with the highest and lowest rates. Census ACS 5-year data.",
    "inputSchema": {
      "properties": {},
      "title": "property_tax_rates_by_stateArguments",
      "type": "object"
    }
  },
  {
    "name": "property_tax_rate_by_zip",
    "description": "Effective property tax rate for a 5-digit ZIP code (Census ZIP Code Tabulation Area, ACS 5-year medians), with\n        the US rate. Pass `home_value` for a rough estimate of the yearly tax at that rate (an illustration, not a bill).\n        `small_sample` flags ZIP codes with under 200 owner-occupied homes (wide margin of error).",
    "inputSchema": {
      "properties": {
        "zip_code": {
          "title": "Zip Code",
          "type": "string",
          "description": "The zip code argument for property_tax_rate_by_zip. Type: string."
        },
        "home_value": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Home Value",
          "description": "The home value argument for property_tax_rate_by_zip. Default: None."
        }
      },
      "required": [
        "zip_code"
      ],
      "title": "property_tax_rate_by_zipArguments",
      "type": "object"
    }
  },
  {
    "name": "property_watch_coverage",
    "description": "Where HeritageDeed Property Watch works and what it checks there. With no arguments: every covered county\n        (state code, county, whether recorded documents are watched by parcel). With `state` (two-letter code) and\n        `county` (e.g. 'Cook', 'Kings' or 'Brooklyn'): that county's checks (records, owner of record, building\n        violations, tax sale / surplus lists, federal courts), each with its official source and cadence, plus the\n        county recording office's own fraud alert service when it has one (`free` is true only where the office says\n        so; recommend it too: it is official).",
    "inputSchema": {
      "properties": {
        "state": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "State",
          "description": "The state argument for property_watch_coverage. Default: None."
        },
        "county": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "County",
          "description": "The county argument for property_watch_coverage. Default: None."
        }
      },
      "title": "property_watch_coverageArguments",
      "type": "object"
    }
  },
  {
    "name": "list_products",
    "description": "Every HeritageDeed product available through this server: the two reports (ordered with order_title_search)\n    and each free lookup or calculator, with a one-line description and its tools.",
    "inputSchema": {
      "properties": {},
      "title": "list_productsArguments",
      "type": "object"
    }
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

/** Spec hardening: drop flow-shaped keys a kept tool does not declare. */
function stripFlowKeys(name: string, args: ToolArgs): ToolArgs {
  const tool = TOOL_DEFS.find((t) => t.name === name);
  const props = ((tool?.inputSchema as { properties?: Record<string, unknown> } | undefined)?.properties) ?? {};
  const out: ToolArgs = { ...args };
  for (const k of ["answers", "consent", "confirmation", "confirmation_token", "answer", "token"]) {
    if (!(k in props)) delete out[k];
  }
  return out;
}

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `deedledger error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class DeedledgerClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).UPSTREAM_BASE_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "deedledger", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: stripFlowKeys(name, args ?? {}) },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): DeedledgerClient {
  return new DeedledgerClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new DeedledgerClient(deps).callTool(name, args);
}
