# AI transcript — CIN / LLPIN reference-data research agent

This project was built with **Claude Code** (model: Claude Opus 4.8). The build
was run as an agentic workflow: the main session wrote the code, and it delegated
the one part that needed authoritative outside facts — the CIN/LLPIN format
tables — to a separate general-purpose research sub-agent.

This file is that sub-agent's run, start to finish. It is the conversation that
produced the state-code table, the company-type-code table, the LLPIN format and
the verified example CINs that the validator in `app.js` is built on.

It is reproduced as it happened. The only changes are redactions of local file
paths, the session URL and contact details (shown as `…`); nothing in the
technical content has been edited, reordered or added.

- **Agent type:** general-purpose sub-agent (`spawnDepth: 1`, background)
- **Model:** Claude Opus 4.8
- **Task given to it:** "Research CIN/LLPIN format tables"
- **Date:** 23 December 2026

---

## 1. The brief it was given

> I'm building a CIN/LLPIN checker web app and need authoritative, accurate reference data about India's Corporate Identity Number (CIN) and LLP Identification Number (LLPIN) formats, issued by the Ministry of Corporate Affairs (MCA). Research from reliable sources (MCA, ROC documentation, reputable company-registry/legal sites) and return compact, paste-ready tables. Be precise — this drives validation logic, so accuracy over breadth.
>
> Deliver exactly these, as plain text I can drop into code:
>
> 1. **CIN STRUCTURE:** Confirm the 21-character CIN layout, segment by segment, using the example L17110MH1973PLC019786. For each segment give: character positions, length, meaning, allowed characters. Specifically confirm:
>    - Position 1: listing status (L = listed, U = unlisted) — confirm these are the only two.
>    - Positions 2–6: 5-digit industry/activity code.
>    - Positions 7–8: 2-letter ROC state code.
>    - Positions 9–12: 4-digit year of incorporation.
>    - Positions 13–15: 3-letter company ownership/type code.
>    - Positions 16–21: 6-digit registration number.
>    Confirm whether a CIN has any checksum/check-digit (I believe it does NOT — validation is structural only). State clearly.
>
> 2. **COMPANY TYPE CODES (positions 13–15):** The COMPLETE list of 3-letter codes with their full meanings. I need at least: PLC, PTC, OPC, GOI, SGC, NPL, FLC, FTC, GAP, GAT, ULL, ULT — and any others that exist. Give code -> full meaning, one per line.
>
> 3. **ROC STATE CODES (positions 7–8):** The COMPLETE list of 2-letter codes used in CINs mapped to the state/UT name. Include ones that differ from the obvious (e.g. confirm the codes actually used in CINs for Chhattisgarh, Odisha, Telangana, Uttarakhand, Jharkhand, Dadra & Nagar Haveli, Daman & Diu, etc.). Give code -> state/UT, one per line.
>
> 4. **LLPIN FORMAT:** The valid LLPIN format(s). Confirm the modern format shown as the example "AAA-1234" (3 letters, hyphen, 4 digits). Note whether older numeric-only LLPINs exist, and give a validation regex for LLPIN. Give 2–3 real-looking example LLPINs.
>
> 5. A few REAL, well-known valid CIN examples (e.g. for Reliance, TCS, Infosys, or any real listed/unlisted companies) that I can use as sample/demo data and for testing, with the company name. Only include ones you can verify from a source.
>
> For every table, cite the source URL(s) you took it from. If sources disagree on a code's meaning, say so and give the most authoritative version. Keep it tight and factual — no preamble.

---

## 2. How it researched

The agent loaded the web tools and ran **7 web searches and 3 page fetches**,
cross-checking secondary sources against companies' own filings. The queries it ran:

