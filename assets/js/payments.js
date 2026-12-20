/**
 * Verified VA.gov disability compensation rates.
 * 2027 effective December 1, 2026. 2026 effective December 1, 2025.
 * 2025 effective December 1, 2024. Historical tables for 2024, 2023, 2022,
 * and 2021 are the published VA.gov past-rate figures, used for multi-year
 * retro estimates. Amounts are stored in cents. Nothing in this file is
 * estimated or rounded.
 */

const STEPS = [30, 40, 50, 60, 70, 80, 90, 100];

function column(amounts) {
  const out = {};
  STEPS.forEach((step, index) => {
    out[step] = amounts[index];
  });
  return out;
}

function table(alone, spouse, child, spouseChild, oneParent, twoParents, spouse1Parent, spouse2Parents, addedChild, schoolChild, spouseAA) {
  return {
    alone,
    spouse: column(spouse),
    child: column(child),
    spouseChild: column(spouseChild),
    oneParent: column(oneParent),
    twoParents: column(twoParents),
    spouse1Parent: column(spouse1Parent),
    spouse2Parents: column(spouse2Parents),
    addedChild: column(addedChild),
    schoolChild: column(schoolChild),
    spouseAA: column(spouseAA),
  };
}

/** Dollars to cents, for the published two-decimal rates. */
export function toCents(dollars) {
  return Math.round(dollars * 100);
}

