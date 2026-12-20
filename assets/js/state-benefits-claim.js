/**
 * How to Claim guides for the state benefits finder.
 * Dollar caps, income limits, and homestead values are left to the county or
 * state office when those figures change or are set locally.
 */
import { VA_BENEFIT_LETTER_URL } from './state-benefits-claim-urls.js';

export { VA_BENEFIT_LETTER_URL };

const PROPERTY_OFFICE = {
  AL: 'county revenue commissioner or tax assessor',
  AK: 'borough or city assessor',
  AZ: 'county assessor',
  AR: 'county collector',
  CA: 'county assessor',
  CO: 'county assessor',
  CT: 'town assessor',
  DE: 'county tax office',
  DC: 'Office of Tax and Revenue',
  FL: 'county property appraiser',
  GA: 'county tax commissioner',
  HI: 'county real property tax office',
  ID: 'county assessor',
  IL: 'county assessor',
  IN: 'county auditor',
  IA: 'county assessor',
  KS: 'county clerk',
  KY: 'Property Valuation Administrator (PVA) office',
  LA: 'parish assessor',
  ME: 'town assessor',
  MD: 'State Department of Assessments and Taxation',
  MA: 'city or town assessor',
  MI: 'local assessor',
  MN: 'county assessor',
  MS: 'county tax assessor',
  MO: 'Missouri Department of Revenue and the county',
  MT: 'Montana Department of Revenue',
  NE: 'county assessor',
  NV: 'county assessor',
  NH: 'town or city assessing office',
  NJ: 'municipal tax assessor',
  NM: 'county assessor',
  NY: 'local assessor',
  NC: 'county assessor',
  ND: 'county tax office',
  OH: 'county auditor',
  OK: 'county assessor',
  OR: 'county assessor',
  PA: 'county assessment office and the DMVA',
  RI: 'city or town assessor',
  SC: 'county auditor',
  SD: 'county director of equalization',
  TN: 'county trustee and the state comptroller',
  TX: 'county appraisal district',
  UT: 'county recorder or assessor',
  VT: 'town lister or assessor',
  VA: 'local commissioner of the revenue',
  WA: 'county assessor',
  WV: 'county assessor',
  WI: 'Wisconsin Department of Revenue',
  WY: 'county assessor',
};

const VEHICLE_OFFICE = {
  AL: 'county licensing office',
  AK: 'Alaska Division of Motor Vehicles',
  AZ: 'Arizona Department of Transportation Motor Vehicle Division',
  AR: 'Arkansas Department of Finance and Administration',
  CA: 'California DMV',
  CO: 'county motor vehicle office',
  CT: 'Connecticut DMV and the town',
  DE: 'Delaware DMV',
  DC: 'DC DMV',
  FL: 'county tax collector',
  GA: 'county tag office',
  HI: 'county motor vehicle office',
  ID: 'county DMV',
  IL: 'Illinois Secretary of State',
  IN: 'Indiana BMV',
  IA: 'county treasurer',
  KS: 'county treasurer',
  KY: 'county clerk',
  LA: 'Louisiana OMV',
  ME: 'Maine BMV',
  MD: 'Maryland MVA',
  MA: 'Massachusetts RMV and the city or town',
  MI: 'Michigan Secretary of State',
  MN: 'Minnesota Driver and Vehicle Services',
  MS: 'county tax collector',
  MO: 'Missouri Department of Revenue',
  MT: 'county treasurer',
  NE: 'county treasurer',
  NV: 'Nevada DMV and the county assessor',
  NH: 'New Hampshire DMV',
  NJ: 'New Jersey MVC',
  NM: 'New Mexico MVD',
  NY: 'New York DMV',
  NC: 'NCDMV',
  ND: 'North Dakota Department of Transportation',
  OH: 'Ohio BMV',
  OK: 'Service Oklahoma',
  OR: 'Oregon DMV',
  PA: 'PennDOT',
  RI: 'Rhode Island DMV',
  SC: 'county auditor and SCDMV',
  SD: 'county treasurer',
  TN: 'county clerk',
  TX: 'county tax assessor-collector',
  UT: 'Utah DMV',
  VT: 'Vermont DMV',
  VA: 'Virginia DMV and the locality',
  WA: 'Washington Department of Licensing',
  WV: 'West Virginia DMV',
  WI: 'Wisconsin DMV',
  WY: 'county treasurer',
};