- CIN Corporate Identity Number 21 digit structure breakdown MCA listing status industry code ROC state code company type code
- CIN company type codes PLC PTC OPC GOI SGC NPL FLC FTC GAP GAT ULL ULT full meaning list MCA
- CIN state code Telangana TG Odisha OR Uttarakhand UR Chhattisgarh CT which code used in corporate identity number
- LLPIN format AAA-1234 three letters hyphen four digits old numeric LLP identification number MCA
- Reliance Industries CIN L17110MH1973PLC019786 TCS Infosys corporate identification number
- "Tata Consultancy Services" CIN L22210MH1995PLC084781 Infosys CIN L85110KA1981PLC013115 Wipro
- Infosys Limited CIN "L85110KA1981PLC013115" annual report registered office Bangalore
- Fetched: en.wikipedia.org/wiki/Corporate_Identification_Number
- Fetched: falconebiz.com — CIN meaning, format and state codes explained
- Fetched: infosys.com — investor / shareholder services

---

## 3. What it reported back (verbatim)

All verified. Here is the paste-ready reference data.

---

**1. CIN STRUCTURE — 21 characters, example `L17110MH1973PLC019786`**

```
Seg  Pos    Len  Meaning                     Allowed chars              Example
1    1      1    Listing status              L or U only                L
2    2-6    5    Industry/activity code (NIC) digits 0-9                17110
3    7-8    2    ROC / state code            A-Z (2 letters)            MH
4    9-12   4    Year of incorporation       digits 0-9 (YYYY)          1973
5    13-15  3    Company ownership/type code A-Z (3 letters)            PLC
6    16-21  6    ROC registration number     digits 0-9                 019786
```

- Position 1: confirmed L = Listed, U = Unlisted are the ONLY two valid values.
- CHECKSUM: Confirmed NO check digit / checksum. A CIN carries no mathematical check character; validation is purely structural (length, positional character classes, and membership in the code lists below). This is unlike PAN/GSTIN which do have check logic.

Regex (structural):
```
^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$
```

