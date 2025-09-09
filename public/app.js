document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('report-form');
  const statusEl = document.getElementById('status');
  const anonymousEl = document.getElementById('anonymous');
  const nameEl = document.getElementById('name');
  const contactEl = document.getElementById('contact');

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

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('Submitting...', true);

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
      setStatus('Please enter a brief description.', false);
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
      setStatus('Thank you. Your report was submitted successfully.', true);
      form.reset();
      toggleIdentityFields();
    } catch (err) {
      setStatus(err.message || 'Something went wrong. Please try again.', false);
    }
  });
});