const OUTDOORS_OFFICE = {
  AL: 'Alabama Department of Conservation and Natural Resources',
  AK: 'Alaska Department of Fish and Game',
  AZ: 'Arizona Game and Fish Department and Arizona State Parks',
  AR: 'Arkansas Game and Fish Commission',
  CA: 'California Department of Fish and Wildlife and State Parks',
  CO: 'Colorado Parks and Wildlife',
  CT: 'Connecticut DEEP',
  DE: 'Delaware DNREC',
  DC: 'DC Department of Energy and Environment',
  FL: 'Florida Fish and Wildlife Conservation Commission and Florida State Parks',
  GA: 'Georgia Department of Natural Resources',
  HI: 'Hawaii DLNR',
  ID: 'Idaho Fish and Game',
  IL: 'Illinois Department of Natural Resources',
  IN: 'Indiana DNR',
  IA: 'Iowa DNR',
  KS: 'Kansas Department of Wildlife and Parks',
  KY: 'Kentucky Department of Fish and Wildlife Resources',
  LA: 'Louisiana Department of Wildlife and Fisheries',
  ME: 'Maine Department of Inland Fisheries and Wildlife',
  MD: 'Maryland DNR',
  MA: 'MassWildlife',
  MI: 'Michigan DNR',
  MN: 'Minnesota DNR',
  MS: 'Mississippi Department of Wildlife, Fisheries, and Parks',
  MO: 'Missouri Department of Conservation',
  MT: 'Montana Fish, Wildlife and Parks',
  NE: 'Nebraska Game and Parks Commission',
  NV: 'Nevada Department of Wildlife',
  NH: 'New Hampshire Fish and Game',
  NJ: 'New Jersey Fish and Wildlife',
  NM: 'New Mexico Department of Game and Fish',
  NY: 'New York DEC',
  NC: 'North Carolina Wildlife Resources Commission',
  ND: 'North Dakota Game and Fish',
  OH: 'Ohio Division of Wildlife',
  OK: 'Oklahoma Department of Wildlife Conservation',
  OR: 'Oregon Department of Fish and Wildlife',
  PA: 'Pennsylvania Game Commission and Fish and Boat Commission',
  RI: 'Rhode Island DEM',
  SC: 'South Carolina DNR',
  SD: 'South Dakota Game, Fish and Parks',
  TN: 'Tennessee Wildlife Resources Agency',
  TX: 'Texas Parks and Wildlife Department',
  UT: 'Utah Division of Wildlife Resources',
  VT: 'Vermont Fish and Wildlife',
  VA: 'Virginia DWR',
  WA: 'Washington Department of Fish and Wildlife',
  WV: 'West Virginia DNR',
  WI: 'Wisconsin DNR',
  WY: 'Wyoming Game and Fish Department',
};

const TAX_OFFICE = {
  AL: 'Alabama Department of Revenue',
  AK: 'Alaska has no state income tax',
  AZ: 'Arizona Department of Revenue',
  AR: 'Arkansas Department of Finance and Administration',
  CA: 'California Franchise Tax Board',
  CO: 'Colorado Department of Revenue',
  CT: 'Connecticut Department of Revenue Services',
  DE: 'Delaware Division of Revenue',
  DC: 'DC Office of Tax and Revenue',
  FL: 'Florida has no state personal income tax',
  GA: 'Georgia Department of Revenue',
  HI: 'Hawaii Department of Taxation',
  ID: 'Idaho State Tax Commission',
  IL: 'Illinois Department of Revenue',
  IN: 'Indiana Department of Revenue',
  IA: 'Iowa Department of Revenue',
  KS: 'Kansas Department of Revenue',
  KY: 'Kentucky Department of Revenue',
  LA: 'Louisiana Department of Revenue',
  ME: 'Maine Revenue Services',
  MD: 'Comptroller of Maryland',
  MA: 'Massachusetts Department of Revenue',
  MI: 'Michigan Department of Treasury',
  MN: 'Minnesota Department of Revenue',
  MS: 'Mississippi Department of Revenue',
  MO: 'Missouri Department of Revenue',
  MT: 'Montana Department of Revenue',
  NE: 'Nebraska Department of Revenue',
  NV: 'Nevada has no state personal income tax',
  NH: 'New Hampshire Department of Revenue Administration',
  NJ: 'New Jersey Division of Taxation',
  NM: 'New Mexico Taxation and Revenue Department',
  NY: 'New York State Department of Taxation and Finance',
  NC: 'North Carolina Department of Revenue',
  ND: 'North Dakota Office of State Tax Commissioner',
  OH: 'Ohio Department of Taxation',
  OK: 'Oklahoma Tax Commission',
  OR: 'Oregon Department of Revenue',
  PA: 'Pennsylvania Department of Revenue',
  RI: 'Rhode Island Division of Taxation',
  SC: 'South Carolina Department of Revenue',
  SD: 'South Dakota has no state income tax',
  TN: 'Tennessee has no tax on wages or pensions',
  TX: 'Texas has no state personal income tax',
  UT: 'Utah State Tax Commission',
  VT: 'Vermont Department of Taxes',
  VA: 'Virginia Tax',
  WA: 'Washington Department of Revenue',
  WV: 'West Virginia Tax Division',
  WI: 'Wisconsin Department of Revenue',
  WY: 'Wyoming has no state personal income tax',
};

