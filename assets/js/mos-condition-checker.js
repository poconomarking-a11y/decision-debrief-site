(function () {
  var JOBS = [
    { id: "infantry", name: "Infantry", codes: "Army 11B / 11C · Marine 0311 · rifleman roles", search: "infantry 11b 11c 0311 11bravo rifleman grunt", noise: "high", tags: ["noise", "load"] },
    { id: "artillery", name: "Field Artillery", codes: "Army 13B / 13F · Marine 0811 · cannon crews", search: "artillery 13b 13f 13m 0811 cannon fire direction", noise: "high", tags: ["noise", "load"] },
    { id: "engineer", name: "Combat Engineer", codes: "Army 12B · Marine 1371 · sapper / combat engineer", search: "combat engineer 12b 1371 sapper pioneer", noise: "high", tags: ["noise", "load", "chem"] },
    { id: "armor", name: "Armor / Cavalry", codes: "Army 19K / 19D · tanker · cavalry scout", search: "armor cavalry 19k 19d tanker scout abrams bradley", noise: "high", tags: ["noise", "load"] },
    { id: "aviation", name: "Aviation Mechanic / Crew Chief / Flight Line", codes: "Crew chief · 15-series · Navy AD/AM · 2A aircraft maintenance", search: "aviation mechanic crew chief flight line 15t 15u 15r ad am 2a6 2a5 aircraft", noise: "high", tags: ["noise", "chem"] },
    { id: "munitions", name: "Munitions / Ordnance", codes: "Army 89B / 89D · Navy AO · Marine 2311 · EOD", search: "munitions ordnance 89b 89d 2311 ao eod ammo", noise: "high", tags: ["noise", "chem"] },
    { id: "shipboard", name: "Machinist Mate / Boiler Tech / Shipboard Engineering", codes: "Navy MM / BT / EN · engineering ratings", search: "machinist mate boiler technician engineman mm bt en shipboard engineering navy coast guard mk", noise: "high", tags: ["noise", "chem", "asbestos"] },
    { id: "motor", name: "Motor Transport / Heavy Equipment", codes: "Army 88M / 91B · Marine 3531 · vehicle and equipment operators", search: "motor transport heavy equipment 88m 91b 3531 truck driver mechanic", noise: "moderate", tags: ["noise", "load", "chem"] },
    { id: "medic", name: "Medic / Corpsman", codes: "Army 68W · Navy HM · line medic / corpsman", search: "medic corpsman 68w hm hospital corpsman", noise: "moderate", tags: ["noise", "load"] },
    { id: "mp", name: "Military Police / Security", codes: "Army 31B · Marine 5811 · Master-at-Arms · Security Forces", search: "military police mp 31b 5811 master at arms security forces ma", noise: "moderate", tags: ["noise"] },
    { id: "airborne", name: "Airborne / Paratrooper", codes: "Jump status · airborne infantry · parachute rigger support", search: "airborne paratrooper jump 11b airborne rigger 92r", noise: "high", tags: ["noise", "load"] },
    { id: "comms", name: "Communications / Radar / Electronics", codes: "Radio · radar · electronics technician · 25-series", search: "communications radar electronics 25u 25b et it radio", noise: "moderate", tags: ["noise"] },
    { id: "fire", name: "Firefighter / Fuels / POL", codes: "Fire protection · fuels · petroleum · POL", search: "firefighter fuels pol 12m 92f 3e7 abf petroleum", noise: "moderate", tags: ["noise", "chem"] },
    { id: "medical", name: "Medical / Dental", codes: "Clinic · hospital · dental · lab roles", search: "medical dental hospital clinic 68e 68d dental", noise: "low", tags: [] },
    { id: "admin", name: "General / Admin", codes: "Personnel · admin · supply clerk · staff roles", search: "admin general personnel yeoman clerk supply 42a yn", noise: "low", tags: [] }
  ];

  var EXPOSURES = [
    { id: "noise", label: "High noise / firearms / flight line / engine room" },
    { id: "load", label: "Heavy rucking / jumping / physical load" },
    { id: "chem", label: "Fuels / solvents / JP-8 / exhaust / burn pits" },
    { id: "asbestos", label: "Asbestos / shipboard / older facilities" }
  ];

  var ERAS = [
    { id: "pact", label: "PACT Act — burn pits / listed locations", detail: "Iraq, Afghanistan, Kuwait, Saudi Arabia, Qatar, UAE, Bahrain, Oman, Djibouti, Somalia, Syria, Jordan, Lebanon, Yemen, Egypt, Uzbekistan. On or after Aug. 2, 1990 for many Gulf locations; on or after Sept. 11, 2001 for several post-9/11 locations." },
    { id: "gulf", label: "Gulf War undiagnosed / medically unexplained illnesses", detail: "Southwest Asia theater and related locations, 1990 to present. 38 CFR 3.317 and 38 U.S.C. § 1117." },
    { id: "ao", label: "Agent Orange / herbicide exposure", detail: "Vietnam, Blue Water Navy, Thailand bases, Korean DMZ, Guam, Johnston Atoll, C-123 aircraft, and other listed locations." },
    { id: "lejeune", label: "Camp Lejeune / MCAS New River contaminated water", detail: "Aug. 1, 1953 through Dec. 31, 1987, at least 30 days total." },
    { id: "radiation", label: "Radiation / atomic veterans / Enewetak / Palomares / Thule", detail: "Atmospheric nuclear tests, occupation of Hiroshima or Nagasaki, and listed cleanup or response efforts." },
    { id: "none", label: "Cold War / non-deployed / none of the above", detail: "No listed presumptive location. MOS, duty exposures, and secondary patterns can still apply." }
  ];

  var CONDITIONS = [
    { id: "knee", label: "Knee pain / instability" },
    { id: "back", label: "Lower back / lumbar spine" },
    { id: "neck", label: "Neck / cervical spine" },
    { id: "ptsd", label: "PTSD / anxiety / depression" },
    { id: "tinnitus", label: "Tinnitus / hearing loss" },
    { id: "feet", label: "Flat feet / plantar fasciitis" },
    { id: "shoulder", label: "Shoulder injury" },
    { id: "migraine", label: "Migraines / headaches" },
    { id: "tbi", label: "TBI / concussion" },
    { id: "apnea", label: "Sleep apnea" },
    { id: "gerd", label: "GERD / acid reflux" },
    { id: "htn", label: "Hypertension" },
    { id: "dm2", label: "Diabetes Type 2" },
    { id: "radic", label: "Radiculopathy / sciatica" },
    { id: "ibs", label: "IBS / GI issues" }
  ];

  var PACT_RESP = [
    "Asthma diagnosed after service",
    "Chronic rhinitis",
    "Chronic sinusitis",
    "Chronic bronchitis",
    "COPD",
    "Constrictive or obliterative bronchiolitis",
    "Emphysema",
    "Granulomatous disease",
    "Interstitial lung disease",
    "Pleuritis",
    "Pulmonary fibrosis",
    "Sarcoidosis"
  ];
  var PACT_CANCER = [
    "Brain cancer and glioblastoma",
    "Head cancer of any type",
    "Neck cancer of any type",
    "Respiratory cancer of any type",
    "Gastrointestinal cancer of any type",
    "Reproductive cancer of any type",
    "Lymphoma of any type",
    "Kidney cancer",
    "Pancreatic cancer",
    "Melanoma",
    "Genitourinary cancers, including urinary bladder and ureter cancers VA now lists",
    "Hematologic and lymphatic cancers VA now lists, including leukemias, multiple myeloma, and myelodysplastic syndromes"
  ];
  var GULF_CORE = [
    "Chronic fatigue syndrome",
    "Fibromyalgia",
    "Functional gastrointestinal disorders, including IBS",
    "Medically unexplained chronic multisymptom illness",
    "Undiagnosed illness signs such as fatigue, joint or muscle pain, headaches, sleep trouble, GI symptoms, skin symptoms, or neurological symptoms that stay unexplained after workup"
  ];
  var GULF_INFECT = [
    "Brucellosis",
    "Campylobacter jejuni",
    "Coxiella burnetii (Q fever)",
    "Malaria",
    "Nontyphoid Salmonella",
    "Shigella",
    "West Nile virus",
    "Mycobacterium tuberculosis (no 1-year limit)",
    "Visceral leishmaniasis (no 1-year limit)"
  ];
  var AO_LIST = [
    "Type 2 diabetes",
    "Ischemic heart disease",
    "Hypertension (high blood pressure)",
    "Parkinson's disease and Parkinsonism",
    "Prostate cancer",
    "Bladder cancer",
    "Respiratory cancers (lung, bronchus, larynx, trachea)",
    "Non-Hodgkin's lymphoma",
    "Hodgkin's disease",
    "Multiple myeloma",
    "Chronic B-cell leukemias",
    "Soft-tissue sarcoma (with listed exceptions)",
    "Hypothyroidism",
    "MGUS",
    "AL amyloidosis",
    "Chloracne or similar acneiform disease (timing rules apply)",
    "Early-onset peripheral neuropathy (timing rules apply)",
    "Porphyria cutanea tarda (timing rules apply)"
  ];
  var LEJEUNE = [
    "Kidney cancer",
    "Liver cancer",
    "Bladder cancer",
    "Non-Hodgkin's lymphoma",
    "Adult leukemia",
    "Multiple myeloma",
    "Parkinson's disease",
    "Aplastic anemia and other myelodysplastic syndromes"
  ];
  var RAD_PRESUMP = [
    "Leukemia (other than chronic lymphocytic leukemia)",
    "Cancers of the thyroid, breast, pharynx, esophagus, stomach, small intestine, pancreas, bile ducts, gall bladder, salivary gland, urinary tract, bone, brain, colon, lung, or ovary",
    "Multiple myeloma",
    "Lymphomas other than Hodgkin's disease",
    "Primary liver cancer (except if cirrhosis or hepatitis B is indicated)",
    "Bronchiolo-alveolar carcinoma"
  ];

  var SECONDARIES = {
    knee: [
      { name: "Opposite knee", why: "An altered gait often overloads the other knee." },
      { name: "Hip", why: "Favoring a painful knee commonly shifts load onto the hip." },
      { name: "Lower back", why: "A limp or uneven stride can aggravate the lumbar spine." },
      { name: "Ankle", why: "Compensation for knee pain often shows up in the ankle on the same chain." },
      { name: "GERD or ulcers", why: "Long-term NSAID pain medicine for a knee is a common path to reflux or stomach irritation." }
    ],
    back: [
      { name: "Lower-extremity radiculopathy / sciatica", why: "Lumbar spine problems commonly irritate nerves that travel into the legs." },
      { name: "Hip", why: "A guarded lumbar spine often changes hip mechanics." },
      { name: "Knee", why: "Altered gait from back pain can load the knees." },
      { name: "GERD or ulcers", why: "Chronic NSAID use for back pain is a common GI secondary pattern." }
    ],
    neck: [
      { name: "Upper-extremity radiculopathy", why: "Cervical spine conditions commonly send pain, numbness, or weakness into an arm or hand." },
      { name: "Migraines / headaches", why: "Neck conditions and headache disorders are often discussed together." },
      { name: "Shoulder", why: "Neck and shoulder problems frequently overlap in the same motion chain." },
      { name: "GERD or ulcers", why: "Long-term NSAID use for neck pain can irritate the stomach." }
    ],
    ptsd: [
      { name: "Migraines / headaches", why: "PTSD, anxiety, and depression are commonly discussed with headache disorders." },
      { name: "GERD", why: "Stress physiology and some mental-health medicines can aggravate reflux." },
      { name: "IBS / GI issues", why: "Gut symptoms are a common companion of chronic stress and PTSD." },
      { name: "Sleep apnea", why: "Sleep disruption and apnea are often reviewed alongside PTSD, though a sleep study still matters." },
      { name: "Depression", why: "Depression is frequently claimed as secondary to PTSD or as part of the same mental-health picture." },
      { name: "Hypertension", why: "Chronic stress and some treatments are discussed with blood-pressure changes." }
    ],
    tinnitus: [
      { name: "Hearing loss", why: "Tinnitus and hearing loss often come from the same noise history." },
      { name: "Migraines / headaches", why: "Veterans commonly report headaches alongside chronic tinnitus." },
      { name: "Anxiety or insomnia", why: "Constant ringing can worsen sleep and anxiety." }
    ],
    feet: [
      { name: "Knees", why: "Flat feet and plantar fasciitis change how force travels up the leg." },
      { name: "Ankles", why: "Arch collapse and heel pain often involve the ankle and Achilles chain." },
      { name: "Lower back", why: "Foot mechanics can alter gait and load the lumbar spine." },
      { name: "GERD or ulcers", why: "Daily NSAID use for foot pain is a common GI secondary pattern." }
    ],
    shoulder: [
      { name: "The other shoulder", why: "Favoring one shoulder often overloads the other." },
      { name: "Neck / cervical spine", why: "Shoulder guarding commonly changes neck posture and motion." },
      { name: "GERD or ulcers", why: "Chronic NSAID use for shoulder pain can irritate the stomach." }
    ],
    migraine: [
      { name: "Neck / cervical spine", why: "Neck conditions and migraines are often discussed together." },
      { name: "Mental health conditions", why: "Migraines and PTSD, anxiety, or depression frequently appear in the same record." },
      { name: "Sleep problems", why: "Poor sleep can trigger or worsen headache disorders." }
    ],
    tbi: [
      { name: "Migraines / headaches", why: "Headaches are one of the most common residuals after concussion or TBI." },
      { name: "Mental health conditions", why: "TBI is often discussed with PTSD, depression, or anxiety." },
      { name: "Tinnitus", why: "Blast or head injury can be discussed with ringing in the ears." },
      { name: "Sleep problems", why: "Sleep disruption is a common residual after TBI." }
    ],
    apnea: [
      { name: "Hypertension", why: "Sleep apnea is commonly discussed with high blood pressure." },
      { name: "Daytime fatigue / mental health strain", why: "Broken sleep can worsen mood, concentration, and daily function." }
    ],
    gerd: [
      { name: "Hiatal hernia", why: "GERD and hiatal hernia are often discussed together on the digestive schedule." },
      { name: "Sleep disruption", why: "Nighttime reflux commonly interrupts sleep." }
    ],
    htn: [
      { name: "Heart disease", why: "Long-standing hypertension is a common path toward heart disease." },
      { name: "Kidney disease", why: "High blood pressure can affect kidney function over time." }
    ],
    dm2: [
      { name: "Peripheral neuropathy", why: "Diabetes commonly damages nerves in the feet and hands." },
      { name: "Kidney disease", why: "Diabetes is a common cause of kidney disease." }
    ],
    radic: [
      { name: "The spine condition it travels from", why: "Radiculopathy is usually discussed as secondary to the lumbar or cervical spine problem that irritates the nerve." },
      { name: "Knee or ankle effects", why: "Leg weakness or altered gait from sciatica can load the joints below." }
    ],
    ibs: [
      { name: "GERD", why: "Upper and lower GI symptoms often travel together." },
      { name: "Mental health conditions", why: "IBS and PTSD, anxiety, or depression are commonly discussed as a two-way pattern." }
    ]
  };

  var state = {
    branch: "",
    jobs: {},
    exposures: {},
    eras: {},
    conditions: {},
    query: ""
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function selectedKeys(map) {
    return Object.keys(map).filter(function (k) { return map[k]; });
  }
  function jobById(id) {
    for (var i = 0; i < JOBS.length; i++) if (JOBS[i].id === id) return JOBS[i];
    return null;
  }
  function hasTag(tag) {
    if (state.exposures[tag]) return true;
    return selectedKeys(state.jobs).some(function (id) {
      var job = jobById(id);
      return job && job.tags.indexOf(tag) !== -1;
    });
  }
  function highestNoise() {
    var rank = { high: 3, moderate: 2, low: 1 };
    var best = state.exposures.noise ? "high" : "";
    selectedKeys(state.jobs).forEach(function (id) {
      var job = jobById(id);
      if (!job) return;
      if (!best || rank[job.noise] > rank[best]) best = job.noise;
    });
    return best;
  }

  function renderJobs() {
    var q = state.query.trim().toLowerCase();
    var html = JOBS.filter(function (job) {
      if (!q) return true;
      return (job.name + " " + job.codes + " " + job.search).toLowerCase().indexOf(q) !== -1;
    }).map(function (job) {
      var on = !!state.jobs[job.id];
      return '<button type="button" class="job-pick' + (on ? " on" : "") + '" data-job="' + job.id + '" aria-pressed="' + (on ? "true" : "false") + '"><b>' + esc(job.name) + "</b><span>" + esc(job.codes) + "</span></button>";
    }).join("");
    $("mos-jobs").innerHTML = html || '<p class="note">No matching job field. Try a code such as 11B, 0311, or MM, or pick General / Admin.</p>';
  }

  function renderChips(hostId, items, map, attr) {
    $(hostId).innerHTML = items.map(function (item) {
      var on = !!map[item.id];
      return '<button type="button" class="chip' + (on ? " on" : "") + '" data-' + attr + '="' + item.id + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(item.label) + "</button>";
    }).join("");
  }

  function renderEras() {
    $("mos-eras").innerHTML = ERAS.map(function (era) {
      var on = !!state.eras[era.id];
      return '<label class="era-card' + (on ? " on" : "") + '"><input type="checkbox" data-era="' + era.id + '"' + (on ? " checked" : "") + '><span><b>' + esc(era.label) + "</b><small>" + esc(era.detail) + "</small></span></label>";
    }).join("");
  }

  function syncUi() {
    renderJobs();
    renderChips("mos-exposures", EXPOSURES, state.exposures, "exp");
    renderEras();
    renderChips("mos-conditions", CONDITIONS, state.conditions, "cond");
    var branchSel = $("mos-branch");
    if (branchSel.value !== state.branch) branchSel.value = state.branch;
  }

  function listHtml(items) {
    return '<ul class="ticks">' + items.map(function (item) { return "<li>" + esc(item) + "</li>"; }).join("") + "</ul>";
  }

  function canonSecondary(name) {
    if (/gerd/i.test(name)) return "GERD / ulcers";
    if (/migraine|headache/i.test(name)) return "Migraines / headaches";
    if (/ibs|gi issues/i.test(name)) return "IBS / GI issues";
    return name;
  }
  function alreadyHas(name) {
    var n = name.toLowerCase();
    if (n.indexOf("opposite") !== -1 || n.indexOf("other shoulder") !== -1) return false;
    if (n.indexOf("knee") !== -1 && state.conditions.knee) return true;
    if ((n === "lower back" || n.indexOf("lumbar") !== -1) && state.conditions.back) return true;
    if (n.indexOf("neck") !== -1 && state.conditions.neck) return true;
    if ((n.indexOf("migraine") !== -1 || n.indexOf("headache") !== -1) && state.conditions.migraine) return true;
    if (n.indexOf("gerd") !== -1 && state.conditions.gerd) return true;
    if ((n.indexOf("ibs") !== -1 || n.indexOf("gi") !== -1) && state.conditions.ibs) return true;
    if (n.indexOf("sleep apnea") !== -1 && state.conditions.apnea) return true;
    if (n.indexOf("hypertension") !== -1 && state.conditions.htn) return true;
    if (n.indexOf("hearing") !== -1 && state.conditions.tinnitus) return true;
    if (n.indexOf("radiculopathy") !== -1 && state.conditions.radic) return true;
    if (n.indexOf("depression") !== -1 && state.conditions.ptsd) return true;
    return false;
  }

  function buildPresumptive() {
    var eras = selectedKeys(state.eras).filter(function (id) { return id !== "none"; });
    if (!eras.length) {
      if (state.eras.none) {
        return '<p>You marked Cold War, non-deployed, or none of the listed locations. That does not create a PACT Act, Gulf War, Agent Orange, Camp Lejeune, or radiation presumption by itself. Direct service connection can still be shown with records, and MOS or secondary patterns below may still apply.</p>';
      }
      return "<p>No presumptive location or era was selected. If you served in a listed burn-pit, Gulf War, herbicide, Camp Lejeune, or radiation setting, go back and check that box.</p>";
    }
    var html = "";
    if (state.eras.pact) {
      html += '<article class="card result-block"><div class="meta">PACT Act · 38 U.S.C. §§ 1119–1120 · 38 CFR 3.320</div><h3>Burn pits and listed toxic exposures</h3>';
      html += "<p>VA presumes exposure for listed locations and periods. 38 CFR 3.320 covers fine particulate matter and lists asthma, rhinitis, and sinusitis, plus certain rare respiratory cancers. The PACT Act statute and VA’s current published list add the broader respiratory diseases and cancers below. A diagnosis is still required. This list is not a finding that you have any of these conditions.</p>";
      html += "<h4>Respiratory conditions to check against a diagnosis</h4>" + listHtml(PACT_RESP);
      html += "<h4>Cancers VA currently lists</h4>" + listHtml(PACT_CANCER);
      html += '<p class="note">Official overview: <a href="https://www.va.gov/disability/eligibility/hazardous-materials-exposure/specific-environmental-hazards/" target="_blank" rel="noopener">VA burn pits and toxic exposure page</a>.</p></article>';
    }
    if (state.eras.gulf) {
      html += '<article class="card result-block"><div class="meta">Gulf War · 38 CFR 3.317 · 38 U.S.C. § 1117</div><h3>Undiagnosed and medically unexplained illnesses</h3>';
      html += "<p>For qualifying Southwest Asia and related service, VA recognizes undiagnosed illness and medically unexplained chronic multisymptom illness. IBS can fall under functional gastrointestinal disorders when it meets the medical definition. The printed regulation still shows a December 31, 2026 manifestation date; the PACT Act amended 38 U.S.C. § 1117 so a qualifying chronic disability can become manifest to any degree at any time. Confirm the current rule with VA or an accredited representative.</p>";
      html += listHtml(GULF_CORE);
      html += "<h4>Infectious diseases with timing rules</h4><p>Most of these need to appear to a compensable degree within 1 year of separation. Tuberculosis and visceral leishmaniasis have no such time limit.</p>" + listHtml(GULF_INFECT);
      html += '<p class="note">Official overview: <a href="https://www.va.gov/disability/eligibility/hazardous-materials-exposure/gulf-war-illness-southwest-asia/" target="_blank" rel="noopener">VA Gulf War illnesses page</a>.</p></article>';
    }
    if (state.eras.ao) {
      html += '<article class="card result-block"><div class="meta">Agent Orange · 38 CFR 3.309(e) · 38 U.S.C. § 1116</div><h3>Herbicide presumptive conditions</h3>';
      html += "<p>38 CFR 3.309(e) lists the long-standing herbicide diseases. VA’s current Agent Orange page and 38 U.S.C. § 1116 also recognize bladder cancer, hypothyroidism, Parkinsonism, hypertension, and MGUS. Location and date rules still apply, including Vietnam, Blue Water Navy waters, Thailand bases, the Korean DMZ, Guam, Johnston Atoll, and qualifying C-123 aircraft duties.</p>";
      html += listHtml(AO_LIST);
      if (state.conditions.dm2) html += "<p>You marked diabetes Type 2. That condition is on the herbicide presumptive list when the service rules are met.</p>";
      if (state.conditions.htn) html += "<p>You marked hypertension. VA currently treats hypertension as an Agent Orange presumptive under the statute and its published list.</p>";
      html += '<p class="note">Official overview: <a href="https://www.va.gov/disability/eligibility/hazardous-materials-exposure/agent-orange/" target="_blank" rel="noopener">VA Agent Orange page</a>.</p></article>';
    }
    if (state.eras.lejeune) {
      html += '<article class="card result-block"><div class="meta">Camp Lejeune · 38 CFR 3.309(f)</div><h3>Contaminated water presumptives</h3>';
      html += "<p>The disability presumption applies to Camp Lejeune or MCAS New River service of at least 30 days total from August 1, 1953 through December 31, 1987, plus one of these diagnosed conditions. VA healthcare has a longer covered-condition list than the eight disability presumptives.</p>";
      html += listHtml(LEJEUNE);
      html += '<p class="note">Official overview: <a href="https://www.va.gov/disability/eligibility/hazardous-materials-exposure/camp-lejeune-water-contamination/" target="_blank" rel="noopener">VA Camp Lejeune page</a>.</p></article>';
    }
    if (state.eras.radiation) {
      html += '<article class="card result-block"><div class="meta">Radiation · 38 CFR 3.309(d) · 38 CFR 3.311</div><h3>Atomic veterans and listed cleanup sites</h3>';
      html += "<p>38 CFR 3.309(d) is the presumptive list for radiation-exposed veterans who took part in a radiation-risk activity, including atmospheric nuclear tests, Hiroshima or Nagasaki occupation, Enewetak cleanup (Jan. 1, 1977–Dec. 31, 1980), Palomares response (Jan. 17, 1966–Mar. 31, 1967), and Thule response (Jan. 21, 1968–Sept. 25, 1968). Other radiogenic diseases can be reviewed under 38 CFR 3.311 with a dose assessment. Neither path is automatic without the service facts and a diagnosis.</p>";
      html += listHtml(RAD_PRESUMP);
      html += '<p class="note">Official overview: <a href="https://www.va.gov/disability/eligibility/hazardous-materials-exposure/ionizing-radiation/" target="_blank" rel="noopener">VA ionizing radiation page</a>.</p></article>';
    }
    return html;
  }

  function buildDuty() {
    var jobs = selectedKeys(state.jobs).map(jobById).filter(Boolean);
    var noise = highestNoise();
    var html = "";
    if (!jobs.length && !selectedKeys(state.exposures).length) {
      return "<p>No MOS, rating, or duty exposure was selected. Add a job field or a quick exposure box to see hearing, joint, chemical, or asbestos patterns.</p>";
    }
    if (jobs.length) {
      html += "<p>Selected job fields: <b>" + jobs.map(function (j) { return esc(j.name); }).join(", ") + "</b>" + (state.branch ? " · Branch: <b>" + esc(state.branch) + "</b>" : "") + ".</p>";
    }
    html += '<div class="cards">';
    if (noise) {
      html += '<article class="card"><div class="meta">Duty MOS Noise Exposure Listing</div><h3>Tinnitus and hearing loss</h3><p>VA uses the Duty MOS Noise Exposure Listing, reviewed with each branch, to rate hazardous-noise probability as high, moderate, or low. Current M21-1 guidance says VA can concede an in-service noise event when the documented duty is on that listing. Combat service can also concede noise. A current hearing-loss or tinnitus finding still has to meet VA’s exam rules. The listing is not a grant by itself.</p>';
      html += "<p>Your selections point to a <b>" + esc(noise) + "</b> noise-probability pattern" + (state.exposures.noise ? ", including the high-noise duty box" : "") + ".</p>";
      html += listHtml(["Tinnitus", "Hearing loss", "Ear protection history, weapons qualification, flight line, engine room, or generators if they apply"]);
      html += "</article>";
    }
    if (hasTag("load")) {
      html += '<article class="card"><div class="meta">Weight-bearing and impact duty</div><h3>Joint and spine wear</h3><p>Infantry, artillery, airborne, armor, rucking, jumping, and heavy physical load are common settings for knee, spine, foot, hip, and shoulder injuries. These are usually direct claims. They need a current diagnosis and evidence of in-service injury, chronicity, or continuity.</p>';
      html += listHtml(["Knee pain or instability", "Lower back / lumbar strain or degenerative change", "Neck strain, especially with helmets, armor, or vehicle vibration", "Flat feet or plantar fasciitis", "Hip, ankle, or shoulder overuse"]);
      html += "</article>";
    }
    if (hasTag("chem") || state.eras.pact) {
      html += '<article class="card"><div class="meta">Fuels, solvents, exhaust, burn pits</div><h3>Chemical and inhalation exposure</h3><p>JP-8, solvents, fuels, exhaust, and burn-pit smoke are discussed with sinus, rhinitis, asthma, bronchitis, and other airway disease. If you also marked a PACT Act location, start with the presumptive list above. Duty exposure without a listed location can still support a direct claim when the record shows exposure and a diagnosis.</p>';
      html += listHtml(["Chronic sinusitis or rhinitis", "Asthma or other chronic airway disease", "Skin irritation from fuels or solvents", "Headaches discussed with solvent or exhaust exposure"]);
      html += "</article>";
    }
    if (hasTag("asbestos")) {
      html += '<article class="card"><div class="meta">Asbestos · shipboard and older facilities</div><h3>Asbestos-related lung disease</h3><p>VA does not treat asbestos as a simple presumptive like the PACT Act list. Shipboard engineering, insulation, older buildings, brakes, and shipyards are common exposure settings. A claim usually needs exposure evidence and a medical opinion linking the diagnosed lung condition to that exposure.</p>';
      html += listHtml(["Asbestosis", "Pleural plaques or other asbestos-related pleural disease", "Lung cancer, when a clinician links it to asbestos", "Mesothelioma, when diagnosed"]);
      html += '<p class="note">VA overview: <a href="https://www.va.gov/disability/eligibility/hazardous-materials-exposure/asbestos/" target="_blank" rel="noopener">Veterans asbestos exposure</a>.</p></article>';
    }
    html += "</div>";
    if (html.indexOf("<article") === -1) {
      html += "<p>The selected job field is a lower-exposure pattern on the noise listing. Direct claims can still be shown with service records. Use the exposure boxes if your actual duties included noise, load, chemicals, or asbestos.</p>";
    }
    return html;
  }

  function buildSecondary() {
    var ids = selectedKeys(state.conditions);
    if (!ids.length) {
      return "<p>No current rated or diagnosed condition was selected. Check the conditions you already have so the secondary list can stay matched to those primaries.</p>";
    }
    var grouped = {};
    ids.forEach(function (id) {
      (SECONDARIES[id] || []).forEach(function (row) {
        var key = canonSecondary(row.name);
        if (!grouped[key]) grouped[key] = { name: key, reasons: [], from: [] };
        if (grouped[key].reasons.indexOf(row.why) === -1) grouped[key].reasons.push(row.why);
        var cond = CONDITIONS.filter(function (c) { return c.id === id; })[0];
        if (cond && grouped[key].from.indexOf(cond.label) === -1) grouped[key].from.push(cond.label);
      });
    });
    var names = Object.keys(grouped);
    var html = "<p>These are common claim patterns tied only to the conditions you checked. A secondary grant still needs a current diagnosis and a medical link, including aggravation when that is the theory. This is not a suggestion to file.</p>";
    html += '<div class="cards">';
    names.forEach(function (name) {
      var row = grouped[name];
      html += '<article class="card"><div class="meta">Linked to ' + esc(row.from.join(" · ")) + "</div><h3>" + esc(row.name) + "</h3>";
      html += "<p>" + esc(row.reasons.join(" ")) + "</p>";
      if (alreadyHas(name)) html += '<p class="note">You already marked a related current condition. Keep it on the list so the record stays complete.</p>';
      html += "</article>";
    });
    html += "</div>";
    return html;
  }

  function disclaimerHtml() {
    return '<div class="callout mos-disclaimer"><b>Educational checklist only.</b> This report is based on VA regulations and common claim patterns. It is not a guarantee of eligibility, a rating percentage, or a monthly dollar amount, and it is not medical or legal guidance. Verify any diagnosis with a doctor. For claim help, use a VA-accredited VSO, claims agent, or attorney listed at <a href="https://www.va.gov/ogc/apps/accreditation/" target="_blank" rel="noopener">va.gov/ogc/apps/accreditation/</a>.</div>';
  }

  function showReport() {
    var report = $("mos-report");
    var empty = !state.branch && !selectedKeys(state.jobs).length && !selectedKeys(state.exposures).length && !selectedKeys(state.eras).length && !selectedKeys(state.conditions).length;
    if (empty) {
      report.hidden = false;
      report.innerHTML = disclaimerHtml() + '<div class="result"><p>Choose a branch, job field, exposure, era, or current condition to build the checklist.</p></div>';
      report.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    report.hidden = false;
    report.innerHTML =
      disclaimerHtml() +
      '<div class="btn-row no-print"><button class="btn" type="button" id="mos-print">Print / Save PDF</button><button class="btn ghost" type="button" id="mos-edit">Edit answers</button></div>' +
      '<div class="result summary-card"><div class="meta">Your checklist</div><div class="mid">MOS, deployment, and secondary review</div><p>Built in this browser. Nothing was sent to a server, and no email or login was used.</p></div>' +
      '<section class="report-sec"><h2>1. VA presumptive conditions to check</h2>' + buildPresumptive() + "</section>" +
      '<section class="report-sec"><h2>2. Duty and MOS exposure conditions</h2>' + buildDuty() + "</section>" +
      '<section class="report-sec"><h2>3. Common VA secondary conditions</h2>' + buildSecondary() + "</section>" +
      disclaimerHtml() +
      '<div class="app-cta" id="mos-app-cta"><span class="kicker">Decision Debrief app</span><h2 style="margin-top:12px">Check the records you already have</h2><p class="lede">Want to check what\'s already documented in your actual VA records? Download Decision Debrief — free to download with 16 free tools built in, plus optional pay-per-use scanners (like the $19.99 2,000-page Blue Button &amp; C-File Scanner).</p><div class="store-badges"><a class="store-apple" href="https://apps.apple.com/us/app/decision-debrief/id6844838412"><img src="/assets/download-on-the-app-store.svg" width="120" height="40" alt="Download on the App Store"></a><a class="store-google" href="https://play.google.com/store/apps/details?id=com.veteranadvocacygroup.decisiondebrief"><img src="/assets/get-it-on-google-play.png" width="134" height="40" alt="Get it on Google Play"></a></div></div>';
    $("mos-print").addEventListener("click", function () { window.print(); });
    $("mos-edit").addEventListener("click", function () {
      $("mos-form").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    report.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bind() {
    $("mos-branch").addEventListener("change", function (e) { state.branch = e.target.value; });
    $("mos-search").addEventListener("input", function (e) {
      state.query = e.target.value;
      renderJobs();
    });
    $("mos-jobs").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-job]");
      if (!btn) return;
      var id = btn.getAttribute("data-job");
      state.jobs[id] = !state.jobs[id];
      renderJobs();
    });
    $("mos-exposures").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-exp]");
      if (!btn) return;
      var id = btn.getAttribute("data-exp");
      state.exposures[id] = !state.exposures[id];
      renderChips("mos-exposures", EXPOSURES, state.exposures, "exp");
    });
    $("mos-eras").addEventListener("change", function (e) {
      var id = e.target.getAttribute("data-era");
      if (!id) return;
      if (id === "none") {
        state.eras = e.target.checked ? { none: true } : {};
      } else {
        state.eras[id] = e.target.checked;
        if (e.target.checked) state.eras.none = false;
      }
      renderEras();
    });
    $("mos-conditions").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-cond]");
      if (!btn) return;
      var id = btn.getAttribute("data-cond");
      state.conditions[id] = !state.conditions[id];
      renderChips("mos-conditions", CONDITIONS, state.conditions, "cond");
    });
    $("mos-run").addEventListener("click", showReport);
  }

  function init() {
    if (!$("mos-form")) return;
    syncUi();
    bind();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
