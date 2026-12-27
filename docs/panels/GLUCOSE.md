# Glucose and HbA1c

Sources checked on 21 December 2026. **Independent clinical review is pending.** These fictional exercises use reference intervals from four laboratories. Each panel offers one adult profile. Pediatric and pregnancy-specific interpretation is outside scope.

## Reference intervals

| Measurement | Illustrative interval | Collection context and source |
| --- | --- | --- |
| Fasting plasma glucose | 70–99 mg/dL | Eight hours without caloric intake. [Ohio State Wexner Medical Center, LAB81](https://theohiostatelabs.testcatalog.org/show/LAB81) lists this interval for ages one year and older. |
| Random plasma glucose | 65–139 mg/dL | No fixed interval since a meal. [University of Iowa Health Care, LAB82](https://www.healthcare.uiowa.edu/path_handbook/handbook/test883.html) explicitly assigns this range to random glucose, despite a separate comment on fasting. |
| Two-hour postprandial plasma glucose | 70–139 mg/dL | Two hours from the start of a high-carbohydrate meal. [Covenant HealthCare Laboratory, LAB10082](https://covenantlab.testcatalog.org/show/LAB10082-1) specifies the meal, timing and interval. |
| HbA1c (glycated hemoglobin) | 4.0–5.6% | Whole blood, measured by high-performance liquid chromatography. [UW Medicine, A1C](https://testguide.labmed.uw.edu/view/A1C?tabs=no) gives identical intervals across sex columns. |

The worksheet compares whole mg/dL for glucose and tenths of a percentage point for HbA1c. Both endpoints count as in range. For example, 110 mg/dL is above the fasting interval and within the random and two-hour meal intervals. Each glucose row represents a separate collection context.

## Interpretation limits

The [National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK) guide to glucose testing](https://www.niddk.nih.gov/health-information/diabetes/overview/tests-diagnosis) distinguishes fasting and random samples from the oral glucose tolerance test (OGTT). The OGTT uses a glucose drink. Its two-hour decision limits do not apply to the meal exercise. The guide also requires symptom context for its random glucose criterion and describes confirmatory testing. A worksheet flag conveys only the comparison with the selected laboratory interval. It cannot establish a diagnosis or a treatment target.

[NIDDK explains HbA1c](https://www.niddk.nih.gov/health-information/diagnostic-tests/a1c-test) as the percentage of hemoglobin with glucose attached. It reflects average glucose exposure over roughly three months. The three individual glucose samples cannot determine HbA1c. Recent blood loss, transfusion and some hemoglobin variants can affect interpretation, as detailed in the UW Medicine test guide. The worksheet does not model these effects.

If a future collection context lacks a verified interval, leave it unflagged and exclude it from within-range generation until a matching source is available. A one-sided decision limit alone cannot supply two reference bounds.

## Phase 5 review · 27 December 2026

Rechecked the laboratory catalog entries above. The established adult comparisons and profile IDs are unchanged. The two-hour row uses LAB10082 and starts the clock at the beginning of the meal. It cannot be used as a glucose-load result. Fictional plasma inputs must be positive whole mg/dL within the worksheet format (1–9999). Whole blood HbA1c accepts 0.1–100% in tenths. These software limits do not define laboratory analytical ranges or plausible values. Validation errors show the expected unit. No conversion from a single glucose to HbA1c is supported.

For nonpregnant adults, the [NIDDK table](https://www.niddk.nih.gov/health-information/diabetes/overview/tests-diagnosis) separates fasting plasma glucose at 100 and 126 mg/dL and HbA1c at 5.7% and 6.5%. These decision points appear as educational context only. The software uses the inclusive laboratory intervals for flags, guided generation and study answers. It cannot establish symptoms, confirmation, pregnancy status or method suitability. No random diagnostic cutoff or two-hour OGTT threshold is applied. The [NIDDK A1C guide](https://www.niddk.nih.gov/health-information/diagnostic-tests/a1c-test) also describes limitations of red cell turnover and hemoglobin variants. Independent clinical and educational review remains pending.
