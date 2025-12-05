  // Adjust these endpoints to match your backend routes
    const API = {
      get: '/api/company-settings',   // GET returns { _id, companyName, contact1, contact2, address, logo, printLanguage }
      save: '/api/company-settings'   // PUT (or POST) accepts JSON or multipart if you support file upload
    };

    const el = (id) => document.getElementById(id);

    const state = {
      existing: null,
    };

    async function fetchSettings() {
      try {
        const res = await fetch(API.get, { headers: { 'Accept': 'application/json' } });
        if (!res.ok) return; // No settings yet
        const data = await res.json();
        state.existing = data;
        fillForm(data);
      } catch (e) {
        console.warn('Failed to load settings', e);
      }
    }

    function fillForm(data) {
      el('settingsId').value = data._id || '';
      el('companyName').value = data.companyName || '';
      el('contact1').value = data.contact1 || '';
      el('contact2').value = data.contact2 || '';
      el('address').value = data.address || '';
      el('printLanguage').value = data.printLanguage || 'english';

      setLogoPreview(data.logo || null);
    }

    function setLogoPreview(src) {
      const img = el('logoPreview');
      const placeholder = el('logoPlaceholder');
      const fileName = el('logoFileName');
      const removeBtn = el('removeLogoBtn');

      if (src) {
        img.src = src;
        img.classList.remove('hidden');
        placeholder.classList.add('hidden');
        removeBtn.classList.remove('hidden');
        fileName.textContent = '';
        el('removeLogo').value = 'false';
      } else {
        img.src = '';
        img.classList.add('hidden');
        placeholder.classList.remove('hidden');
        removeBtn.classList.add('hidden');
        fileName.textContent = '';
        el('removeLogo').value = 'false';
      }
    }

    function validateForm() {
      const companyName = el('companyName').value.trim();
      const contact1 = el('contact1').value.trim();

      if (!companyName) {
        Swal.fire('Required', 'Company Name is required.', 'warning');
        return false;
      }
      if (!contact1) {
        Swal.fire('Required', 'Primary Contact is required.', 'warning');
        return false;
      }
      return true;
    }

    el('logo').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      const name = file ? file.name : '';
      el('logoFileName').textContent = name;

      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => setLogoPreview(ev.target.result);
        reader.readAsDataURL(file);
        el('removeLogo').value = 'false';
      } else {
        // If cleared
        if (!state.existing?.logo) setLogoPreview(null);
      }
    });

    el('removeLogoBtn').addEventListener('click', () => {
      setLogoPreview(null);
      el('logo').value = '';
      el('removeLogo').value = 'true';
    });

    el('resetBtn').addEventListener('click', () => {
      if (state.existing) fillForm(state.existing);
      else el('settingsForm').reset();
      el('logo').value = '';
      el('removeLogo').value = 'false';
    });

    el('settingsForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateForm()) return;

      const saveBtn = el('saveBtn');
      saveBtn.disabled = true;

      try {
        // If you support file upload on backend (multer), send multipart:
        // const formData = new FormData();
        // formData.append('companyName', el('companyName').value.trim());
        // formData.append('contact1', el('contact1').value.trim());
        // formData.append('contact2', el('contact2').value.trim());
        // formData.append('address', el('address').value.trim());
        // formData.append('printLanguage', el('printLanguage').value);
        // formData.append('removeLogo', el('removeLogo').value);
        // if (el('logo').files[0]) formData.append('logo', el('logo').files[0]);
        // const res = await fetch(API.save, { method: 'PUT', body: formData });

        // JSON mode (send base64 dataURL if chosen)
        const payload = {
          companyName: el('companyName').value.trim(),
          contact1: el('contact1').value.trim(),
          contact2: el('contact2').value.trim(),
          address: el('address').value.trim(),
          printLanguage: el('printLanguage').value,
          removeLogo: el('removeLogo').value === 'true'
        };

        // If a new logo preview exists and not removed, send it (data URL)
        const hasPreview = !el('logoPreview').classList.contains('hidden') && el('logoPreview').src;
        if (hasPreview && !payload.removeLogo) {
          payload.logo = el('logoPreview').src; // data URL; backend can store or replace with file handling later
        } else if (state.existing?.logo && !payload.removeLogo) {
          payload.logo = state.existing.logo;
        } else {
          payload.logo = null;
        }

        const res = await fetch(API.save, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error('Save failed');
        const saved = await res.json();
        state.existing = saved;
        fillForm(saved);

        Swal.fire('Saved', 'Company settings updated.', 'success');
      } catch (err) {
        console.error(err);
        Swal.fire('Error', 'Could not save settings.', 'error');
      } finally {
        saveBtn.disabled = false;
      }
    });

    document.addEventListener('DOMContentLoaded', fetchSettings);