export const RATE_TABLES = {
  2027: table(
    { 10: 186.92, 20: 369.50, 30: 572.36, 40: 824.49, 50: 1173.68, 60: 1486.68, 70: 1873.55, 80: 2177.83, 90: 2447.34, 100: 4080.37 },
    [640.36, 915.49, 1286.68, 1622.68, 2032.55, 2359.83, 2651.34, 4307.87],
    [617.36, 884.49, 1249.68, 1577.68, 1979.55, 2298.83, 2583.34, 4232.51],
    [690.36, 981.49, 1370.68, 1722.68, 2148.55, 2492.83, 2801.34, 4474.47],
    [626.36, 897.49, 1264.68, 1595.68, 2000.55, 2383.83, 2611.34, 4262.95],
    [680.36, 970.49, 1355.68, 1704.68, 2127.55, 2469.83, 2775.34, 4445.53],
    [694.36, 988.49, 1377.68, 1731.68, 2159.55, 2505.83, 2815.34, 4490.45],
    [748.36, 1061.49, 1468.68, 1840.68, 2286.55, 2651.83, 2979.34, 4673.03],
    [33, 45, 56, 67, 79, 90, 101, 113.04],
    [109, 146, 182, 219, 255, 292, 328, 365.14],
    [62, 83, 105, 125, 146, 166, 188, 208.66],
  ),
  2026: table(
    { 10: 180.42, 20: 356.66, 30: 552.47, 40: 795.84, 50: 1132.90, 60: 1435.02, 70: 1808.45, 80: 2102.15, 90: 2362.30, 100: 3938.58 },
    [617.47, 882.84, 1241.90, 1566.02, 1961.45, 2277.15, 2559.30, 4158.17],
    [596.47, 853.84, 1205.90, 1523.02, 1910.45, 2219.15, 2494.30, 4085.43],
    [666.47, 947.84, 1322.90, 1663.02, 2074.45, 2406.15, 2704.30, 4318.99],
    [604.47, 865.84, 1220.90, 1540.02, 1931.45, 2242.15, 2520.30, 4114.82],
    [656.47, 935.84, 1308.90, 1645.02, 2054.45, 2382.15, 2678.30, 4291.06],
    [669.47, 952.84, 1329.90, 1671.02, 2084.45, 2417.15, 2717.30, 4334.41],
    [721.47, 1022.84, 1417.90, 1776.02, 2207.45, 2557.15, 2875.30, 4510.65],
    [32, 43, 54, 65, 76, 87, 98, 109.11],
    [105, 140, 176, 211, 246, 281, 317, 352.45],
    [61, 81, 101, 121, 141, 161, 181, 201.41],
  ),
  2025: table(
    { 10: 175.51, 20: 346.95, 30: 537.42, 40: 774.16, 50: 1102.04, 60: 1395.93, 70: 1759.19, 80: 2044.89, 90: 2297.96, 100: 3831.30 },
    [601.42, 859.16, 1208.04, 1523.93, 1908.19, 2214.89, 2489.96, 4044.91],
    [579.42, 831.16, 1173.04, 1480.93, 1858.19, 2158.89, 2425.96, 3974.15],
    [648.42, 922.16, 1287.04, 1617.93, 2018.19, 2340.89, 2630.96, 4201.35],
    [588.42, 842.16, 1187.04, 1497.93, 1879.19, 2181.89, 2451.96, 4002.74],
    [639.42, 910.16, 1272.04, 1599.93, 1999.19, 2318.89, 2605.96, 4174.18],
    [652.42, 927.16, 1293.04, 1625.93, 2028.19, 2351.89, 2643.96, 4216.35],
    [703.42, 995.16, 1378.04, 1727.93, 2148.19, 2488.89, 2797.96, 4387.79],
    [31, 42, 53, 63, 74, 84, 95, 106.14],
    [102, 137, 171, 205, 239, 274, 308, 342.85],
    [58, 78, 98, 117, 137, 157, 176, 195.92],
  ),
  2024: table(
    { 10: 171.23, 20: 338.49, 30: 524.31, 40: 755.28, 50: 1075.16, 60: 1361.88, 70: 1716.28, 80: 1995.01, 90: 2241.91, 100: 3737.85 },
    [586.31, 838.28, 1179.16, 1486.88, 1861.28, 2161.01, 2428.91, 3946.25],
    [565.31, 810.28, 1144.16, 1444.88, 1813.28, 2106.01, 2366.91, 3877.22],
    [632.31, 899.28, 1255.16, 1577.88, 1968.28, 2283.01, 2565.91, 4098.87],
    [574.31, 821.28, 1158.16, 1461.88, 1833.28, 2128.01, 2391.91, 3905.11],
    [624.31, 887.28, 1241.16, 1561.88, 1950.28, 2261.01, 2541.91, 4072.37],
    [636.31, 904.28, 1262.16, 1586.88, 1978.28, 2294.01, 2578.91, 4113.51],
    [686.31, 970.28, 1345.16, 1686.88, 2095.28, 2427.01, 2728.91, 4280.77],
    [31, 41, 51, 62, 72, 82, 93, 103.55],
    [100, 133, 167, 200, 234, 267, 301, 334.49],
    [57, 76, 95, 114, 134, 153, 172, 191.14],
  ),
  2023: table(
    { 10: 165.92, 20: 327.99, 30: 508.05, 40: 731.86, 50: 1041.82, 60: 1319.65, 70: 1663.06, 80: 1933.15, 90: 2172.39, 100: 3621.95 },
    [568.05, 811.86, 1141.82, 1440.65, 1804.06, 2094.15, 2353.39, 3823.89],
    [548.05, 785.86, 1108.82, 1400.65, 1757.06, 2041.15, 2293.39, 3757.00],
    [612.05, 870.86, 1215.82, 1528.65, 1907.06, 2212.15, 2486.39, 3971.78],
    [556.05, 795.86, 1122.82, 1416.65, 1776.06, 2062.15, 2317.39, 3784.02],
    [604.05, 859.86, 1203.82, 1513.65, 1889.06, 2191.15, 2462.39, 3946.09],
    [616.05, 875.86, 1222.82, 1537.65, 1917.06, 2223.15, 2498.39, 3985.96],
    [664.05, 939.86, 1303.82, 1634.65, 2030.06, 2353.15, 2643.39, 4148.03],
    [30, 40, 50, 60, 70, 80, 90, 100.34],
    [97, 129, 162, 194, 226, 259, 291, 324.12],
    [56, 74, 93, 111, 130, 148, 167, 185.21],
  ),
  2022: table(
    { 10: 152.64, 20: 301.74, 30: 467.39, 40: 673.28, 50: 958.44, 60: 1214.03, 70: 1529.95, 80: 1778.43, 90: 1998.52, 100: 3332.06 },
    [522.39, 747.28, 1050.44, 1325.03, 1659.95, 1926.43, 2165.52, 3517.84],
    [504.39, 722.28, 1020.44, 1288.03, 1615.95, 1877.43, 2109.52, 3456.30],
    [563.39, 801.28, 1118.44, 1407.03, 1754.95, 2035.43, 2287.52, 3653.89],
    [511.39, 732.28, 1032.44, 1303.03, 1633.95, 1897.43, 2132.52, 3481.16],
    [555.39, 791.28, 1106.44, 1392.03, 1737.95, 2016.43, 2266.52, 3630.26],
    [566.39, 806.28, 1124.44, 1414.03, 1763.95, 2045.43, 2299.52, 3666.94],
    [610.39, 865.28, 1198.44, 1503.03, 1867.95, 2164.43, 2433.52, 3816.04],
    [27, 36, 46, 55, 64, 73, 83, 92.31],
    [89, 119, 149, 178, 208, 238, 268, 298.18],
    [51, 68, 86, 102, 119, 136, 153, 170.38],
  ),
  2021: table(
    { 10: 144.14, 20: 284.93, 30: 441.35, 40: 635.77, 50: 905.04, 60: 1146.39, 70: 1444.71, 80: 1679.35, 90: 1887.18, 100: 3146.42 },
    [493.35, 705.77, 992.04, 1251.39, 1566.71, 1819.35, 2044.18, 3321.85],
    [476.35, 681.77, 963.04, 1216.39, 1526.71, 1772.35, 1992.18, 3263.74],
    [532.35, 756.77, 1056.04, 1328.39, 1656.71, 1922.35, 2160.18, 3450.32],
    [483.35, 691.77, 975.04, 1230.39, 1542.71, 1791.35, 2013.18, 3287.21],
    [525.35, 747.77, 1045.04, 1314.39, 1640.71, 1903.35, 2139.18, 3428.00],
    [535.35, 761.77, 1062.04, 1335.39, 1664.71, 1931.35, 2170.18, 3462.64],
    [577.35, 817.77, 1132.04, 1419.39, 1762.71, 2043.45, 2296.18, 3603.43],
    [26, 34, 43, 52, 61, 69, 78, 87.17],
    [84, 112, 140, 168, 197, 225, 253, 281.57],
    [48, 64, 81, 96, 113, 129, 145, 160.89],
  ),
};

