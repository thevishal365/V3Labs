# Fasting lipid profile

Source checked 21 December 2026. Independent clinical review pending.

This exercise uses the fasting column of the 2016 [EAS/EFLM consensus, Table 5](https://pmc.ncbi.nlm.nih.gov/articles/PMC4929379/). The comparisons below are the unflagged side of the publication's adult decision limits. They are neither population intervals nor individual treatment objectives. The five base results use mg/dL.

| Parameter | Meets comparator | Source of result | Random exercise window |
| --- | --- | --- | --- |
| Total cholesterol | < 190 | Independent | 130–260 |
| Triglycerides | < 150 | Independent | 50–450 |
| HDL cholesterol | > 40 | Independent | 30–80 |
| LDL cholesterol | < 115 | Friedewald estimate | Computed |
| Non-HDL cholesterol | < 145 | Total minus HDL | Computed |

[Box 6 of Hypercholesterolaemia](https://pmc.ncbi.nlm.nih.gov/articles/PMC5778427/) gives both formulas. Non-HDL = TC − HDL-C. In the fasting exercise LDL-C = TC − HDL-C − TG/5 only for TG below 400 mg/dL. A higher or equal TG suppresses LDL without suppressing non-HDL. All inputs are whole mg/dL. LDL is rounded to the nearest whole mg/dL before flagging. HDL above total and negative applicable estimates invalidate the draft.

The model assumes a fasting specimen with the standard TG to VLDL cholesterol relationship. There is no nonfasting or unusual lipoprotein scenario. The estimate may underestimate LDL at low concentrations or higher triglycerides. See [The Future of LDL Cholesterol](https://pmc.ncbi.nlm.nih.gov/articles/PMC5747316/). The exercise windows are arbitrary simulation choices. Meet cutoffs mode constrains all five comparisons without using a diagnostic interpretation.

## Expanded fasting serum profile

27 December 2026 · Source checked. Independent clinical and educational review is pending.

| Unitless result | Inputs in mg/dL | Precision | Applicability |
| --- | --- | ---: | --- |
| Total cholesterol to HDL cholesterol ratio (TC/HDL) | TC / HDL-C | 2 | Positive HDL-C required. Available when LDL-C is withheld. |
| LDL cholesterol to HDL cholesterol ratio (LDL/HDL) | Unrounded estimated LDL-C / HDL-C | 2 | Positive HDL-C and eligible fasting Friedewald result required. Omit at TG ≥400 mg/dL. |

The [review of lipoprotein ratios](https://pmc.ncbi.nlm.nih.gov/articles/PMC2747394/) describes both relationships. Each compares two cholesterol concentrations in the same units. The worksheet uses the fasting adult assumptions above. No additional comparison, risk score, treatment threshold or diagnostic interpretation is assigned. The second ratio inherits the limitations of the LDL estimate. With TC 190, HDL-C 40 and TG 153, the displayed LDL is 119. Its value before rounding is 119.4, giving 2.985 and a displayed ratio of 2.99. TC/HDL is 4.75. Both available ratios display Unrated.