const DOCUMENTS = {
  'property-tax': [
    'DD-214 or other discharge papers showing character of service',
    'VA Benefit Summary and Service Verification Letter with the current rating, and P&T or TDIU if the rule requires it',
    'Proof the home is the primary residence, such as a deed, tax bill, or homestead filing',
    'Photo ID and proof of state residency',
  ],
  'income-tax': [
    'VA Benefit Summary letter if a state form asks for proof of disability compensation',
    'Form 1099-R or military retirement statement if the question is about retirement pay',
    'The current state income-tax return and instructions for this tax year',
  ],
  vehicles: [
    'DD-214 or other discharge papers',
    'VA Benefit Summary letter if the plate or fee waiver depends on a rating',
    'Vehicle title or registration in the veteran’s name, or as the state requires',
    'Proof of state residency and a photo ID',
  ],
  outdoors: [
    'DD-214 or other proof of veteran status if the license is a veteran license',
    'VA Benefit Summary letter if a free or reduced license depends on a rating',
    'Proof of state residency',
    'Photo ID',
  ],
  education: [
    'DD-214 or other discharge papers for the veteran',
    'VA Benefit Summary letter if the school program depends on a rating, P&T, or a service-connected death',
    'Proof of state residency for the student',
    'The college or university financial-aid or veterans-certifying office application',
  ],
  homes: [
    'DD-214 or other discharge papers',
    'VA Benefit Summary letter if admission depends on a rating or service-connected condition',
    'Medical or care-need records the home asks for',
    'Photo ID and proof of state residency',
  ],
  employment: [
    'DD-214 or other discharge papers',
    'VA letter showing a service-connected rating if the preference uses disability points',
    'The state job application and any veterans-preference form',
  ],
};

function propertyOffice(state) {
  return PROPERTY_OFFICE[state.id] || 'county assessor';
}

function vehicleOffice(state) {
  return VEHICLE_OFFICE[state.id] || 'state DMV or local tag office';
}

function outdoorsOffice(state) {
  return OUTDOORS_OFFICE[state.id] || 'state wildlife or parks agency';
}

function taxOffice(state) {
  return TAX_OFFICE[state.id] || 'state tax agency';
}

function noPersonalIncomeTax(state) {
  return ['AK', 'FL', 'NV', 'NH', 'SD', 'TN', 'TX', 'WA', 'WY'].includes(state.id);
}

function gateSentence(item) {
  const bits = [];
  if (item.label) bits.push('This card is marked: ' + item.label + '.');
  if (/P&T/.test(item.label || '') || /permanent and total/i.test(item.summary || '')) {
    bits.push('A 100% rating that is not permanent and total may not unlock this rule. Turn on 100% P&T only when the VA letter says permanent and total.');
  }
  if (/TDIU|unemployability/i.test(item.summary || '')) {
    bits.push('If the rule mentions unemployability, TDIU paid at the 100% rate can matter. Confirm that with the office that grants the benefit.');
  }
  return bits.join(' ');
}

