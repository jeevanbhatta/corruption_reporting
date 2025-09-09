document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('report-form');
  const statusEl = document.getElementById('status');
  const anonymousEl = document.getElementById('anonymous');
  const nameEl = document.getElementById('name');
  const contactEl = document.getElementById('contact');
  const npBtn = document.getElementById('lang-np');
  const enBtn = document.getElementById('lang-en');

  function setStatus(message, ok = true) {
    statusEl.textContent = message;
    statusEl.className = ok ? 'ok' : 'err';
  }

  function toggleIdentityFields() {
    const isAnon = anonymousEl.checked;
    nameEl.disabled = isAnon;
    contactEl.disabled = isAnon;
    if (isAnon) {
      nameEl.value = '';
      contactEl.value = '';
    }
  }

  anonymousEl.addEventListener('change', toggleIdentityFields);
  toggleIdentityFields();

  const i18n = {
    np: {
      title: 'भ्रष्टाचार रिपोर्ट गर्नुहोस्',
      subtitle: 'क what भयो भन्नुहोस्। तपाईं गोप्य रूपमा पठाउन सक्नुहुन्छ।',
      incidentType: 'घटनाको प्रकार',
      incidentTypeHelp: 'ऐच्छिक',
      description: 'के भयो?',
      descriptionHelp: 'आवश्यक। कृपया आफ्नो सुरक्षामा असर पर्ने संवेदनशील विवरण नहाल्नुहोस्।',
      date: 'कहिले भयो? (ऐच्छिक)',
      dateHelp: 'ऐच्छिक',
      location: 'स्थान (ऐच्छिक)',
      locationHelp: 'ऐच्छिक',
      anonymous: 'गोप्य रूपमा पठाउनुहोस्',
      name: 'तपाईंको नाम (ऐच्छिक)',
      contact: 'सम्पर्क जानकारी (ऐच्छिक)',
      video: 'भिडियो अपलोड (ऐच्छिक)',
      videoHelp: 'अधिकतम २०० एमबी। MP4/WEBM/MOV/OGG',
      privacy: 'पेश गर्दा, तपाईंको रिपोर्ट यो सर्भरमा फाइलको रूपमा स्थानीय रूपमा सुरक्षित हुन्छ। पासवर्ड, खाता नम्बर वा संवेदनशील जानकारी नहाल्नुहोस्। गोप्य रोज्दा परिचय खुल्ने विवरण नहाल्नुहोस्।',
      submit: 'रिपोर्ट पठाउनुहोस्',
      statusSubmitting: 'पठाइँदैछ...',
      statusSuccess: 'धन्यवाद। तपाईंको रिपोर्ट सफलतापूर्वक पठाइयो।',
      statusNeedDescription: 'कृपया छोटो विवरण लेख्नुहोस्।'
    },
    en: {
      title: 'Report Corruption',
      subtitle: 'Share what happened. You may submit anonymously.',
      incidentType: 'Incident type',
      incidentTypeHelp: 'Optional',
      description: 'What happened?',
      descriptionHelp: 'Required. Please avoid sensitive details that risk your safety.',
      date: 'When did it happen? (optional)',
      dateHelp: 'Optional',
      location: 'Location (optional)',
      locationHelp: 'Optional',
      anonymous: 'Submit anonymously',
      name: 'Your name (optional)',
      contact: 'Contact info (optional)',
      video: 'Upload video (optional)',
      videoHelp: 'Max 200 MB. MP4/WEBM/MOV/OGG',
      privacy: 'By submitting, you agree that your report will be stored locally on this server in a simple file. Do not include passwords, financial account numbers, or other highly sensitive information. If you choose anonymity, do not share identifying details.',
      submit: 'Submit report',
      statusSubmitting: 'Submitting...',
      statusSuccess: 'Thank you. Your report was submitted successfully.',
      statusNeedDescription: 'Please enter a brief description.'
    }
  };

  function applyLang(lang) {
    const t = i18n[lang];
    document.getElementById('title').textContent = t.title;
    document.getElementById('subtitle').textContent = t.subtitle;
    document.getElementById('label-incidentType').textContent = t.incidentType;
    document.getElementById('help-incidentType').textContent = t.incidentTypeHelp;
    document.getElementById('label-description').textContent = t.description;
    document.getElementById('help-description').textContent = t.descriptionHelp;
    document.getElementById('label-date').textContent = t.date;
    document.getElementById('help-date').textContent = t.dateHelp;
    document.getElementById('label-location').textContent = t.location;
    document.getElementById('help-location').textContent = t.locationHelp;
    document.getElementById('label-anonymous').textContent = t.anonymous;
    document.getElementById('label-name').textContent = t.name;
    document.getElementById('label-contact').textContent = t.contact;
    document.getElementById('label-video').textContent = t.video;
    document.getElementById('help-video').textContent = t.videoHelp;
    document.getElementById('privacy').textContent = t.privacy;
    document.getElementById('submit-btn').textContent = t.submit;

    npBtn.classList.toggle('active', lang === 'np');
    enBtn.classList.toggle('active', lang === 'en');
    localStorage.setItem('lang', lang);
  }

  function getLang() {
    return localStorage.getItem('lang') || 'np';
  }

  npBtn.addEventListener('click', () => applyLang('np'));
  enBtn.addEventListener('click', () => applyLang('en'));
  applyLang(getLang());

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus((i18n[getLang()] || i18n.np).statusSubmitting, true);

    const formData = new FormData();
    formData.append('incidentType', document.getElementById('incidentType').value || '');
    formData.append('description', document.getElementById('description').value.trim());
    formData.append('date', document.getElementById('date').value || '');
    formData.append('location', document.getElementById('location').value.trim() || '');
    formData.append('name', nameEl.value.trim() || '');
    formData.append('contact', contactEl.value.trim() || '');
    const videoInput = document.getElementById('video');
    if (videoInput && videoInput.files && videoInput.files[0]) {
      formData.append('video', videoInput.files[0]);
    }

    if (!formData.get('description')) {
      setStatus((i18n[getLang()] || i18n.np).statusNeedDescription, false);
      return;
    }

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        body: formData
      });

      let json;
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        json = await res.json();
      } else {
        const text = await res.text();
        json = { error: text.slice(0, 200) };
      }

      if (!res.ok) throw new Error(json.error || 'Request failed');
      setStatus((i18n[getLang()] || i18n.np).statusSuccess, true);
      form.reset();
      toggleIdentityFields();
    } catch (err) {
      setStatus(err.message || 'Something went wrong. Please try again.', false);
    }
  });
});