/** 2027 SMC, veteran alone, effective December 1, 2026. SMC-K is an add-on, up to three. */
export const SMC_2027 = {
  effective: '2026-12-01',
  K: toCents(144.91),
  L: toCents(5077.26),
  S: toCents(4567.24),
  OP: toCents(7124.70),
  R1: toCents(10180.65),
  R2: toCents(11677.45),
};

/** Chapter 35 DEA, October 1, 2026 through September 30, 2027. */
export const CH35_RATES = {
  period: 'October 1, 2026 – September 30, 2027',
  full: toCents(1621),
  threeQuarter: toCents(1281),
  half: toCents(939),
};

/**
 * 2026 VA.gov basic surviving-spouse DIC rate.
 * There is no verified 2027 DIC figure in this calculator.
 */
export const DIC_2026_BASIC_SPOUSE_CENTS = toCents(1699.36);
export const DIC_NOTE = '2026 VA.gov basic surviving-spouse rate of $1,699.36, pending the 2027 COLA update. This is not a 2027 amount.';

export function formatMoney(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100).toLocaleString('en-US');
  const rem = String(abs % 100).padStart(2, '0');
  return `${sign}$${dollars}.${rem}`;
}

export function parseIso(value) {
  const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day > last) return null;
  return { year, month, day };
}

function isoMonth(year, month, day = 1) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** VA pays from the first day of the month after the effective date. No partial month. */
export function paymentStart(effectiveDate) {
  const date = parseIso(effectiveDate);
  if (!date) return null;
  let month = date.month + 1;
  let year = date.year;
  if (month === 13) {
    month = 1;
    year += 1;
  }
  return { year, month, day: 1, iso: isoMonth(year, month, 1) };
}

/** December uses the rate year that became effective on December 1 of that calendar year. */
export function rateYearFor(year, month) {
  return month === 12 ? year + 1 : year;
}

/**
 * Monthly rate for a published household column.
 * children counts children under 18. The first is in the base column. Each further child uses the add-on.
 * schoolChildren each use the over-18 schoolchild add-on.
 * A mix of children and parents is not in the verified tables, so it is not priced.
 */
export function rateFor(year, percent, household = {}) {
  const rates = RATE_TABLES[year];
  if (!rates) return { ok: false, reason: `No verified rate table for ${year}.` };
  const pct = Number(percent);
  if (pct === 0) return { ok: true, cents: 0, note: 'A 0% rating has no monthly compensation in these tables.' };
  if (rates.alone[pct] == null) return { ok: false, reason: 'That rating is not a 10-percent step in the verified tables.' };
  const spouse = Boolean(household.spouse);
  const parents = Math.min(2, Number(household.parents) || 0);
  const children = Math.max(0, Number(household.children) || 0);
  const school = Math.max(0, Number(household.schoolChildren) || 0);
  if (pct < 30 && (spouse || parents || children || school || household.spouseAidAttendance)) {
    return {
      ok: true,
      cents: toCents(rates.alone[pct]),
      note: 'Dependent rates in these tables start at 30%. The veteran-alone rate is used.',
    };
  }
  if (parents > 0 && (children > 0 || school > 0)) {
    return { ok: false, reason: 'The verified tables have no column for children and parents together.' };
  }
  let dollars;
  if (parents === 2 && spouse) dollars = rates.spouse2Parents[pct];
  else if (parents === 1 && spouse) dollars = rates.spouse1Parent[pct];
  else if (parents === 2) dollars = rates.twoParents[pct];
  else if (parents === 1) dollars = rates.oneParent[pct];
  else if (spouse && children >= 1) dollars = rates.spouseChild[pct];
  else if (children >= 1) dollars = rates.child[pct];
  else if (spouse) dollars = rates.spouse[pct];
  else dollars = rates.alone[pct];
  let cents = toCents(dollars);
  const extraKids = children > 0 ? children - 1 : 0;
  if (extraKids) cents += extraKids * toCents(rates.addedChild[pct]);
  if (school) cents += school * toCents(rates.schoolChild[pct]);
  if (spouse && household.spouseAidAttendance && pct >= 30) cents += toCents(rates.spouseAA[pct]);
  return { ok: true, cents };
}

