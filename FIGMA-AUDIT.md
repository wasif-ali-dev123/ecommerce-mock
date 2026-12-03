# Figma audit — 2026-12-03

Spec: the Dev Mode CSS export of the Bundle Builder page, 1,242 layers across
three frames. Each Figma text layer was matched to the rendered element with the same text,
and its font family, size, line height, letter-spacing and colour were compared.
Key boxes were also compared by size.

| Frame | App width | Text styles exact |
| --- | --- | --- |
| iPhone 13 & 14 – 35 | 390px | 43 / 44 |
| Frame 1735 (desktop) | 1440px | 64 / 68 |
| Frame 1736 (tablet) | 1199px* | 63 / 68 (the returns paragraph mixes two styles in one layer and wasn't compared) |

\* Frame 1736 is drawn at 1440px, but the app only uses that layout from 768 to 1199px.
Tablet type sizes bottom out at the Figma values, so text styles still compare fairly;
box sizes on tablet were not compared.

## Fixed in this audit

| Item | Was | Figma |
| --- | --- | --- |
| Product card descriptions | 0.6px letter-spacing | none |
| Review header copy | 0.6px letter-spacing | none |
| Review stepper digits | Medium 16px | SemiBold 14px / 16px |
| Card stepper digits | 16px line | 20px line |
| "Cam Unlimited" | #0B0D10 | #000000 |
| "Save 22%" badge | 4px×7px padding, 12px line (≈20px tall) | 2px×6px padding, 15px line (19px tall); 12px on tablet too |
| "as low as" pill | −0.05em tracking, 22px tall | no tracking, 18px tall (27px on tablet) |
| Step 2–4 eyebrow, desktop | 12px | 10px (only step 1 is 12px) |
| Congrats / Save link, tablet | 15px | 14px |
| Checkout label | 17px line | 22px line |
| Review copy and Save link line heights | 130% / 120% | rounded to whole px, like Figma: 16, 18, 21 / 14, 17 |
| Sense Hub review row | 41px | 40px (41×40 thumbnail) |

The review panel now matches Figma exactly: 846px on phone and 855px on desktop.
Desktop cards, image boxes, steppers, the Next button, badge offset (11, 11) and
the shipping icon box match Figma to the pixel.

## Remaining, by choice

- **"as low as" line height (8px vs 15px; 11px vs 19px on tablet).** Figma puts the
  15px line inside an 8px text box, which makes the pill 18px tall. The app copies the
  box height, so the pill height matches.
- **Figma is inconsistent with itself.** On the tablet frame, the Floodlight card uses
  16px/12px text where its four siblings use 18px/14px, and the Doorbell title has no
  letter-spacing where the other titles have 0.6px. On desktop, three review rows have
  no letter-spacing where the camera rows have 0.005em (0.07px). The app keeps siblings
  consistent.

## Not fixable in code

- **Fonts.** Gilroy (Regular/Medium/SemiBold/Bold/Italic) and TT Norms Pro are not
  installed or bundled; they are licensed. Fallback fonts render wider, so some
  text-sized boxes are wider than in Figma: the badge is 67px vs 65px, the colour chips
  differ by 1–5px, and the "as low as" pill is 130px vs 113px. Adding licensed `.woff2`
  files would close this.

## Step 1 on phone

The iPhone frame shows every step collapsed, but the brief requires step 1 to be
open on load, so it is open at every width. With step 1 collapsed, the phone page
height matched the frame exactly (1252px); desktop matches at 1077px.
