// Public website settings. Edit after uploading a static build; no rebuild needed.
// Never put SMTP passwords, API secrets or private keys in this file.
window.ADVANCEREX_RUNTIME_CONFIG = {
  pdfExtractorUrl: "",
  // Leave blank on Vercel so website requests use the same-origin /api routes.
  // Production also rejects localhost/127.0.0.1 values as a safety measure.
  siteApiUrl: "",
  contactEmail: "",          // Verified public address, e.g. business@your-domain.com
  contactPhone: "",          // International format, e.g. +91XXXXXXXXXX
  whatsappNumber: "",       // Digits only with country code, e.g. 91XXXXXXXXXX
  // Usually blank: defaults to the integrated Node API /api/contact.
  formEndpoint: ""
};
