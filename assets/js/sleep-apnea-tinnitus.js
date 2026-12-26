(function () {
  'use strict';

  var state = {
    branch: '',          // 'sa' | 'tin' | 'both'
    saRated: 'no',       // 'no' | '0' | '30' | '50+'
    tinRated: 'no',      // 'no' | '10'
    saStudy: '',         // 'yes' | 'symptoms_only' | 'no'
    saSymptoms: '',      // 'severe' | 'daytime' | 'snoring' | 'asymptomatic'
    saTreatment: '',     // 'cpap' | 'other'
    saInService: '',     // 'diagnosed' | 'documented' | 'no'
    saSecondaries: [],   // ['ptsd','respiratory','obesity_step','gerd'] or ['none']
    tinRecurrent: '',    // 'yes' | 'occasional' | 'no'
    tinNoted: '',        // 'yes' | 'no'
    tinNoise: '',        // 'high' | 'possible' | 'no'
    tinOther: ''         // 'yes' | 'no'
  };

  var stepIndex = 0;

  var quizEl = document.getElementById('sat-quiz');
  var resultsEl = document.getElementById('sat-results');
  var stageEl = document.getElementById('sat-stage');
  var stepLabelEl = document.getElementById('sat-step-label');
  var branchLabelEl = document.getElementById('sat-branch-label');
  var progressEl = document.getElementById('sat-progress');
  var backBtn = document.getElementById('sat-back');
  var nextBtn = document.getElementById('sat-next');

  function getSteps() {
    var steps = ['branch', 'rated'];
    if (state.branch === 'sa' || state.branch === 'both') {
      steps.push('sa_study', 'sa_symptoms', 'sa_treatment', 'sa_inservice', 'sa_secondary');
    }
    if (state.branch === 'tin' || state.branch === 'both') {
      steps.push('tin_recurrent', 'tin_noted', 'tin_noise', 'tin_other');
    }
    return steps;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderSingleOptions(key, options) {
    return '<div class="opt-list">' + options.map(function (o) {
      var on = state[key] === o.val;
      return '<button type="button" class="opt-btn' + (on ? ' on' : '') + '" data-key="' + key + '" data-val="' + o.val + '">' +
        '<span class="opt-mark">' + (on ? '&#10003;' : '') + '</span>' +
        '<span><strong>' + esc(o.label) + '</strong>' + (o.sub ? '<span class="opt-sub">' + esc(o.sub) + '</span>' : '') + '</span>' +
        '</button>';
    }).join('') + '</div>';
  }

  function renderMultiOptions(key, options) {
    var arr = state[key] || [];
    return '<div class="opt-list">' + options.map(function (o) {
      var on = arr.indexOf(o.val) !== -1;
      return '<button type="button" class="opt-btn multi' + (on ? ' on' : '') + '" data-multi="' + key + '" data-val="' + o.val + '">' +
        '<span class="opt-mark">' + (on ? '&#10003;' : '') + '</span>' +
        '<span><strong>' + esc(o.label) + '</strong>' + (o.sub ? '<span class="opt-sub">' + esc(o.sub) + '</span>' : '') + '</span>' +
        '</button>';
    }).join('') + '</div>';
  }

  function isStepValid(stepId) {
    switch (stepId) {
      case 'branch': return !!state.branch;
      case 'rated': return true;
      case 'sa_study': return !!state.saStudy;
      case 'sa_symptoms': return !!state.saSymptoms;
      case 'sa_treatment': return !!state.saTreatment;
      case 'sa_inservice': return !!state.saInService;
      case 'sa_secondary': return state.saSecondaries.length > 0;
      case 'tin_recurrent': return !!state.tinRecurrent;
      case 'tin_noted': return !!state.tinNoted;
      case 'tin_noise': return !!state.tinNoise;
      case 'tin_other': return !!state.tinOther;
      default: return true;
    }
  }

  function renderStep() {
    var steps = getSteps();
    var stepId = steps[stepIndex];
    var total = steps.length;
    var pct = (!state.branch && stepIndex === 0) ? 12 : Math.round(((stepIndex + 1) / total) * 100);

    stepLabelEl.textContent = (!state.branch && stepIndex === 0) ? 'Step 1' : ('Question ' + (stepIndex + 1) + ' of ' + total);
    progressEl.style.width = pct + '%';

    if (stepId.indexOf('sa_') === 0) branchLabelEl.textContent = 'Sleep Apnea (DC 6847)';
    else if (stepId.indexOf('tin_') === 0) branchLabelEl.textContent = 'Tinnitus (DC 6260)';
    else branchLabelEl.textContent = 'Getting started';

    backBtn.classList.toggle('hidden', stepIndex === 0);
    nextBtn.textContent = (stepIndex === total - 1) ? 'See my results' : 'Next →';
    nextBtn.disabled = !isStepValid(stepId);
    nextBtn.style.opacity = nextBtn.disabled ? '0.5' : '1';

    var html = '';
    if (stepId === 'branch') {
      html = '<h2 class="q-title">Which condition are you checking?</h2>' +
        '<p class="q-help">Pick one or check both in a single run. Takes about 2 minutes.</p>' +
        renderSingleOptions('branch', [
          { val: 'sa', label: 'Sleep Apnea', sub: 'Obstructive, central, or mixed sleep apnea (DC 6847)' },
          { val: 'tin', label: 'Tinnitus', sub: 'Recurrent ringing, buzzing, humming, or hissing in your ears or head (DC 6260)' },
          { val: 'both', label: 'Both Sleep Apnea & Tinnitus', sub: 'Check both conditions and see separate results for each' }
        ]);
    } else if (stepId === 'rated') {
      html = '<h2 class="q-title">Are you already VA-rated for ' + (state.branch === 'both' ? 'either condition' : (state.branch === 'sa' ? 'sleep apnea' : 'tinnitus')) + '?</h2>' +
        '<p class="q-help">This tells us whether you are looking at a new claim, a rating increase, or existing-rating protection.</p>';
      if (state.branch === 'sa' || state.branch === 'both') {
        html += '<div class="sub-group"><p class="sub-label">Sleep Apnea rating</p>' +
          renderSingleOptions('saRated', [
            { val: 'no', label: 'Not currently VA-rated for sleep apnea' },
            { val: '0', label: 'Already rated 0% for sleep apnea' },
            { val: '30', label: 'Already rated 30% for sleep apnea' },
            { val: '50+', label: 'Already rated 50% or 100% for sleep apnea' }
          ]) + '</div>';
      }
      if (state.branch === 'tin' || state.branch === 'both') {
        html += '<div class="sub-group"><p class="sub-label">Tinnitus rating</p>' +
          renderSingleOptions('tinRated', [
            { val: 'no', label: 'Not currently VA-rated for tinnitus' },
            { val: '10', label: 'Already rated 10% for tinnitus' }
          ]) + '</div>';
      }
    } else if (stepId === 'sa_study') {
      html = '<h2 class="q-title">Have you had a sleep study diagnosing sleep apnea?</h2>' +
        '<p class="q-help">VA requires a sleep study (in-lab polysomnography or accepted home sleep apnea test) to confirm a sleep apnea diagnosis.</p>' +
        renderSingleOptions('saStudy', [
          { val: 'yes', label: 'Yes — confirmed by a sleep study', sub: 'Through the VA or a private sleep doctor' },
          { val: 'symptoms_only', label: 'Not yet — I have symptoms, no sleep study yet', sub: 'Snoring, waking up gasping, or heavy daytime fatigue' },
          { val: 'no', label: 'No — I have not been evaluated and have no sleep apnea diagnosis' }
        ]);
    } else if (stepId === 'sa_symptoms') {
      html = '<h2 class="q-title">Which best describes your sleep apnea symptoms?</h2>' +
        '<p class="q-help">Pick the most severe description that applies to you.</p>' +
        renderSingleOptions('saSymptoms', [
          { val: 'severe', label: 'Chronic respiratory failure with CO₂ retention, cor pulmonale, or tracheostomy', sub: 'Severe pulmonary/heart complications documented by a physician' },
          { val: 'daytime', label: 'Persistent daytime sleepiness (hypersomnolence)', sub: 'Struggling to stay awake during the day, excessive fatigue' },
          { val: 'snoring', label: 'Snoring, gasping/choking, or witnessed breathing pauses at night', sub: 'Noticed by a spouse, partner, or roommate' },
          { val: 'asymptomatic', label: 'No noticeable daytime symptoms (asymptomatic)', sub: 'Only identified on a sleep study' }
        ]);
    } else if (stepId === 'sa_treatment') {
      html = '<h2 class="q-title">Has a doctor prescribed a breathing assistance device?</h2>' +
        '<p class="q-help">Under current DC 6847 criteria, requiring a CPAP, BiPAP, or similar breathing assistance device is the key line for a 50% rating.</p>' +
        renderSingleOptions('saTreatment', [
          { val: 'cpap', label: 'Yes — prescribed a CPAP, BiPAP, or similar breathing device' },
          { val: 'other', label: 'No — no breathing assistance device prescribed', sub: 'Lifestyle changes, positional therapy, or no treatment yet' }
        ]);
    } else if (stepId === 'sa_inservice') {
      html = '<h2 class="q-title">Was your sleep apnea diagnosed or documented during active duty?</h2>' +
        '<p class="q-help">Direct service connection looks for an in-service diagnosis or documented symptoms/events during service.</p>' +
        renderSingleOptions('saInService', [
          { val: 'diagnosed', label: 'Yes — diagnosed during active duty', sub: 'Sleep study or diagnosis in military medical records' },
          { val: 'documented', label: 'Symptoms were noted in service or witnessed by buddies/spouse', sub: 'Diagnosed after leaving service' },
          { val: 'no', label: 'No in-service diagnosis or documentation' }
        ]);
    } else if (stepId === 'sa_secondary') {
      html = '<h2 class="q-title">Do you have any of these service-connected (or claimed) conditions?</h2>' +
        '<p class="q-help">Select all that apply. Even without an in-service sleep study, sleep apnea is frequently claimed as secondary to another service-connected condition.</p>' +
        renderMultiOptions('saSecondaries', [
          { val: 'ptsd', label: 'PTSD, depression, or anxiety', sub: 'Can be linked via sleep disruption, medications, or weight gain' },
          { val: 'respiratory', label: 'Chronic rhinitis, chronic sinusitis, asthma, or deviated septum', sub: 'Rhinitis, sinusitis, and asthma are PACT Act presumptives for qualifying toxic exposure' },
          { val: 'obesity_step', label: 'Service-connected pain/orthopedic condition or medications causing weight gain', sub: 'VA recognizes obesity as an intermediate step under VAOPGCPREC 1-2017 with a medical nexus' },
          { val: 'gerd', label: 'GERD or another related service-connected condition' },
          { val: 'none', label: 'None of these / Not sure' }
        ]);
    } else if (stepId === 'tin_recurrent') {
      html = '<h2 class="q-title">Do you have recurrent ringing, buzzing, or hissing in your ears or head?</h2>' +
        '<p class="q-help">Under DC 6260, VA rates &ldquo;recurrent&rdquo; tinnitus — meaning it happens regularly or constantly, not just once in a while.</p>' +
        renderSingleOptions('tinRecurrent', [
          { val: 'yes', label: 'Yes — recurrent or constant ringing, buzzing, or humming', sub: 'In one ear, both ears, or in the head' },
          { val: 'occasional', label: 'Occasional / brief only', sub: 'Happens rarely or only for a few minutes after loud noise' },
          { val: 'no', label: 'No tinnitus symptoms' }
        ]);
    } else if (stepId === 'tin_noted') {
      html = '<h2 class="q-title">Has a doctor or audiologist noted or diagnosed your tinnitus?</h2>' +
        '<p class="q-help">Tinnitus is subjective, so a veteran&rsquo;s own statement counts as competent evidence, and a clinical note or C&amp;P audiology exam helps confirm it.</p>' +
        renderSingleOptions('tinNoted', [
          { val: 'yes', label: 'Yes — noted in VA or private medical/audiology records' },
          { val: 'no', label: 'Not formally noted yet (self-reported symptoms)' }
        ]);
    } else if (stepId === 'tin_noise') {
      html = '<h2 class="q-title">Were you exposed to loud hazardous noise during military service?</h2>' +
        '<p class="q-help">VA uses the Duty MOS Noise Exposure Listing to concede noise exposure for many military jobs, and also considers combat, ranges, aircraft, engines, and blasts.</p>' +
        renderSingleOptions('tinNoise', [
          { val: 'high', label: 'Yes — clear noise exposure', sub: 'Combat, weapons/ranges, artillery, aircraft/flight line, engines, blasts, or a High/Moderate noise MOS' },
          { val: 'possible', label: 'Possibly — some loud noise, not sure how my MOS is listed' },
          { val: 'no', label: 'No significant hazardous noise exposure during service' }
        ]);
    } else if (stepId === 'tin_other') {
      html = '<h2 class="q-title">Did your tinnitus start in service, or link to another service-connected condition?</h2>' +
        '<p class="q-help">Tinnitus can also be connected to service-connected hearing loss, TBI/head injury, Meniere&rsquo;s disease, jaw/TMJ disorder, or ototoxic medications.</p>' +
        renderSingleOptions('tinOther', [
          { val: 'yes', label: 'Yes — started during service or linked to a service-connected condition' },
          { val: 'no', label: 'No / Not sure' }
        ]);
    }

    stageEl.innerHTML = html;
  }

  function evaluateSleepApnea() {
    var hasStudy = state.saStudy === 'yes';
    var hasSymptoms = state.saStudy === 'symptoms_only' || state.saSymptoms !== 'asymptomatic';
    var directStrong = state.saInService === 'diagnosed';
    var directDoc = state.saInService === 'documented';
    var secondaries = state.saSecondaries.filter(function (v) { return v !== 'none'; });
    var hasSecondary = secondaries.length > 0;

    // Estimated current rating tier under DC 6847
    var tier = '0%';
    var tierWhy = 'Asymptomatic with documented sleep-disordered breathing (DC 6847).';
    if (state.saSymptoms === 'severe') {
      tier = '100%';
      tierWhy = 'Chronic respiratory failure with CO₂ retention, cor pulmonale, or tracheostomy (DC 6847).';
    } else if (state.saTreatment === 'cpap') {
      tier = '50%';
      tierWhy = 'Requires use of a breathing assistance device such as a CPAP machine (DC 6847).';
    } else if (state.saSymptoms === 'daytime') {
      tier = '30%';
      tierWhy = 'Persistent daytime hypersomnolence without a prescribed breathing device (DC 6847).';
    }

    var verdict, cls, explanation;
    var evidence = [];

    if (state.saRated === '50+') {
      verdict = 'Looks like a strong possibility';
      cls = 'strong';
      explanation = 'You are already service-connected at 50% or higher for sleep apnea. Under 38 CFR § 3.951(a), an existing rating is generally protected from reduction caused solely by a rating schedule change unless medical evidence shows your condition has actually improved.';
    } else if (state.saRated === '0' || state.saRated === '30') {
      if ((state.saRated === '0' && (tier === '30%' || tier === '50%' || tier === '100%')) ||
          (state.saRated === '30' && (tier === '50%' || tier === '100%'))) {
        verdict = 'Looks like a strong possibility';
        cls = 'strong';
        explanation = 'You are already service-connected at ' + state.saRated + '%, and your current treatment or symptoms align with a higher tier (' + tier + ') under today’s DC 6847 criteria. You may qualify for a rating increase.';
      } else {
        verdict = 'Possible — here’s what you’d need';
        cls = 'possible';
        explanation = 'You are already service-connected at ' + state.saRated + '% for sleep apnea, and your existing rating is generally protected under 38 CFR § 3.951(a). Based on what you selected, your current symptoms match your existing tier rather than a higher one.';
      }
    } else if (hasStudy && directStrong) {
      verdict = 'Looks like a strong possibility';
      cls = 'strong';
      explanation = 'You have both a sleep-study-confirmed diagnosis and an in-service diagnosis of sleep apnea, which are the core elements for direct service connection under DC 6847.';
    } else if (hasStudy && (directDoc || hasSecondary)) {
      verdict = 'Looks like a strong possibility';
      cls = 'strong';
      explanation = 'You have a sleep-study-confirmed diagnosis and a clear path to connect it to service' +
        (directDoc ? ' through documented/witnessed in-service symptoms' : '') +
        (hasSecondary ? (directDoc ? ' and/or' : ' through') + ' secondary service connection to another service-connected condition' : '') +
        '. A strong medical nexus opinion linking your sleep apnea to service or your primary condition will be key.';
    } else if (!hasStudy && (state.saStudy === 'symptoms_only') && (directStrong || directDoc || hasSecondary)) {
      verdict = 'Possible — here’s what you’d need';
      cls = 'possible';
      explanation = 'You have sleep apnea symptoms and a potential service connection path, but VA requires a confirmed sleep study diagnosis before granting sleep apnea. Getting a sleep study (through the VA or a private doctor) is the first concrete step.';
    } else if (hasStudy && !directStrong && !directDoc && !hasSecondary) {
      verdict = 'Possible — here’s what you’d need';
      cls = 'possible';
      explanation = 'You have a confirmed sleep study diagnosis, which meets the medical requirement, but VA also requires a link (&ldquo;nexus&rdquo;) to military service or to an already service-connected condition. Without in-service records or a related service-connected condition, claims are commonly denied.';
    } else {
      verdict = 'Unlikely right now';
      cls = 'unlikely';
      explanation = 'Right now you don’t have a sleep-study diagnosis or a clear in-service or secondary connection. VA requires all three elements: a confirmed sleep-study diagnosis, an in-service event or service-connected primary condition, and a medical link between them.';
    }

    // Build tailored evidence list
    if (!hasStudy) {
      evidence.push('<strong>Sleep study (required):</strong> Ask your VA primary care doctor or a private sleep specialist for a sleep study (polysomnography or home sleep test) to confirm whether you have sleep apnea.');
    } else {
      evidence.push('<strong>Sleep study report:</strong> Include a copy of your sleep study showing your confirmed diagnosis (AHI score and type of sleep apnea).');
    }
    if (state.saTreatment === 'cpap') {
      evidence.push('<strong>CPAP / breathing device prescription:</strong> Submit the physician’s prescription or VA prosthetics record showing a breathing assistance device is medically required (the key evidence for the current 50% tier).');
    }
    if (state.saInService === 'diagnosed') {
      evidence.push('<strong>Service treatment records (STRs):</strong> Highlight the pages showing your in-service sleep study or sleep apnea diagnosis.');
    } else if (state.saInService === 'documented') {
      evidence.push('<strong>Buddy &amp; spouse statements (VA Form 21-10210):</strong> Written statements from a spouse, partner, or battle buddies who witnessed loud snoring, gasping, or heavy daytime fatigue during service.');
    }
    if (hasSecondary) {
      var secNotes = [];
      if (secondaries.indexOf('ptsd') !== -1) secNotes.push('PTSD/mental health');
      if (secondaries.indexOf('respiratory') !== -1) secNotes.push('chronic rhinitis/sinusitis/asthma (PACT Act presumptives where eligible)');
      if (secondaries.indexOf('obesity_step') !== -1) secNotes.push('weight gain from a service-connected condition or medication (obesity as an intermediate step under VAOPGCPREC 1-2017)');
      if (secondaries.indexOf('gerd') !== -1) secNotes.push('GERD or another service-connected condition');
      evidence.push('<strong>Medical nexus letter for secondary connection:</strong> An independent medical opinion explaining how it is &ldquo;at least as likely as not&rdquo; that your sleep apnea is caused or aggravated by ' + secNotes.join(', ') + '.');
    } else if (!directStrong && state.saRated === 'no') {
      evidence.push('<strong>Review possible secondary links:</strong> Check whether any existing service-connected condition (such as PTSD, rhinitis/sinusitis, GERD, or orthopedic injuries affecting weight) could support a secondary claim with a medical nexus opinion.');
    }
    if (state.saSymptoms === 'daytime' && state.saTreatment !== 'cpap') {
      evidence.push('<strong>Symptom log &amp; personal statement (VA Form 21-4138):</strong> Document persistent daytime sleepiness and how it affects daily work and life.');
    }

    return {
      title: 'Sleep Apnea (DC 6847)',
      verdict: verdict,
      cls: cls,
      explanation: explanation,
      tier: tier,
      tierWhy: tierWhy,
      alreadyRated: state.saRated !== 'no',
      ratedLabel: state.saRated === '50+' ? '50% or 100%' : state.saRated + '%',
      evidence: evidence
    };
  }

  function evaluateTinnitus() {
    var recurrent = state.tinRecurrent === 'yes';
    var occasional = state.tinRecurrent === 'occasional';
    var noiseHigh = state.tinNoise === 'high';
    var noisePoss = state.tinNoise === 'possible';
    var otherYes = state.tinOther === 'yes';

    var verdict, cls, explanation;
    var evidence = [];

    if (state.tinRated === '10') {
      verdict = 'Looks like a strong possibility';
      cls = 'strong';
      explanation = 'You are already rated 10% for tinnitus, which is the maximum standalone rating under 38 CFR § 4.87 (DC 6260). Under 38 CFR § 3.951(a), an existing rating is generally protected from reduction caused solely by a rating schedule change unless medical evidence shows your condition has actually improved.';
    } else if (recurrent && (noiseHigh || otherYes)) {
      verdict = 'Looks like a strong possibility';
      cls = 'strong';
      explanation = 'You have recurrent tinnitus along with ' +
        (noiseHigh ? 'clear in-service hazardous noise exposure' : 'onset in service or a link to a service-connected condition') +
        '. Under current DC 6260 rules, recurrent tinnitus carries a single 10% rating regardless of whether it affects one ear, both ears, or your head.';
    } else if (recurrent && noisePoss) {
      verdict = 'Possible — here’s what you’d need';
      cls = 'possible';
      explanation = 'You have recurrent tinnitus, which fits DC 6260, so the main question is establishing in-service noise exposure. Checking your job on VA’s Duty MOS Noise Exposure Listing and writing a clear personal statement about the loud noises you worked around can bridge that gap.';
    } else if (recurrent && !noiseHigh && !noisePoss && !otherYes) {
      verdict = 'Possible — here’s what you’d need';
      cls = 'possible';
      explanation = 'You have recurrent tinnitus, but VA still needs an in-service noise event or a link to a service-connected condition (like hearing loss, TBI, or ototoxic medication). Without that link, VA typically denies service connection.';
    } else if (occasional) {
      verdict = 'Unlikely right now';
      cls = 'unlikely';
      explanation = 'DC 6260 specifically requires &ldquo;recurrent&rdquo; tinnitus (ongoing or regularly returning). Brief, occasional ringing after loud sounds usually does not meet VA’s threshold for a 10% rating.';
    } else {
      verdict = 'Unlikely right now';
      cls = 'unlikely';
      explanation = 'Without recurrent ringing, buzzing, or hissing in your ears or head, you would not currently meet the criteria for tinnitus under DC 6260.';
    }

    if (state.tinRated !== '10') {
      evidence.push('<strong>Personal statement (VA Form 21-4138):</strong> Describe when the ringing started, what it sounds like, how often it occurs (recurrent/constant), and the specific military noise events you experienced.');
      if (noiseHigh || noisePoss) {
        evidence.push('<strong>MOS &amp; noise exposure details:</strong> Note your military occupational specialty (MOS/AFSC/Rating) and check whether it appears on VA’s Duty MOS Noise Exposure Listing, plus any ranges, flight lines, engines, or combat noise.');
      }
      if (state.tinNoted === 'no') {
        evidence.push('<strong>Audiology or primary care note:</strong> Mention your recurrent tinnitus to your VA or private doctor so it is documented in your medical records before your C&amp;P audiology exam.');
      } else {
        evidence.push('<strong>Medical / audiology records:</strong> Include the clinic notes or audiogram showing your tinnitus complaint or diagnosis.');
      }
      if (otherYes && !noiseHigh) {
        evidence.push('<strong>Medical nexus opinion (if secondary):</strong> If claiming tinnitus secondary to TBI, Meniere’s disease, TMJ, or medication, a doctor’s statement linking the two strengthens the claim.');
      }
      evidence.push('<strong>Buddy statements (optional):</strong> Statements from people who served with you or family members who have seen how the ringing affects your sleep or focus.');
    }

    return {
      title: 'Tinnitus (DC 6260)',
      verdict: verdict,
      cls: cls,
      explanation: explanation,
      tier: '10%',
      tierWhy: 'Single maximum standalone rating for recurrent tinnitus (one ear, both ears, or in the head) under 38 CFR § 4.87.',
      alreadyRated: state.tinRated === '10',
      ratedLabel: '10%',
      evidence: evidence
    };
  }

  function renderResultCard(r) {
    var html = '<div class="res-card ' + r.cls + '">' +
      '<div class="res-head">' +
        '<h3 class="res-cond">' + esc(r.title) + '</h3>' +
        '<span class="verdict-pill ' + r.cls + '">' + esc(r.verdict) + '</span>' +
      '</div>' +
      '<p style="margin:0 0 10px;font-size:15.5px;line-height:1.55">' + r.explanation + '</p>';

    if (r.alreadyRated) {
      html += '<div class="protect-box"><strong>Existing-rating protection (38 CFR &sect; 3.951(a)):</strong> Because you are already rated ' + esc(r.ratedLabel) + ', a future rating schedule change cannot reduce your existing rating unless medical evidence shows your condition has actually improved.</div>';
    }

    if (r.cls !== 'unlikely') {
      html += '<div class="rating-box"><strong>Current rating tier you may fit: ' + esc(r.tier) + '</strong><br>' + esc(r.tierWhy) + '</div>';
    }

    if (r.evidence.length) {
      html += '<div class="res-sub">Evidence to gather</div><ul class="res-list">' +
        r.evidence.map(function (item) { return '<li>' + item + '</li>'; }).join('') +
        '</ul>';
    }

    html += '</div>';
    return html;
  }

  function showResults() {
    var cards = [];
    if (state.branch === 'sa' || state.branch === 'both') cards.push(evaluateSleepApnea());
    if (state.branch === 'tin' || state.branch === 'both') cards.push(evaluateTinnitus());

    var html = '<div class="step-meta"><span>Your results</span><span>Based on current Dec 2026 VA criteria</span></div>' +
      cards.map(renderResultCard).join('') +
      '<div class="next-box">' +
        '<h3>Practical next steps</h3>' +
        '<ul class="res-list">' +
          '<li><strong>Consider an Intent to File (VA Form 21-0966):</strong> Filing an Intent to File locks in a potential effective date for up to 1 year while you gather a sleep study, records, or statements. <a href="https://www.va.gov/resources/your-intent-to-file-a-va-claim/" target="_blank" rel="noopener">Learn about Intent to File on VA.gov &rarr;</a></li>' +
          '<li><strong>File when your evidence is ready:</strong> You can file online through <a href="https://www.va.gov/disability/how-to-file-claim/" target="_blank" rel="noopener">VA.gov&rsquo;s disability claim portal</a> or work with an accredited VSO, claims agent, or attorney.</li>' +
          '<li><strong>Use our free prep tools:</strong> Draft statements with the <a href="/tools/statement-builder.html">Statement Builder</a>, check noise exposure in the <a href="/tools/mos-condition-checker.html">MOS Condition Checker</a>, or print <a href="/tools/symptom-logs.html">Symptom Logs</a>.</li>' +
        '</ul>' +
      '</div>' +
      '<div class="rule-box">' +
        '<h3>What&rsquo;s being considered &mdash; and what it means for you</h3>' +
        '<p><strong>Congress dropped the cuts:</strong> H.R. 9237 (the Major Richard Star Take Care of America&rsquo;s Veterans Act), passed by Congress on December 16, 2026, removed all sleep apnea and tinnitus rating changes.</p>' +
        '<p><strong>VA&rsquo;s 2022 proposed rule is still pending:</strong> Separately, VA proposed changing sleep apnea (to rate by treatment effectiveness instead of CPAP use) and folding standalone tinnitus into underlying conditions (87 FR 8474, RIN 2900-AQ72). That rule is <strong>not final</strong>; the latest federal Unified Agenda estimates Final Action around April 2027, which is non-binding and subject to change.</p>' +
        '<p><strong>Existing ratings are generally protected:</strong> Under <strong>38 CFR &sect; 3.951(a)</strong>, a rating schedule change cannot reduce a disability rating already in effect on the date of the change unless medical evidence shows actual improvement. Ratings held for 5+ years carry added stabilization rules (38 CFR &sect; 3.344), and ratings held 20+ years are protected except for fraud (38 CFR &sect; 3.951(b)).</p>' +
      '</div>' +
      '<div class="disclaimer-box">' +
        '<strong>Not a VA decision:</strong> This checker is for general information and educational planning only. Only the Department of Veterans Affairs can decide service connection and assign a disability rating based on your full medical and service record. For plain-English help understanding a VA decision letter or C&amp;P exam, Decision Debrief is free to download with free tools built in and optional paid features.' +
      '</div>' +
      '<div class="btn-row" style="margin-top:18px">' +
        '<button class="btn ghost" type="button" id="sat-restart">Start over</button>' +
        '<a class="btn" href="/tools/c-and-p-exam-prep.html">Prep for your C&amp;P exam &rarr;</a>' +
      '</div>';

    resultsEl.innerHTML = html;
    quizEl.classList.add('hidden');
    resultsEl.classList.remove('hidden');

    var restartBtn = document.getElementById('sat-restart');
    if (restartBtn) {
      restartBtn.addEventListener('click', function () {
        stepIndex = 0;
        resultsEl.classList.add('hidden');
        quizEl.classList.remove('hidden');
        renderStep();
        quizEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'sa_tinnitus_checker_complete', { branch: state.branch });
    }
    resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  stageEl.addEventListener('click', function (e) {
    var btn = e.target.closest('.opt-btn');
    if (!btn) return;

    var key = btn.getAttribute('data-key');
    var multiKey = btn.getAttribute('data-multi');
    var val = btn.getAttribute('data-val');

    if (key) {
      state[key] = val;
      renderStep();
    } else if (multiKey) {
      var arr = state[multiKey].slice();
      if (val === 'none') {
        arr = ['none'];
      } else {
        arr = arr.filter(function (v) { return v !== 'none'; });
        var idx = arr.indexOf(val);
        if (idx === -1) arr.push(val);
        else arr.splice(idx, 1);
      }
      state[multiKey] = arr;
      renderStep();
    }
  });

  backBtn.addEventListener('click', function () {
    if (stepIndex > 0) {
      stepIndex--;
      renderStep();
    }
  });

  nextBtn.addEventListener('click', function () {
    var steps = getSteps();
    if (!isStepValid(steps[stepIndex])) return;
    if (stepIndex < steps.length - 1) {
      stepIndex++;
      renderStep();
    } else {
      showResults();
    }
  });

  renderStep();
})();
