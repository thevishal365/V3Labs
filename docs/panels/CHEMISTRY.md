# Liver, kidney and thyroid reference profiles

Original profiles checked 21 December 2026. Additions checked 27 December 2026. **Independent clinical and educational review is pending for all entries.** These fictional serum worksheets illustrate comparisons with selected laboratory intervals. The ages and column labels describe the reference data. They require no patient information. Results can be physiologically implausible and cannot establish diagnoses, severity or treatment needs.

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

The basic worksheet uses only the creatinine concentration from CRTS1. It omits estimated glomerular filtration rate (eGFR), kidney disease staging and conversion between BUN and whole urea.

## Thyroid tests · ages 20 and older

Mayo Clinic Laboratories gives a single serum interval per adult test regardless of sex. Its TSH and free T4 adult groups start at 20 years. Free T3 starts at 19. The worksheet uses one profile for the shared age band.

| Parameter and source | Unit | Adult interval | Decimals | Meaning |
| --- | --- | --- | --- | --- |
| [Thyroid-stimulating hormone (STSH)](https://www.mayocliniclabs.com/test-catalog/Overview/8939) | mIU/L | 0.3–4.2 | 2 | Pituitary hormone that stimulates the thyroid |
| [Free thyroxine (FRT4)](https://www.mayocliniclabs.com/test-catalog/Overview/8725) | ng/dL | 0.9–1.7 | 1 | Fraction of T4 unbound to proteins |
| [Free triiodothyronine (T3FR)](https://www.mayocliniclabs.com/test-catalog/Overview/621815) | pg/mL | 2.0–4.4 | 1 | Fraction of T3 unbound to proteins |

The two free hormone tests use different units. Each of the three rows has its own input. The basic worksheet omits total T4, total T3, reflex testing and diagnostic pattern rules.

## Expanded serum profiles · 1.1.0

The following rows extend the original tables in matching units and age bands. Inputs are independent unless a dependency is given. A dash on the printed comparison means no interval or decision rule was selected. The calculations add no clinical categories.

| Test and source | Unit and decimals | Comparison | Dependency and teaching point |
| --- | --- | --- | --- |
| [Gamma-glutamyl transferase (GGT)](https://www.mayocliniclabs.com/test-catalog/Overview/8677) | U/L, 0 | Female 5–36, male 8–61 | Independent enzyme activity. Mayo adult column applied to the 24–45 profile. Its value alone cannot identify a cause. |
| [Aspartate to alanine aminotransferase ratio (AST/ALT or SGOT/SGPT)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3866949/) | Unitless, 2 | Unrated | Divide AST by positive ALT in U/L, ages 24–45. Timing and enzyme methods affect this quotient. No stand-alone interpretation. |
| [Blood urea (Urea)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12046807/) | mg/dL, 1 | Unrated | BUN × 2.14. Nitrogen represents about 28 of 60 mass units of urea. At BUN 20 mg/dL the same sample gives approximately 42.8 mg/dL whole urea. The approximation adds no independent measurement. |
| [Estimated glomerular filtration rate (eGFR)](https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults) | mL/min/1.73 m², 0 | Unrated | Adult 2021 CKD-EPI creatinine equation below. A filtration estimate indexed to body surface area, distinct from a concentration. |
| [Sodium (Na)](https://www.mayocliniclabs.com/test-catalog/overview/113632) | mmol/L, 0 | 135–145 | Independent electrolyte concentration. This value alone cannot specify total body sodium. |
| [Potassium (K)](https://www.mayocliniclabs.com/test-catalog/overview/113632) | mmol/L, 1 | 3.6–5.2 | Independent electrolyte concentration. Hemolysis can compromise the specimen. |
| [Chloride (Cl)](https://www.mayocliniclabs.com/test-catalog/overview/113632) | mmol/L, 0 | 98–107 | Independent electrolyte concentration. These three rows alone supply no bicarbonate measurement. |
| [Total triiodothyronine (Total T3)](https://www.mayocliniclabs.com/test-catalog/Overview/8613) | ng/dL, 0 | 80–200 | Independent bound plus free hormone at age 20+. Free T3 uses pg/mL. |
| [Total thyroxine (Total T4)](https://www.mayocliniclabs.com/test-catalog/Overview/800095) | µg/dL, 1 | 4.5–11.7 | Independent bound plus free hormone at age 20+. Free T4 uses ng/dL. |

All expanded kidney rows use a fictional adult age of 40 and the selected male or female profile. The Mayo electrolyte panel uses ion-selective electrodes. Its sodium and potassium entries apply from age one and chloride from age 18. Sample handling and electrode interferences are beyond the exercise. Total thyroid assays are sensitive to changes in binding proteins. Converting concentration units cannot turn a free measurement into a total. Pregnancy, binding abnormalities and assay interference are outside the model.

### CKD-EPI 2021 worked example

Use positive, stable, IDMS-traceable serum creatinine SCr in mg/dL. Set x = SCr / κ. From [NIDDK adult equations](https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults), compute 142 × min(x, 1)^α × max(x, 1)^−1.200 × 0.9938^40 × F. The female profile uses κ = 0.7, α = −0.241 and F = 1.012. The male profile uses κ = 0.9, α = −0.302 and F = 1. At 1.00 mg/dL the estimates round to 73 and 98 respectively. The profile supplies both coefficients and the fixed fictional age. No identity, birth date or race is collected.

These examples assume a steady state and conventional creatinine generation. [NIDDK limitations](https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/factors-affecting-egfr-accuracy/clinical-measurements) include unstable creatinine and differences in muscle mass. Historical kidney reports lack an assigned age and retain three rows. No pediatric equation, acute assessment, combined cystatin C estimate, staging, dosing or prognostic advice is supplied. Trend observations are separate fictional steady-state exercises.