function howItWorks(state, item) {
  const countyNote = 'The county, parish, town, or local office sets the exact dollar figure, income cap, or filing deadline when the state leaves that amount local or updates it each year. This page does not store those changing amounts.';
  if (item.category === 'property-tax') {
    return item.summary + ' The benefit is a homestead or primary-residence tax break, not a payment from VA. It usually applies to the home the veteran owns and lives in. A surviving spouse can keep some homestead rules after the veteran dies, but only when the state or locality says so. ' + countyNote + ' ' + gateSentence(item);
  }
  if (item.category === 'income-tax') {
    if (item.id === 'va-pay-tax') {
      return 'VA disability compensation is not included in federal taxable income, and ' + state.name + ' does not tax that VA disability pay. Military retired pay is a separate question and is covered on the military-retirement card. Keep the VA Benefit Summary letter with tax records in case a preparer asks for proof.';
    }
    if (item.id === 'extra-tax') {
      return item.summary + ' This is a state tax rule, not a VA payment. Confirm the current form, registry, and any rating or residency rule with ' + taxOffice(state) + ' and ' + state.agency + '.';
    }
    if (noPersonalIncomeTax(state)) {
      return item.summary + ' This card is about state income tax on military retirement pay, not VA disability compensation. ' + state.name + ' does not levy a personal income tax on this pay. Keep the retirement statement with your records. Confirm later-year rules with ' + state.agency + ' if the state tax picture changes.';
    }
    return item.summary + ' This card is about state income tax on military retirement pay, not VA disability compensation. Age, years of service, and income can change the result. Confirm the current tax-year rule with ' + taxOffice(state) + '.';
  }
  if (item.category === 'vehicles') {
    return item.summary + ' Specialty plates and fee or tax relief are handled by the motor-vehicle office, not by VA. Some rules cover one vehicle, a jointly owned vehicle, or a surviving spouse. The office that issues the plate decides the current fee. ' + gateSentence(item);
  }
  if (item.category === 'outdoors') {
    return item.summary + ' Hunting, fishing, and park benefits are licenses or passes, not cash. Residency, rating, and whether the license is free or reduced can all matter. Buy or renew through ' + outdoorsOffice(state) + ', and confirm the current fee before you go afield.';
  }
  if (item.category === 'education') {
    return item.summary + ' State education benefits are separate from the federal GI Bill. A spouse or dependent child may qualify only when the published rule covers that family member. The college financial-aid office or veterans-certifying official applies the current tuition rule. Confirm residency, rating, and any remaining credit hours with the school and ' + state.agency + '.';
  }
  if (item.category === 'homes') {
    return item.summary + ' State veterans homes set their own admission rules, including residency, discharge, care needs, and whether a spouse can apply. This is long-term or residential care, not a VA disability rating decision. Call ' + state.agency + ' for the current application packet.';
  }
  return item.summary + ' Veterans preference is a hiring rule for state or public jobs. It can add points, require an interview, or give a tie-break, depending on the state. Disability preference usually needs a VA rating letter. Apply through the state personnel or jobs portal and attach the discharge papers the posting asks for.';
}