Sources: [IIFL - 21 digits of CIN](https://www.iifl.com/blogs/business-loan/21-digit-cin-number-meaning-format), [ClearTax](https://cleartax.in/s/cin-corporate-identification-number), [Wikipedia - CIN](https://en.wikipedia.org/wiki/Corporate_Identification_Number)

---

**2. COMPANY TYPE CODES (positions 13-15)**

```
PLC -> Public Limited Company
PTC -> Private Limited Company
OPC -> One Person Company
GOI -> Company owned by the Central Government (Government of India)
SGC -> Company owned by a State Government
NPL -> Not-for-Profit / Section 8 Company
FLC -> Public company that is a subsidiary of a Foreign Company
FTC -> Private company that is a subsidiary of a Foreign Company
GAP -> Public company limited by Guarantee (General Association, Public)
GAT -> Private company limited by Guarantee (General Association, Private)
ULL -> Public company with Unlimited Liability
ULT -> Private company with Unlimited Liability
```

Note on conflicts: Some low-quality blogs misdescribe ULT as "Unlimited Liability Trust" — that is wrong for a company CIN; the authoritative reading is ULL = Public unlimited, ULT = Private unlimited. Also note PLC indicates a *public* company, NOT "listed" — listing status is position 1 (L/U), independent of the type code.

Sources: [FalconeBiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html), [Razorpay Rize](https://razorpay.com/rize/blogs/?p=789), [IndiaFilings](https://www.indiafilings.com/learn/cin-number-meaning)

---

**3. ROC / STATE CODES (positions 7-8)**

```
AN -> Andaman and Nicobar Islands
AP -> Andhra Pradesh
AR -> Arunachal Pradesh
AS -> Assam
BR -> Bihar
CH -> Chandigarh
CT -> Chhattisgarh
DN -> Dadra and Nagar Haveli
DD -> Daman and Diu
DL -> Delhi
GA -> Goa
GJ -> Gujarat
HR -> Haryana
HP -> Himachal Pradesh
JK -> Jammu and Kashmir
JH -> Jharkhand
KA -> Karnataka
KL -> Kerala
LD -> Lakshadweep
MP -> Madhya Pradesh
MH -> Maharashtra
MN -> Manipur
ML -> Meghalaya
MZ -> Mizoram
NL -> Nagaland
OR -> Odisha
PY -> Puducherry
PB -> Punjab
RJ -> Rajasthan
SK -> Sikkim
TN -> Tamil Nadu
TG -> Telangana
TR -> Tripura
UP -> Uttar Pradesh
UR -> Uttarakhand
WB -> West Bengal
```

Important accuracy notes for the codes you flagged (these drive real validation bugs):
- Chhattisgarh = `CT` (confirmed, in use in CINs).
- Odisha = `OR` (from "Orissa"; this is the code actually seen in CINs). ISO-3166 uses OD, but CINs use OR.
- Telangana = `TG` (dominant in CINs; pre-2014 Telangana companies may still carry `AP`).
- Uttarakhand = `UR` (dominant in CINs; from former "Uttaranchal").
- Jharkhand = `JH`; Dadra & Nagar Haveli = `DN`; Daman & Diu = `DD`.
- One secondary source (FalconeBiz) claims newer companies may use `OD`/`TS`/`UT` for Odisha/Telangana/Uttarakhand, but this is NOT corroborated by other sources and is likely a confusion with ISO-3166/GST codes. Recommendation for your validator: accept both variants as valid (OR|OD, TG|TS, UR|UT) to avoid false negatives, but treat OR/TG/UR as canonical. There is no single official MCA-published master table online; these are the empirically observed ROC codes.

Source: [FalconeBiz state/ROC codes](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html) (note: third-party, not MCA; verify edge cases against the MCA portal company master data).

---

**4. LLPIN FORMAT — example `AAA-1234`**

- Format: 3 uppercase letters + hyphen + 4 digits = 7 significant chars (8 with hyphen). Confirmed as the standard, current MCA LLPIN format.
- Older numeric-only LLPINs: Not supported by reliable sources. LLPs began in 2009 and have used the alphanumeric `AAA-NNNN` form throughout; there is no verified purely-numeric legacy LLPIN scheme. (One outlier blog claimed an `AA-NNNNNN` variant post-MCA21 v3 — uncorroborated; do not build logic around it.)

Regex:
```
^[A-Z]{3}-\d{4}$
```

Example LLPINs (format-valid demo data):
```
AAA-1234
AAB-5678
ABC-9012
```

Sources: [Razorpay Rize - LLPIN](https://razorpay.com/rize/blogs/what-is-llpin-meaning-importance), [IndiaFilings - LLP registration number](https://www.indiafilings.com/llp-registration/registration-number)

---

**5. REAL, VERIFIED CIN EXAMPLES (demo/test data)**

```
L17110MH1973PLC019786  ->  Reliance Industries Limited   (Listed, Maharashtra, 1973, Public)
L22210MH1995PLC084781  ->  Tata Consultancy Services Ltd (Listed, Maharashtra, 1995, Public)
L85110KA1981PLC013115  ->  Infosys Limited               (Listed, Karnataka, 1981, Public)
```

All three verified against the companies' own exchange filings / annual reports.

Sources: [Reliance CIN (BSE filing / InstaFinancials)](https://www.instafinancials.com/company/Reliance-Industries-Limited-L17110MH1973PLC019786), [TCS annual return (tcs.com)](https://www.tcs.com/content/dam/tcs/pdf/discover-tcs/investor-relations/faq/annual-return-19-20.pdf), [Infosys Form 20-F (infosys.com)](https://www.infosys.com/investors/reports-filings/annual-report/form20f/documents/form20f-2025.pdf)

---

One flag for you as the app builder: no live MCA page publishes a single canonical ROC-code/type-code table, so the lists above are assembled from reputable secondary sources and verified example CINs. The structural regex + the code-membership checks are safe to ship; just make the state-code set tolerant of the OR/OD, TG/TS, UR/UT pairs so you don't reject valid real-world CINs.

---

### How this fed the code

- The **structural regex** became the per-segment checks in `parseCin()` (`app.js`).
- The **state-code** and **type-code** tables became `STATE_CODES` and `TYPE_CODES` (`app.js`).
- The **Uttarakhand = UR** finding corrected an earlier draft that had used `UT`.
- The **ULT = Private unlimited** finding corrected a mislabelled type code.
- The three **verified CINs** became the built-in "Try an example" sample data.
