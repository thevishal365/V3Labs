# Scientific sources and review status

Updated 27 December 2026 for the 1.1.0 local candidate. **Independent clinical and educational review is pending.** These examples are for medical laboratory education only. They do not establish diagnoses, severity or universal cutoffs.

The 1.0.0 [release audit](RELEASE_AUDIT.md) covered the original 35 distinct reading links, the eight profiles or profile families and the teaching content. Some publishers challenged automated requests. The audit used publisher pages and indexed extracts where needed. A working link alone cannot verify the evidence or its continuing applicability.

The Scientific Sources page now explains equality separately for the [2016 EAS/EFLM fasting limits](https://pmc.ncbi.nlm.nih.gov/articles/PMC4929379/). In Table 5, HDL cholesterol at or below 40 mg/dL is flagged. In the exercise, exactly 40 therefore falls outside the strict `> 40` comparison. The other four fasting comparisons also exclude equality. The original five lipid comparisons remain unchanged.

## Panel guide

The links lead to the source tables, assumptions, units and limitations for the eight report types. The in-app Scientific Sources page also lists sources by panel. Profile labels describe the comparison data. They require no patient identity or clinical history.

| Worksheet | Rows | Comparison and applicability |
| --- | ---: | --- |
| [Complete Blood Count](panels/CBC.md) | 23 | Iowa basic 18+ and a five-part composite for ages 18–91 |
| [Liver Function Test](panels/CHEMISTRY.md) | 12 | Mayo and Kootenai Health composite, ages 24–45 |
| [Kidney Function Test](panels/CHEMISTRY.md) | 8 | Adult serum intervals, fixed fictional age 40 for eGFR |
| [Lipid Profile](panels/LIPIDS.md) | 7 | EAS/EFLM 2016 fasting adult decision limits |
| [Thyroid Profile](panels/CHEMISTRY.md) | 5 | Mayo serum TSH, free and total hormones, ages 20 and older |
| [Blood Glucose](panels/GLUCOSE.md) | 3 | Ohio State, Iowa and Covenant adult examples for separate sample contexts |
| [HbA1c](panels/GLUCOSE.md) | 1 | UW Medicine HPLC reference interval |
| [Urine Routine & Microscopy](panels/URINE.md) | 19 | UCF and OHSU teaching example with numeric and descriptive comparisons |

The default profiles cover 78 parameters across eight panels. The 27 additions and their sources appear in [CBC](panels/CBC.md), [chemistry](panels/CHEMISTRY.md), [lipids](panels/LIPIDS.md) and [urine](panels/URINE.md). The [glucose notes](panels/GLUCOSE.md) distinguish laboratory flags from clinical decision points. The Scientific Sources screen lists 50 distinct reading links. Earlier reports retain their original profile definitions. Rows marked Unrated have a value without a selected comparison. Omitted rows lack an applicable calculation, including any result that requires an omitted operand.

## Educational content

The [evidence for learning exercises](panels/LEARNING.md) was updated on 27 December 2026. It covers the concepts and worked relationships used across the 17 case studies, 87 questions, parameter cards and challenge explanations. The liver reading list includes [University of Washington teaching notes, page 8](https://courses.washington.edu/medch535/NEW/PDFs/3.Blood_Proteins.Serum_Enzymes.pdf#page=8) for the bilirubin subtraction. The kidney list includes the [National Cancer Institute definition of blood urea nitrogen](https://www.cancer.gov/publications/dictionaries/cancer-terms/def/blood-urea-nitrogen). These additions do not change any original profile or formula.

Independent clinical review of the cases, questions and answer keys is pending. The [learning guide](LEARNING.md) explains answer derivation and the deliberate discrepancies in Find the Error. The latter appear only on marked teaching copies.

## How to read the worksheets

- **Independent inputs** can be generated or edited. **Calculated results** have an asterisk. The formulas use the specified units and named dependencies. The app suppresses an inapplicable estimate and blocks invalid arithmetic.
- **Reference intervals** include both endpoints. Numeric comparisons use the rounded value shown. **Decision limits** retain the indicated operator, including strict inequalities. A flag describes only the comparison. HbA1c uses the laboratory interval without applying diagnostic thresholds.
- **Expected findings** match the named description exactly. Urine protein grades remain ordered labels. A different finding does not imply a severity ranking.
- **Simulation settings** control practice examples. For the new interval-based numeric inputs, random mode widens each interval by 25% of its width on each end, rounds the added width up to a display step and clips to the field's input limits. Lipids use separate exercise windows. For listed findings, random mode chooses the expected finding with probability 75% and otherwise draws uniformly from the alternatives.
- Guided generation accepts a sample only when all comparisons, including calculated rows, pass. Both modes enforce input rules. See below for the original CBC sampling behavior. Sampling windows, probabilities and software input limits are implementation choices. They provide no evidence about prevalence or physiological plausibility.

The automated checks compare the software with transcribed examples, formula results and edge cases. An error in the source selection or transcription can still affect a passing test. Combining published intervals from different laboratories has not been clinically validated.

## Advanced educational tools

Phase 3 uses the same sourced measurements, profiles and calculation conditions listed above. It adds no new medical equations, disease labels or decision thresholds. Learning explanations and Exam keys use the field descriptions, comparison rules, formulas and reading links from those definitions. The questions ask learners to interpret a comparison or an omitted estimate.

- **Visual indicators** place the lower and upper endpoints at 25% and 75% of a linear track. A one-sided limit is centered with shading on the qualifying side. The marker stops near the track edges for distant values. Printed values and flags remain authoritative. A track is omitted for descriptive findings, missing comparators and unavailable results. Position is a display convention, with no percentile or risk meaning.
- **Report comparison** uses the displayed numeric values in identical units. Absolute gap = |B − A|. Signed percentage change = 100 × (B − A) / A. V3Labs omits percentages when A is zero, for pH and specific gravity by design, and for unavailable or descriptive values. A change of profile can change the status even at an identical value.
- **Trend patterns** order complete generated observations by a selected numeric result. Stable repeats a single fictional case. Other patterns select ranks with possible ties at display precision. Spacing affects only the time labels. The resulting paths have no validated interpretation as disease progression, response to treatment or forecasts.
- **Seeds and locks** constrain which examples are generated. Locked Basic CBC cases draw the other inputs independently and retain the standard index calculations. Random mode accepts validated arithmetic even if the result is outside the comparison. Guided mode requires agreement with all applicable comparisons. Fixed values and deterministic replay do not establish biological plausibility.

## Complete Blood Count

### Basic CBC reference profiles

Both profiles use the adult columns and 18+ entries of [University of Iowa Health Care, Pathology Handbook, CBC, LAB294](https://www.healthcare.uiowa.edu/path_handbook/handbook/Test299.html). The basic worksheet omits pediatric values and differential counts. See the [expanded profile](panels/CBC.md) for the additional thirteen results. The source labels adult MCH as “11 - 18 yr+” and gives the same bounds for both columns. A sample profile selects a comparison table. No patient attributes are collected.

| Parameter | Unit | Adult female | Adult male | Display decimals |
| --- | --- | --- | --- | --- |
| HGB | g/dL | 11.9–15.5 | 13.2–17.7 | 1 |
| RBC | M/µL | 4.0–5.2 | 4.5–6.2 | 2 |
| WBC | K/µL | 3.7–10.5 | 3.7–10.5 | 1 |
| PLT | K/µL | 150–400 | 150–400 | 0 |
| HCT | % | 35–47 | 40–52 | 1 |
| MCV | fL | 82–99 | 82–99 | 1 |
| MCH | pg | 25–35 | 25–35 | 1 |
| MCHC | g/dL of red cells | 32–36 | 32–36 | 1 |
| RDW-CV | % | 9.0–14.5 | 9.0–14.5 | 1 |
| MPV | fL | 9.4–12.3 | 9.4–12.3 | 1 |

One microliter equals one cubic millimeter. See [NCI CDISC unit terminology, C48153](https://evs.nci.nih.gov/ftp1/CDISC/SEND/Archive/SEND%20Terminology%202013-12-20.html). K denotes thousands and M denotes millions, so the handbook counts retain their numeric scale. MCHC uses g/dL of red cell volume. HGB uses g/dL of whole blood.

### Calculated indices

The relationships are from [Gibbons et al., Table 3-29, NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK611292/table/ch3.tab29/). Rearranging the hematocrit relationship gives MCV. Use Iowa LAB294 for the MCH unit of pg per cell. Table 3-29 labels the MCH equation with g/dL, which conflicts with the Iowa unit. See also [Hematologic Disorders, red cell indices](https://pmc.ncbi.nlm.nih.gov/articles/PMC7122868/). Supply RBC as millions per microliter, HCT as a percentage and HGB in g/dL.

| Output | Formula |
| --- | --- |
| MCV in fL | HCT × 10 / RBC |
| MCH in pg | HGB × 10 / RBC |
| MCHC in g/dL | HGB × 100 / HCT |

For example, fictional inputs of 5.00, 45.0 and 15.0 for RBC, HCT and HGB give 90.0, 30.0 and 33.3 respectively. The implementation uses scaled integers and rounds each ratio once, to the nearest tenth with ties upward. Display precision and inclusive endpoint comparisons are software choices. Values equal to displayed endpoints count as in range. A result flag describes only this comparison.

The explanations draw on MedlinePlus for [CBC measurements](https://medlineplus.gov/lab-tests/complete-blood-count-cbc/), [red cell size variation](https://medlineplus.gov/lab-tests/rdw-red-cell-distribution-width/) and [mean platelet volume](https://medlineplus.gov/lab-tests/mpv-blood-test/). They are fixed educational text with an interval comparison.

### Basic CBC generation and limits

- Within-range mode draws discrete values at display precision and jointly checks HGB, RBC and HCT against all three calculated intervals. After 128 unsuccessful attempts a known in-range fictional trio bounds the work. Other inputs use independent draws.
- Random mode starts with that process, scales the red cell trio together by a factor from 0.88 up to 1.12, then independently moves some other inputs past an endpoint for practice. The 30% selection probability and offsets of 2–17% of interval width are arbitrary exercise settings. They make no statement about prevalence, physiology or disease.
- The worksheet accepts positive decimals up to 9999 with a maximum of 100 for HCT. Calculated results that round to zero or exceed the printable format invalidate the draft. The software rejects incompatible unit labels and cannot accept independently supplied indices. These are format and arithmetic checks.
- Random and manual worksheets can be physiologically implausible. Correlation models, instrument-specific consistency rules, clinical thresholds and diagnostic scenarios have not been verified and remain unimplemented. No sample is valid for health or official decisions.