/**
 * Month-by-month difference between a new rating and a prior rating.
 * Estimate only. Actual VA back pay can differ for offsets, drill pay, separation pay, withholdings, or dependent dates.
 */
export function estimateRetro({ priorPercent = 0, newPercent = 0, effectiveDate, throughDate, household = {} } = {}) {
  const start = paymentStart(effectiveDate);
  const end = parseIso(throughDate);
  if (!start || !end) {
    return {
      ok: false,
      reason: 'Enter a valid effective date and through date.',
      months: [],
      totalCents: null,
      warning: 'Enter a valid effective date and through date.',
      note: '',
    };
  }
  const months = [];
  let year = start.year;
  let month = start.month;
  const endKey = end.year * 12 + end.month;
  while (year * 12 + month <= endKey && months.length < 240) {
    const rateYear = rateYearFor(year, month);
    const next = rateFor(rateYear, newPercent, household);
    const prior = rateFor(rateYear, priorPercent, household);
    if (!next.ok || !prior.ok) {
      months.push({
        year,
        month,
        iso: isoMonth(year, month),
        rateYear,
        ok: false,
        reason: next.reason || prior.reason,
      });
    } else {
      months.push({
        year,
        month,
        iso: isoMonth(year, month),
        rateYear,
        ok: true,
        newCents: next.cents,
        priorCents: prior.cents,
        differenceCents: next.cents - prior.cents,
      });
    }
    month += 1;
    if (month === 13) {
      month = 1;
      year += 1;
    }
  }
  const payable = months.filter((row) => row.ok);
  if (!months.length) {
    return {
      ok: false,
      uncovered: false,
      paymentStart: start.iso,
      months,
      totalCents: null,
      estimateOnly: true,
      warning: 'That range has no payable month. VA pays from the first of the month after the effective date.',
      note: 'Estimate only. VA does not pay a partial month. Actual back pay can differ for offsets, drill pay, separation pay, withholdings, or dependent effective dates.',
    };
  }
  const missingTable = months.some((row) => /No verified rate table/.test(row.reason || ''));
  const householdGap = months.find((row) => !row.ok && !/No verified rate table/.test(row.reason || ''));
  const estimateNote = 'Estimate only. VA does not pay a partial month. Actual back pay can differ for offsets, drill pay, separation pay, withholdings, or dependent effective dates.';
  if (missingTable) {
    return {
      ok: false,
      uncovered: true,
      paymentStart: start.iso,
      months,
      totalCents: null,
      estimateOnly: true,
      warning: 'Verified VA.gov rates in this calculator start in December 2020. Months before that are not priced, so a dollar total for this range would be incomplete.',
      note: estimateNote,
    };
  }
  if (householdGap) {
    return {
      ok: false,
      uncovered: false,
      paymentStart: start.iso,
      months,
      totalCents: null,
      estimateOnly: true,
      warning: householdGap.reason,
      note: estimateNote,
    };
  }
  return {
    ok: months.length > 0 && payable.length === months.length,
    uncovered: false,
    paymentStart: start.iso,
    months,
    totalCents: payable.reduce((sum, row) => sum + row.differenceCents, 0),
    estimateOnly: true,
    warning: '',
    note: estimateNote,
  };
}

/** Earliest effective date that is not a continued rating's original date. */
export function defaultEffectiveDate(issues, decisionDate = '') {
  const dates = (issues || [])
    .filter((issue) => issue?.decision !== 'continued' && issue?.isEffectiveDateOriginal !== true)
    .map((issue) => issue.effectiveDate)
    .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(String(date || '')))
    .sort();
  return dates[0] || decisionDate || '';
}

export function emptyHousehold() {
  return { spouse: false, children: 0, schoolChildren: 0, parents: 0, spouseAidAttendance: false };
}
