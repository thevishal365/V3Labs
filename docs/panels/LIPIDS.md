# Fasting lipid profile

Source checked 21 December 2026. Independent clinical review pending.

This exercise uses the fasting column of the 2016 [EAS/EFLM consensus, Table 5](https://pmc.ncbi.nlm.nih.gov/articles/PMC4929379/). The comparisons below are the unflagged side of the publication's adult decision limits. They are neither population intervals nor individual treatment objectives. All values are mg/dL.

| Parameter | Meets comparator | Source of result | Random exercise window |
| --- | --- | --- | --- |
| Total cholesterol | < 190 | Independent | 130–260 |
| Triglycerides | < 150 | Independent | 50–450 |
| HDL cholesterol | > 40 | Independent | 30–80 |
| LDL cholesterol | < 115 | Friedewald estimate | Computed |
| Non-HDL cholesterol | < 145 | Total minus HDL | Computed |

[Box 6 of Hypercholesterolaemia](https://pmc.ncbi.nlm.nih.gov/articles/PMC5778427/) gives both formulas. Non-HDL = TC − HDL-C. In the fasting exercise LDL-C = TC − HDL-C − TG/5 only for TG below 400 mg/dL. A higher or equal TG suppresses LDL without suppressing non-HDL. All inputs are whole mg/dL. LDL is rounded to the nearest whole mg/dL before flagging. HDL above total and negative applicable estimates invalidate the draft.

The model assumes a fasting specimen with the standard TG to VLDL cholesterol relationship. There is no nonfasting or unusual lipoprotein scenario. The estimate may underestimate LDL at low concentrations or higher triglycerides. See [The Future of LDL Cholesterol](https://pmc.ncbi.nlm.nih.gov/articles/PMC5747316/). The exercise windows are arbitrary simulation choices. Meet cutoffs mode constrains all five comparisons without using a diagnostic interpretation.
