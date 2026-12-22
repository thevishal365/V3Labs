# Liver, kidney and thyroid reference profiles

Checked 21 December 2026. **Independent clinical review is pending.** These fictional serum worksheets illustrate comparisons with selected laboratory intervals. The ages and column labels describe the reference data. They require no patient information. Results can be physiologically implausible and cannot establish diagnoses, severity or treatment needs.

The tables give the published endpoints. V3Labs compares the displayed result to both endpoints inclusively. Display precision is a software choice. No pediatric or pregnancy-specific rules are included.

## Liver function tests (LFT) · ages 24–45

This example combines intervals from two laboratories. The seven inputs follow [Mayo Clinic Laboratories, Liver Profile, Serum (LIVPR)](https://www.mayocliniclabs.com/test-catalog/overview/113633). Mayo's [total bilirubin listing (BILIT)](https://www.mayocliniclabs.com/test-catalog/overview/81785) confirms the unit. The selected age band matches Mayo's female alkaline phosphatase entry and lies within its male entry for ages 19 and older.

The three calculated rows use [Kootenai Health, fractional bilirubin (LAB4028)](https://kootenaihealth.testcatalog.org/show/LAB4028-1) and [Kootenai Health, comprehensive metabolic panel (LAB4060)](https://kootenaihealth.testcatalog.org/show/LAB4060-1). V3Labs has no clinical validation for combining these sources.

| Parameter | Unit | Female | Male | Decimals | Source |
| --- | --- | --- | --- | --- | --- |
| Total bilirubin | mg/dL | 0.0–1.2 | 0.0–1.2 | 1 | LIVPR, BILIT |
| Direct bilirubin | mg/dL | 0.0–0.3 | 0.0–0.3 | 1 | LIVPR |
| Indirect bilirubin, calculated | mg/dL | 0.3–1.0 | 0.3–1.0 | 1 | LAB4028 |
| Aspartate aminotransferase (AST) | U/L | 8–43 | 8–48 | 0 | LIVPR |
| Alanine aminotransferase (ALT) | U/L | 7–45 | 7–55 | 0 | LIVPR |
| Alkaline phosphatase (ALP) | U/L | 37–98 | 45–115 | 0 | LIVPR |
| Total protein | g/dL | 6.3–7.9 | 6.3–7.9 | 1 | LIVPR |
| Albumin | g/dL | 3.5–5.0 | 3.5–5.0 | 1 | LIVPR |
| Globulin, calculated | g/dL | 1.8–3.5 | 1.8–3.5 | 1 | LAB4060 |
| Albumin/globulin (A/G), calculated | unitless | 1.0–2.7 | 1.0–2.7 | 2 | LAB4060 |

[MedlinePlus, Liver Function Tests](https://medlineplus.gov/lab-tests/liver-function-tests/) describes bilirubin as a product of red cell breakdown, AST, ALT and ALP as enzymes, and albumin as a protein made by the liver. The LIVPR method description includes conjugated and delta bilirubin in the direct reaction.

### Calculations and input checks

| Result | Calculation | Worksheet constraint |
| --- | --- | --- |
| Indirect bilirubin | Total bilirubin − direct bilirubin, both in mg/dL, from the [LAB4028 fraction relationship](https://kootenaihealth.testcatalog.org/show/LAB4028-1) | Require 0 ≤ direct ≤ total. When direct equals total, indirect is zero and falls below its interval. |
| Globulin | Total protein − albumin, both in g/dL, from [Busher, Clinical Methods, chapter 101, Technique](https://www.ncbi.nlm.nih.gov/books/NBK204/) | Require 0 < albumin < total protein so globulin is positive. |
| A/G | Albumin ÷ (total protein − albumin), following the [MedlinePlus definition of the A/G ratio](https://medlineplus.gov/lab-tests/total-protein-and-albumin-globulin-a-g-ratio/) | Use the original protein values in the same unit. The units cancel. Reject a zero or negative denominator before division. Round the ratio once. |

For example, total and direct bilirubin of 0.8 and 0.2 mg/dL give 0.6 mg/dL indirect bilirubin. Total protein of 7.1 g/dL and albumin of 4.3 g/dL give globulin of 2.8 g/dL and A/G of 1.54. Each calculated result has its own published interval. Two in-range inputs can yield an out-of-range result.

## Kidney function tests (KFT) · ages 18 and older

All three rows use Mayo Clinic Laboratories serum entries. The age band is the intersection of the applicable source groups. BUN uses the 18+ group. The creatinine groups begin at 16 years for females and 15 for males. The uric acid groups begin at 13 years for females and 16 for males.

| Parameter and source | Unit | Female | Male | Decimals | Meaning |
| --- | --- | --- | --- | --- | --- |
| [Creatinine (CRTS1)](https://www.mayocliniclabs.com/test-catalog/overview/48216) | mg/dL | 0.59–1.04 | 0.74–1.35 | 2 | Product of muscle metabolism cleared largely by kidney filtration |
| [Blood urea nitrogen (BUN)](https://www.mayocliniclabs.com/test-catalog/overview/81793) | mg/dL | 6–21 | 8–24 | 0 | Nitrogen in urea formed during protein breakdown |
| [Uric acid (URIC)](https://www.mayocliniclabs.com/test-catalog/Overview/8440) | mg/dL | 2.7–6.1 | 3.7–8.0 | 1 | End product of purine metabolism |

The worksheet uses only the creatinine concentration from CRTS1. It omits estimated glomerular filtration rate (eGFR), kidney disease staging and conversion between BUN and whole urea.

## Thyroid tests · ages 20 and older

Mayo Clinic Laboratories gives a single serum interval per adult test regardless of sex. Its TSH and free T4 adult groups start at 20 years. Free T3 starts at 19. The worksheet uses one profile for the shared age band.

| Parameter and source | Unit | Adult interval | Decimals | Meaning |
| --- | --- | --- | --- | --- |
| [Thyroid-stimulating hormone (STSH)](https://www.mayocliniclabs.com/test-catalog/Overview/8939) | mIU/L | 0.3–4.2 | 2 | Pituitary hormone that stimulates the thyroid |
| [Free thyroxine (FRT4)](https://www.mayocliniclabs.com/test-catalog/Overview/8725) | ng/dL | 0.9–1.7 | 1 | Fraction of T4 unbound to proteins |
| [Free triiodothyronine (T3FR)](https://www.mayocliniclabs.com/test-catalog/Overview/621815) | pg/mL | 2.0–4.4 | 1 | Fraction of T3 unbound to proteins |

The two free hormone tests use different units. Each of the three rows has its own input. The worksheet omits total T4, total T3, reflex testing and diagnostic pattern rules.
