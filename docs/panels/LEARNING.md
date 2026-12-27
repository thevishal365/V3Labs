# Evidence for laboratory learning exercises

Checked 22 December 2026. **Independent clinical review is pending.** The findings and backgrounds are fictional. The sources support the measurement concepts and comparisons below. They do not validate a particular simulated combination of results or establish a diagnosis, cause, severity or treatment.

Use the [selected profile](../SCIENTIFIC_SOURCES.md#panel-guide) and the [worksheet calculation and comparison rules](../../src/core/panels/engine.ts). Compare displayed values in their stated units. Include both ends of an interval, keep each decision limit’s operator and match a descriptive finding to its expected label. These rules determine the answer for the exercise.

## Complete Blood Count

- With red blood cells (RBC) in millions/µL, hematocrit (HCT) in percent and hemoglobin (HGB) in g/dL, mean cell volume is `HCT × 10 / RBC` in fL. Mean hemoglobin mass per cell is `HGB × 10 / RBC` in pg. Its concentration in red cell volume is `HGB × 100 / HCT` in g/dL. Use [Gibbons et al., Table 3-29](https://www.ncbi.nlm.nih.gov/books/NBK611292/table/ch3.tab29/) for the relationships and [Iowa LAB294](https://www.healthcare.uiowa.edu/path_handbook/handbook/Test299.html) for units and intervals. Iowa specifies pg for MCH despite the g/dL label beside the MCH equation in Table 3-29.
- Holding HGB and HCT fixed while changing RBC changes the unrounded MCV and MCH. MCHC stays the same. [RDW](https://medlineplus.gov/lab-tests/rdw-red-cell-distribution-width/) describes variation in red cell size, which the mean alone cannot show. [MPV](https://medlineplus.gov/lab-tests/mpv-blood-test/) describes average platelet size. The platelet count is a separate observation.

## Liver Function Test

- Calculate indirect bilirubin as total minus direct in mg/dL. The [University of Washington teaching notes](https://courses.washington.edu/medch535/NEW/PDFs/3.Blood_Proteins.Serum_Enzymes.pdf#page=8) give the subtraction. [Kootenai LAB4028](https://kootenaihealth.testcatalog.org/show/LAB4028-1) supplies the calculated row’s interval. [Mayo LIVPR](https://www.mayocliniclabs.com/test-catalog/overview/113633) describes a direct reaction that includes conjugated and delta bilirubin. The calculated remainder cannot identify the cause of a change.
- Subtract albumin from total protein in g/dL to get [globulin](https://www.ncbi.nlm.nih.gov/books/NBK204/). Divide albumin by globulin for the unitless [A/G ratio](https://medlineplus.gov/lab-tests/total-protein-and-albumin-globulin-a-g-ratio/). The [worksheet](CHEMISTRY.md#calculations-and-input-checks) requires a positive denominator. Check each derived result against [its own interval](https://kootenaihealth.testcatalog.org/show/LAB4060-1) even when both inputs are in range.

## Kidney Function Test

- [Blood urea nitrogen (BUN)](https://www.cancer.gov/publications/dictionaries/cancer-terms/def/blood-urea-nitrogen) reports the nitrogen component of urea. A whole-urea mass concentration cannot be copied into the [Mayo BUN](https://www.mayocliniclabs.com/test-catalog/overview/81793) row even if both labels say mg/dL. [Uric acid](https://www.mayocliniclabs.com/test-catalog/overview/8440) is a separate product of purine metabolism.
- Muscle mass can influence [serum creatinine](https://www.mayocliniclabs.com/test-catalog/overview/48216) independently of filtration. The basic [kidney worksheet](CHEMISTRY.md#kidney-function-tests-kft--ages-18-and-older) reports a concentration only. It provides no estimated glomerular filtration rate or disease stage.

## Lipid Profile

- [EAS/EFLM 2016, Table 5](https://pmc.ncbi.nlm.nih.gov/articles/PMC4929379/) gives fasting flagging limits. For example, HDL-C at exactly 40 mg/dL fails the strict `> 40` comparison. These are decision limits for an exercise. They do not set individual treatment goals.
- In mg/dL, non-HDL-C is `TC − HDL-C`. The fasting Friedewald estimate is `TC − HDL-C − TG / 5` for triglycerides below 400 mg/dL. At 400 or above the [worksheet](LIPIDS.md) omits LDL-C and still reports non-HDL-C. [Box 6](https://pmc.ncbi.nlm.nih.gov/articles/PMC5778427/) gives both equations. A fixed triglyceride to VLDL cholesterol ratio can [underestimate LDL-C](https://pmc.ncbi.nlm.nih.gov/articles/PMC5747316/) when LDL-C is low, particularly with elevated triglycerides.

## Thyroid Profile

- [TSH](https://www.mayocliniclabs.com/test-catalog/overview/8939) is a pituitary hormone reported in mIU/L. [Free T4](https://www.mayocliniclabs.com/test-catalog/overview/8725) uses ng/dL and [free T3](https://www.mayocliniclabs.com/test-catalog/overview/621815) uses pg/mL. Free refers to hormone unbound to proteins. Total hormone measurements include the bound fraction.
- Match the analyte, fraction and unit before comparing a result. Each [thyroid row](../../src/core/panels/chemistry.ts) has an independent input. The basic exercise models no feedback response and supplies no total hormone values.

## Blood Glucose

- [Ohio State LAB81](https://theohiostatelabs.testcatalog.org/show/LAB81) specifies eight hours without calories. [Iowa LAB82](https://www.healthcare.uiowa.edu/path_handbook/handbook/test883.html) explicitly labels 65–139 mg/dL as the random interval despite a separate fasting comment. Thus 110 mg/dL is above the fasting interval and inside the random interval.
- [Covenant LAB10082](https://covenantlab.testcatalog.org/show/LAB10082-1) times the draw two hours from the **start** of a high-carbohydrate meal. An [oral glucose tolerance test](https://www.niddk.nih.gov/health-information/diabetes/overview/tests-diagnosis) uses a glucose drink after fasting. Its decision limits do not apply to the meal exercise. The three worksheet rows represent separate sample contexts.

## HbA1c

- [UW Medicine](https://testguide.labmed.uw.edu/view/A1C?tabs=no) lists a 4.0–5.6% reference interval for its HPLC method. The exercise applies that interval only. It assigns no diagnostic category.
- [NIDDK](https://www.niddk.nih.gov/health-information/diagnostic-tests/a1c-test) describes the percentage of hemoglobin with glucose attached. It reflects roughly three months of glucose exposure, with more influence from recent weeks. One glucose measurement cannot determine it. Changes in red cell lifespan, recent blood loss or transfusion can affect HbA1c. The exercise applies no correction for red cell turnover.

## Urine Routine & Microscopy

- The [UCF teaching profile, page 3](https://med.ucf.edu/media/2024/08/Lab-report-templates.pdf#page=3) separates the dipstick blood result from red cells per high-power field (HPF). [American Family Physician](https://www.aafp.org/afp/2022/0700/office-based-urinalysis) explains that free hemoglobin and myoglobin can also trigger the blood pad. A positive pad with few red cells on microscopy cannot, by itself, identify the reacting substance.
- The [urine worksheet](URINE.md) treats protein grades as ordered labels. Trace differs from Negative and gives no exact concentration. [Utah WebPath](https://webpath.med.utah.edu/TUTORIAL/URINE/URINE.html) describes how bacteria and squamous cells can enter during collection and how storage affects the specimen. Bacteria seen on microscopy alone cannot establish infection or provide a culture result.

## Phase 5 teaching checks · 27 December 2026

- [CBC-03](CBC.md) uses WBC 8.0 K/µL and a 60, 28, 3, 8, 1 percent differential, totaling 100. The ANC is 8 × 0.60 = 4.80 K/µL. Doubling WBC at a fixed fraction doubles ANC. The 5.00 distractor in Find the Error is a display change only.
- The [chemistry evidence](CHEMISTRY.md#expanded-serum-profiles--110) supports the positive ALT denominator, 20 × 2.14 = 42.8 mg/dL whole urea, and inclusion of bound hormone in total T3 and T4. The original cases still use their own profiles.
- [Fasting lipids](LIPIDS.md) explain why TC/HDL remains calculable at TG 400 when LDL/HDL does not. [Urine microscopy](URINE.md) separates low-power cast counting from high-power cell counts.
- Advanced mysteries include Unrated for valid results without selected comparators and Omitted for unavailable calculations. These labels have separate answer choices. The 78 cards inherit the linked profile definitions. All additions await independent clinical and educational review.
