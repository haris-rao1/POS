 let companySettings;
 document.addEventListener('DOMContentLoaded', fetchSettings);
   
   const API = {
      get: '/api/company-settings',   // GET returns { _id, companyName, contact1, contact2, address, logo, printLanguage }
    };

 async function fetchSettings() {
      try {
        const res = await fetch(API.get, { headers: { 'Accept': 'application/json' } });
        if (!res.ok) return; // No settings yet
        const data = await res.json();
        companySettings=data;

         document.getElementById('companyName').textContent = companySettings.companyName || 'SoftLogic Lab';

         document.getElementById('companyLogo').src = companySettings.logo || '/logo.jpg';

      } catch (e) {
        console.warn('Failed to load settings', e);
      }
    }

   