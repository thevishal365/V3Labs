# CBC with differential

27 December 2026 · Source review complete for the listed rules. Independent clinical and educational review is pending for every entry.

Use fictional EDTA whole blood. The expanded male and female profiles use an adult teaching window of 18–91 years. This is the overlap selected for this exercise. The ten [original Iowa results](../SCIENTIFIC_SOURCES.md#complete-blood-count) retain their units, precision, arithmetic, intervals and limitations. Basic CBC continues to use Iowa 18+ alone. The expanded composite has no single validated analyzer or reference population.

## Differential and absolute counts

[Michigan Medicine MLabs, CBC with differential](https://mlabs.umich.edu/tests/complete-blood-count-cbc-differential-count) gives both sets of intervals in its 16–150 year Sysmex column. V3Labs uses five mutually exclusive categories, each 0–100 in whole percentage points. They must total exactly 100. No separate bands, immature granulocytes or atypical cell category are modeled. A measured differential with other categories or rounding discrepancies falls outside this simplified exercise.

| Relative input | Interval (%) | Absolute result | Interval (K/µL) | Dependencies |
| --- | ---: | --- | ---: | --- |
| Neutrophils (NE%) | 36–71 | Absolute neutrophil count (ANC) | 1.50–7.20 | WBC, NE% |
| Lymphocytes (LY%) | 20–50 | Absolute lymphocyte count (ALC) | 1.20–4.00 | WBC, LY% |
| Eosinophils (EO%) | 0–6 | Absolute eosinophil count (AEC) | 0.00–0.50 | WBC, EO% |
| Monocytes (MO%) | 6–13 | Absolute monocyte count (AMC) | 0.10–1.10 | WBC, MO% |
| Basophils (BA%) | 0–1 | Absolute basophil count (ABC) | 0.00–0.20 | WBC, BA% |

Each percentage describes that class’s share of the white cells. Each absolute count is the concentration of cells in that class. Following the [ASCLS worked differential](https://clsjournal.ascls.org/content/30/3/186.full-text.pdf#page=8), multiply WBC in K/µL by the named percentage divided by 100. Round the product to two decimals, half up. At 8.0 K/µL and 60% neutrophils the ANC is 4.80 K/µL. Independently rounded counts can sum to slightly more or less than displayed WBC. Each published absolute interval stands on its own.

## Additional indices

| Measurement | Unit | Female | Male | Derivation and interpretation |
| --- | --- | ---: | ---: | --- |
| Red cell distribution width, standard deviation (RDW-SD) | fL | 35.1–46.3 | 35.1–46.3 | Independent histogram width at 20% of peak height. Neither MCV nor RDW-CV supplies the histogram. |
| Plateletcrit (PCT) | % | 0.18–0.37 | 0.16–0.35 | Platelet volume fraction expressed as a percentage. PLT × MPV / 10,000. Round once to hundredths. |
| Platelet large cell ratio (P-LCR) | % | 17.8–47.8 | 17.6–47.0 | Independent percentage of platelets larger than 12 fL under this method. MPV cannot determine the fraction. |

[OHSU CBC](https://www.ohsu.edu/lab-services/cbc-differential) supplies RDW-SD for ages 0–150. The [RDW review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7315702/) describes histogram measurement. The [UK Sysmex XN-10 study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6517618/) supplies the PCT equation and sex-specific comparisons for PCT and P-LCR in its 16–91 year sample. Platelet indices depend on analyzer technology. Iowa MPV is retained. The exercise does not harmonize platforms.

PLT in K/µL has the same numeric scale as 10⁹/L. Multiplying by MPV in 10⁻¹⁵ L and converting to percent gives a factor of 10⁻⁴. For 250 K/µL and 10.2 fL, the unrounded 0.255% displays as 0.26%. The worksheet rejects platelet volume above 100% and P-LCR outside 0–100%. RDW-SD and P-LCR use tenths.

## Sampling

Reserve locked shares and allocate the remainder in whole points. Guided mode intersects each percentage interval with the integer shares that put the rounded absolute count inside its own interval at the drawn WBC. Reserve the remaining minimums and maximums before drawing each free share. Random mode favors the expanded exercise windows and permits departures to respect locks and the exact sum. Validate all red cell indices and plateletcrit as well. The sampler is an arithmetic exercise. It cannot predict prevalence, morphology or physiological coherence.
