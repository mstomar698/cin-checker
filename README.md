# CIN Checker

Paste a list of Indian **CIN**s and **LLPIN**s, one per line, and get back — for each one — whether it is valid, and if not, exactly what is wrong. For valid numbers it decodes what they mean: company or LLP, listed or unlisted, the state, the year of incorporation, and the type of company.

**Live:** https://mstomar698.github.io/cin-checker/
**It runs entirely in your browser** — nothing you paste is sent anywhere or stored.

---

## What it does

Give it something like:

```
L17110MH1973PLC019786
U72900KA2015PTC082988
AAB-1234
L17110MH1973PLC01978
```

and it tells you, per line:

- **Valid or not** — and for an invalid one, the precise reason (wrong length, bad state code, impossible year, and so on).
- **Company or LLP**
- **Listed or unlisted**
- **State**
- **Year of incorporation**
- **Company type** (public, private, one-person company, government, …)

## How a CIN is read

A Corporate Identity Number is **21 characters**, and each part means something specific:

| Part | Chars | Meaning | Example |
| --- | --- | --- | --- |
| Listing status | 1 | `L` listed · `U` unlisted | `L` |
| Industry code | 2–6 | 5-digit activity code | `17110` |
| State | 7–8 | 2-letter ROC/state code | `MH` |
| Year | 9–12 | year of incorporation | `1973` |
| Company type | 13–15 | 3-letter ownership/type code | `PLC` |
| Registration no. | 16–21 | 6-digit ROC number | `019786` |

A CIN has **no checksum** — it is validated structurally (length, the character class of each part, and whether the state and type codes are ones that actually exist). An **LLPIN** is different and shorter, like `AAB-1234`: three letters, a dash, four digits. An LLPIN does not encode a state, year or listing status, so the tool says so plainly instead of guessing.

## Design decisions I'm happy with

- **The number explains itself.** A valid CIN is shown with each of its six parts in its own colour, matching the legend — so you *see* why it decodes the way it does, not just the result.
- **Errors are specific, not "invalid".** Every rejection says exactly what's wrong and where (“this is 20 characters — 1 too short”, “`XX` is not a recognised state code”), because a checker that only says "invalid" is useless to the person fixing the number.
- **Honest about LLPINs.** Rather than invent a state or year an LLPIN doesn't contain, it marks those fields as not encoded.
- **Every state covered.** Real CINs use some non-obvious codes (`OR` for Odisha, `UR` for Uttarakhand, `CT` for Chhattisgarh), and both the old and new variants (`OR`/`OD`, `TG`/`TS`, `UR`/`UT`) are accepted so genuine numbers aren't wrongly rejected.
- **Works first time, on any screen.** No instructions needed, sensible empty/error/very-long-input states, and a layout that reflows for a phone. Respects dark mode and reduced-motion, has a skip link and proper labels.

## Built with

Plain **HTML, CSS and JavaScript** — no framework and no build step, so it deploys to any static host as-is. Three files do the work: `index.html`, `style.css`, `app.js`.

## Run it locally

```bash
# any static server works; for example:
python3 -m http.server 8111
# then open http://localhost:8111
```

## Where the reference data comes from

There is no single official MCA page that publishes the full state-code and type-code tables, so they were assembled from reputable secondary sources and checked against real, verified company numbers (Reliance `L17110MH1973PLC019786`, Infosys `L85110KA1981PLC013115`, TCS `L22210MH1995PLC084781`). Sources include ClearTax, IndiaFilings, Razorpay Rize and the CIN entry on Wikipedia.

## Limitations

This reads and validates the *structure* of a number. It does **not** query the live MCA register, so it cannot confirm that a well-formed number was actually issued to a real company — only that it is well-formed and what it encodes.

## License

[MIT](LICENSE)