function stepsFor(state, item) {
  const agency = state.agency;
  if (item.category === 'property-tax') {
    return [
      'Download the VA Benefit Summary letter and gather the DD-214, deed or tax bill, and photo ID.',
      'Ask the ' + propertyOffice(state) + ' for the current homestead form, deadline, and any income or value limit. That office sets the local dollar figure.',
      'File the exemption with the ' + propertyOffice(state) + ' for the primary residence. Keep a copy of what you filed.',
      'If the rating, P&T status, or ownership changes, tell the same office. Call ' + agency + ' at ' + state.phoneDisplay + ' if you need help finding the right local office.',
    ];
  }
  if (item.category === 'income-tax') {
    if (item.id === 'va-pay-tax') {
      return [
        'Keep VA disability compensation off the federal return and off any state return as tax-free income.',
        'Download the VA Benefit Summary letter if a preparer or state form asks for proof of the disability rating or compensation.',
        noPersonalIncomeTax(state)
          ? state.name + ' does not levy a personal income tax, so there is no state income-tax form for this card.'
          : 'Confirm with ' + taxOffice(state) + ' that the current state instructions still leave VA disability compensation untaxed.',
        'Call ' + agency + ' at ' + state.phoneDisplay + ' if you need help finding the tax office.',
      ];
    }
    if (item.id === 'extra-tax') {
      return [
        'Read the current extra-tax rule on the ' + agency + ' site.',
        'Download the VA Benefit Summary letter if the exemption depends on a rating or a veterans registry.',
        'File or register with ' + taxOffice(state) + ' if that office runs the exemption.',
        'Call ' + agency + ' at ' + state.phoneDisplay + ' to confirm the current form.',
      ];
    }
    if (noPersonalIncomeTax(state)) {
      return [
        state.name + ' does not levy a personal income tax on military retirement pay. There is no state income-tax form to file for this card.',
        'Keep the retirement 1099-R with your records.',
        'VA disability compensation is a separate card and stays tax-free.',
        'Call ' + agency + ' at ' + state.phoneDisplay + ' if you need the current state tax picture confirmed.',
      ];
    }
    return [
      'Read the current military-retirement instructions from ' + taxOffice(state) + ' for this tax year.',
      'Keep the retirement 1099-R and, if a form asks for proof of service, the DD-214.',
      'VA disability compensation is a separate card and stays tax-free.',
      'Call ' + agency + ' at ' + state.phoneDisplay + ' if you need a state veterans office to point you to the tax unit.',
    ];
  }
  if (item.category === 'vehicles') {
    return [
      'Download the VA Benefit Summary letter if the plate or fee waiver depends on a rating.',
      'Ask the ' + vehicleOffice(state) + ' which veteran or disabled-veteran plate you can request and which fees can be waived.',
      'Apply with the DD-214, VA letter, title or registration, and proof of residency.',
      'Renew on the office’s schedule. Call ' + agency + ' at ' + state.phoneDisplay + ' if the tag office asks for a state certification.',
    ];
  }
  if (item.category === 'outdoors') {
    return [
      'Check the current veteran or disabled-veteran license rule with ' + outdoorsOffice(state) + '.',
      'Gather residency proof and, if the license depends on a rating, the VA Benefit Summary letter.',
      'Apply through the wildlife or parks office, or the license vendor that office names.',
      'Call ' + agency + ' at ' + state.phoneDisplay + ' if you need help confirming which license you can request.',
    ];
  }
  if (item.category === 'education') {
    return [
      'Ask the college financial-aid office or veterans-certifying official which state tuition waiver or scholarship is open for this term.',
      'Download the VA Benefit Summary letter if the program depends on a rating, P&T, or a service-connected death.',
      'Submit the DD-214, residency proof, and the school’s application before the term deadline.',
      'Call ' + agency + ' at ' + state.phoneDisplay + ' to confirm the current state education rule.',
    ];
  }
  if (item.category === 'homes') {
    return [
      'Call ' + agency + ' at ' + state.phoneDisplay + ' and ask for the state veterans home admissions packet.',
      'Gather the DD-214, VA Benefit Summary letter, and the medical records the home lists.',
      'Submit the application to the home or to ' + agency + ', as the packet directs.',
      'Ask whether a spouse can apply and what the current wait and cost rules are.',
    ];
  }
  return [
    'Find the state or public job posting and read the veterans-preference instructions.',
    'Attach the DD-214 and, if the posting uses disability preference, the VA Benefit Summary letter.',
    'Submit the preference form with the application before the posting closes.',
    'Call ' + agency + ' at ' + state.phoneDisplay + ' if you need the current preference rule.',
  ];
}

function applyOffice(state, item) {
  if (item.category === 'property-tax') return propertyOffice(state);
  if (item.category === 'vehicles') return vehicleOffice(state);
  if (item.category === 'outdoors') return outdoorsOffice(state);
  if (item.category === 'income-tax') return noPersonalIncomeTax(state) ? state.agency : taxOffice(state);
  if (item.category === 'education') return 'college financial aid office and ' + state.agency;
  if (item.category === 'homes') return state.agency;
  return 'state personnel or jobs office and ' + state.agency;
}

export function claimGuideFor(state, item) {
  if (!state || !item) return null;
  return {
    howItWorks: howItWorks(state, item),
    documents: DOCUMENTS[item.category] || DOCUMENTS.employment,
    steps: stepsFor(state, item),
    applyOffice: applyOffice(state, item),
    applyUrl: state.url,
    applyLabel: 'Open ' + state.agency,
    phone: state.phone,
    phoneDisplay: state.phoneDisplay,
    letterUrl: VA_BENEFIT_LETTER_URL,
    letterLabel: 'Download VA Benefit Summary Letter',
  };
}

export function claimUrls() {
  return [VA_BENEFIT_LETTER_URL];
}
