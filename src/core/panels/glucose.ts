import { measure, review, source, type Panel } from './model'
const fasting = source(
  'Ohio State Wexner · LAB81',
  'Fasting plasma glucose',
  'https://theohiostatelabs.testcatalog.org/show/LAB81',
)
const random = source(
  'University of Iowa · LAB82',
  'Random glucose',
  'https://www.healthcare.uiowa.edu/path_handbook/handbook/test883.html',
)
const post = source(
  'Covenant HealthCare · LAB10082',
  'Two-hour postprandial glucose',
  'https://covenantlab.testcatalog.org/show/LAB10082-1',
)
const testing = source(
  'NIDDK · Glucose tests',
  'Sample contexts and decision thresholds',
  'https://www.niddk.nih.gov/health-information/diabetes/overview/tests-diagnosis',
)
const uw = source(
  'UW Medicine · A1C',
  'Whole blood HbA1c by HPLC',
  'https://testguide.labmed.uw.edu/view/A1C?tabs=no',
)
const a1c = source(
  'NIDDK · The A1C test',
  'Glycation and limitations',
  'https://www.niddk.nih.gov/health-information/diagnostic-tests/a1c-test',
)
export const glucose: Panel = {
  title: 'Blood Glucose',
  short: 'Glucose',
  category: 'Clinical biochemistry',
  review,
  sources: [fasting, random, post, testing],
  note: 'Separate plasma samples. Fasting follows at least 8 hours without calories. Random is untimed. Post-meal is 2 hours after starting a high-carbohydrate meal, not an OGTT.',
  profiles: [
    {
      id: 'adult',
      name: 'Adult · Ohio State / Iowa / Covenant',
      fields: [
        measure(
          'fasting',
          'Fasting',
          'Fasting plasma glucose',
          'mg/dL',
          0,
          [70, 99],
          'This Ohio State example requires at least eight hours without caloric intake.',
          fasting,
        ),
        measure(
          'random',
          'Random',
          'Random plasma glucose',
          'mg/dL',
          0,
          [65, 139],
          'The Iowa profile compares a sample taken without a required interval since the last meal.',
          random,
        ),
        measure(
          'post',
          '2 h post-meal',
          'Two-hour postprandial glucose',
          'mg/dL',
          0,
          [70, 139],
          'The Covenant sample is taken two hours after starting a high-carbohydrate meal. An oral glucose tolerance test uses a different protocol.',
          post,
        ),
      ],
    },
  ],
}
export const hba1c: Panel = {
  title: 'HbA1c',
  short: 'HbA1c',
  category: 'Endocrinology',
  review,
  sources: [uw, a1c, testing],
  note: 'UW whole blood HPLC reference interval. A flag compares only this interval. Clinical decision thresholds are separate and are not applied.',
  profiles: [
    {
      id: 'adult',
      name: 'Adult · UW Medicine HPLC',
      fields: [
        measure(
          'a1c',
          'HbA1c',
          'Glycated hemoglobin',
          '%',
          1,
          [4, 5.6],
          'HbA1c is the percentage of hemoglobin with glucose attached. It reflects roughly three months of glucose exposure. Changes in red cell lifespan can affect it. No single glucose result determines this value.',
          a1c,
          { max: 100 },
        ),
      ],
    },
  ],
}
