// Public website settings. Edit after uploading a static build; no rebuild needed.
// Never put SMTP passwords, API secrets or private keys in this file.
window.ADVANCEREX_RUNTIME_CONFIG = {
  pdfExtractorUrl: "",
  // Optional: only for split Render Static + Node API. Same-origin Node deployment leaves blank.
  siteApiUrl: "",
  contactEmail: "",          // Verified public address, e.g. business@your-domain.com
  contactPhone: "",          // International format, e.g. +91XXXXXXXXXX
  whatsappNumber: "",       // Digits only with country code, e.g. 91XXXXXXXXXX
  // Usually blank: defaults to the integrated Node API /api/contact.
  formEndpoint: ""
};
