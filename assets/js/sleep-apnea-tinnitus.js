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
    var directStrong = state.saInService === 'diagnosed';
    var directDoc = state.saInService === 'documented';
    var secondaries = state.saSecondaries.filter(function (v) { return v !== 'none'; });
    var hasSecondary = secondaries.length > 0;

    var tier = '0%';
    if (state.saSymptoms === 'severe') {
      tier = '100%';
    } else if (state.saTreatment === 'cpap') {
      tier = '50%';
    } else if (state.saSymptoms === 'daytime') {
      tier = '30%';
    }

    var verdict, cls, explanation;

    if (state.saRated === '50+') {
      verdict = 'Looks like a strong possibility';
      cls = 'strong';
      explanation = 'You are already service-connected at 50% or higher for sleep apnea, and existing ratings are generally protected from schedule changes under 38 CFR &sect; 3.951(a).';
    } else if (state.saRated === '0' || state.saRated === '30') {
      if ((state.saRated === '0' && (tier === '30%' || tier === '50%' || tier === '100%')) ||
          (state.saRated === '30' && (tier === '50%' || tier === '100%'))) {
        verdict = 'Looks like a strong possibility';
        cls = 'strong';
        explanation = 'You are already service-connected at ' + state.saRated + '%, and your current treatment or symptoms may qualify you for a higher rating under today&rsquo;s DC 6847 criteria.';
      } else {
        verdict = 'Possible';
        cls = 'possible';
        explanation = 'You are already service-connected at ' + state.saRated + '% for sleep apnea, and your existing rating is generally protected from schedule changes under 38 CFR &sect; 3.951(a).';
      }
    } else if (hasStudy && directStrong) {
      verdict = 'Looks like a strong possibility';
      cls = 'strong';
      explanation = 'You have both a sleep-study diagnosis and an in-service diagnosis of sleep apnea, which are the core elements for direct service connection.';
    } else if (hasStudy && (directDoc || hasSecondary)) {
      verdict = 'Looks like a strong possibility';
      cls = 'strong';
      explanation = 'You have a sleep-study diagnosis and a potential path to connect it to service' +
        (directDoc ? ' through in-service symptoms' : '') +
        (hasSecondary ? (directDoc ? ' or' : ' through') + ' secondary connection to a service-connected condition' : '') +
        '.';
    } else if (!hasStudy && state.saStudy === 'symptoms_only' && (directStrong || directDoc || hasSecondary)) {
      verdict = 'Possible';
      cls = 'possible';
      explanation = 'You have sleep apnea symptoms and a potential service-connection path, though VA requires a confirmed sleep-study diagnosis first.';
    } else if (hasStudy && !directStrong && !directDoc && !hasSecondary) {
      verdict = 'Possible';
      cls = 'possible';
      explanation = 'You have a confirmed sleep-study diagnosis, but VA also requires a documented link to military service or a service-connected condition.';
    } else {
      verdict = 'Unlikely right now';
      cls = 'unlikely';
      explanation = 'VA requires a confirmed sleep-study diagnosis, an in-service event or service-connected primary condition, and a medical link between them.';
    }

    return {
      title: 'Sleep Apnea (DC 6847)',
      verdict: verdict,
      cls: cls,
      explanation: explanation
    };
  }

  function evaluateTinnitus() {
    var recurrent = state.tinRecurrent === 'yes';
    var occasional = state.tinRecurrent === 'occasional';
    var noiseHigh = state.tinNoise === 'high';
    var noisePoss = state.tinNoise === 'possible';
    var otherYes = state.tinOther === 'yes';

    var verdict, cls, explanation;

    if (state.tinRated === '10') {
      verdict = 'Looks like a strong possibility';
      cls = 'strong';
      explanation = 'You are already rated at the 10% maximum for tinnitus, and existing ratings are generally protected from schedule changes under 38 CFR &sect; 3.951(a).';
    } else if (recurrent && (noiseHigh || otherYes)) {
      verdict = 'Looks like a strong possibility';
      cls = 'strong';
      explanation = 'You have recurrent tinnitus along with ' +
        (noiseHigh ? 'in-service hazardous noise exposure' : 'in-service onset or a link to a service-connected condition') +
        ', which aligns with today&rsquo;s DC 6260 criteria.';
    } else if (recurrent && noisePoss) {
      verdict = 'Possible';
      cls = 'possible';
      explanation = 'You have recurrent tinnitus, so the main gap to close is documenting your in-service hazardous noise exposure.';
    } else if (recurrent && !noiseHigh && !noisePoss && !otherYes) {
      verdict = 'Possible';
      cls = 'possible';
      explanation = 'You have recurrent tinnitus, but VA still requires an in-service noise event or a link to a service-connected condition.';
    } else if (occasional) {
      verdict = 'Unlikely right now';
      cls = 'unlikely';
      explanation = 'VA&rsquo;s DC 6260 criteria require recurrent (ongoing or regularly returning) tinnitus rather than brief, occasional ringing.';
    } else {
      verdict = 'Unlikely right now';
      cls = 'unlikely';
      explanation = 'Without recurrent ringing, buzzing, or hissing in your ears or head, you would not currently meet VA&rsquo;s DC 6260 criteria.';
    }

    return {
      title: 'Tinnitus (DC 6260)',
      verdict: verdict,
      cls: cls,
      explanation: explanation
    };
  }

  function renderResultCard(r) {
    return '<div class="res-card ' + r.cls + '">' +
      '<div class="res-head">' +
        '<h3 class="res-cond">' + esc(r.title) + '</h3>' +
        '<span class="verdict-pill ' + r.cls + '">' + esc(r.verdict) + '</span>' +
      '</div>' +
      '<p class="res-why">' + r.explanation + '</p>' +
    '</div>';
  }

  function showResults() {
    var cards = [];
    if (state.branch === 'sa' || state.branch === 'both') cards.push(evaluateSleepApnea());
    if (state.branch === 'tin' || state.branch === 'both') cards.push(evaluateTinnitus());

    var html = '<div class="step-meta"><span>Your quick verdict</span><span>Based on current Dec 2026 VA criteria</span></div>' +
      cards.map(renderResultCard).join('') +
      '<div class="app-breakdown-cta">' +
        '<span class="kicker">Full breakdown in the app</span>' +
        '<h3>Unlock your full claim breakdown</h3>' +
        '<p class="cta-copy">See your full breakdown in the Decision Debrief app: the rating level you may fit, the exact evidence to gather, and your next steps.</p>' +
        '<p class="cta-soon">Full Sleep Apnea &amp; Tinnitus Claim Checker coming in the next Decision Debrief update &mdash; download now so it&rsquo;s ready.</p>' +
        '<div class="store-badges">' +
          '<a class="store-apple" href="https://apps.apple.com/us/app/decision-debrief/id6844838412"><img src="/assets/download-on-the-app-store.svg" width="120" height="40" alt="Download on the App Store"></a>' +
          '<a class="store-google" href="https://play.google.com/store/apps/details?id=com.veteranadvocacygroup.decisiondebrief"><img src="/assets/get-it-on-google-play.png" width="134" height="40" alt="Get it on Google Play"></a>' +
        '</div>' +
        '<p class="cta-meta">Free to download &bull; Free tools built in &bull; Optional paid features</p>' +
      '</div>' +
      '<div class="rule-box">' +
        '<h3>VA&rsquo;s pending rule &amp; existing-rating protection</h3>' +
        '<p><strong>Pending VA proposal (RIN 2900-AQ72):</strong> Congress removed sleep apnea and tinnitus cuts from H.R. 9237, but VA&rsquo;s 2022 proposed rule is still pending and <strong>not final</strong> (estimated April 2027 on the federal Unified Agenda, non-binding and subject to change).</p>' +
        '<p><strong>Existing ratings protected (38 CFR &sect; 3.951(a)):</strong> A rating schedule change cannot reduce an existing disability rating unless medical evidence shows actual improvement.</p>' +
        '<p class="itf-line">Thinking about filing? An Intent to File (VA Form 21-0966) can lock in an effective date for up to 1 year: <a href="https://www.va.gov/resources/your-intent-to-file-a-va-claim/" target="_blank" rel="noopener">Learn about Intent to File on VA.gov &rarr;</a></p>' +
      '</div>' +
      '<div class="disclaimer-box">' +
        '<strong>Not a VA decision:</strong> This checker is for general information and educational planning only. Only the Department of Veterans Affairs can decide service connection and assign a disability rating based on your full medical and service record.' +
      '</div>' +
      '<div class="btn-row" style="margin-top:18px">' +
        '<button class="btn ghost" type="button" id="sat-restart">Start over</button>' +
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
