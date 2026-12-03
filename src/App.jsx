import React, { useEffect, useState, useContext, createContext } from 'react';
import {
  ArrowRight, ArrowUpRight, ArrowLeft, Check, CheckCircle2, ChevronDown, ChevronRight,
  Code2, Database, FileCheck2, FileJson, FileSpreadsheet,
  FileText, Headphones, Layers3, LayoutDashboard, LockKeyhole, Mail, Menu,
  MessageCircle, PhoneCall, ShieldCheck, Sparkles, Workflow, X, Zap,
  ScanSearch, ListChecks, TrendingUp, Play, Send, Info,
  Clock, Download, Copy, Users, Fingerprint,
  ChevronUp, Gauge, BadgeCheck, Moon, Sun,
  Currency,
  MapPinIcon
} from 'lucide-react';
import { normalizeSiteApiBase } from './runtime-config.js';

const RUNTIME = typeof window !== 'undefined' ? (window.ADVANCEREX_RUNTIME_CONFIG || {}) : {};
// Production Vercel deployments use same-origin /api routes. VITE_SITE_API_URL
// is intentionally development-only so a dashboard variable cannot bake a
// localhost URL into a production bundle.
const BUILD_SITE_API_URL = import.meta.env.DEV ? import.meta.env.VITE_SITE_API_URL : '';
const SITE_API_BASE = normalizeSiteApiBase(RUNTIME.siteApiUrl || BUILD_SITE_API_URL, { production: import.meta.env.PROD });
const siteEndpoint = (route) => `${SITE_API_BASE}${route}`;
const EXTRACTOR_URL = (RUNTIME.pdfExtractorUrl || import.meta.env.VITE_PDF_EXTRACTOR_URL || '').trim();
const API_URL = (import.meta.env.VITE_EXTRACTOR_API_URL || '').trim();
const CONTACT_EMAIL = (RUNTIME.contactEmail || import.meta.env.VITE_CONTACT_EMAIL || '').trim();
const FORM_ENDPOINT = (RUNTIME.formEndpoint || import.meta.env.VITE_FORM_ENDPOINT || '').trim();
const CONTACT_PHONE = (RUNTIME.contactPhone || import.meta.env.VITE_CONTACT_PHONE || '').trim();
const WHATSAPP_NUMBER = String(RUNTIME.whatsappNumber || import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '');
const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://advancerex.com').replace(/\/$/, '');

const DEFAULT_PRODUCTS = [
  {
    slug: 'pdf-extractor', n: '01', name: 'Policy Extractor', eyebrow: 'DOCUMENT INTELLIGENCE',
    short: 'Turn insurance policy PDFs into structured, actionable data.',
    desc: 'A simpler way to process policy documents. Upload individual or bulk PDFs, extract relevant policy information, and bring standardized data into the systems you already use.',
    state: 'live', icon: ScanSearch, theme: 'blue', label: 'Available now',
    highlights: ['Bulk document uploads', 'Structured policy data', 'CSV download', 'Developer API access'],
    benefits: [
      ['Less manual entry', 'Reduce time spent reading and retyping details from policy documents.'],
      ['A consistent output', 'Use structured fields across document workflows, exports, and integrations.'],
      ['Built for teams & systems', 'Use the web workspace or connect your own application through an API.'],
    ],
    workflow: [
      ['Upload or connect', 'Submit policy PDFs through the web workspace or your own backend integration.'],
      ['Extract & validate', 'Process policy details and return standardized fields for review.'],
      ['Export or integrate', 'Download CSV through the dashboard or receive JSON through the developer API.'],
    ]
  },
  {
    slug: 'insurance-platform', n: '02', name: 'Insurance Platform', eyebrow: 'POLICY OPERATIONS',
    short: 'A connected workspace for modern insurance operations.',
    desc: 'An insurance operations platform designed to connect workflows and information so teams can work efficiently.',
    state: 'soon', icon: ShieldCheck, theme: 'indigo', label: 'Coming soon',
    highlights: ['Insurance workflows', 'Connected operations', 'Organized policy data', 'Role-aware workspace'],
    benefits: [
      ['One operating view', 'Bring related insurance activities into a more organized workspace.'],
      ['Designed for collaboration', 'Support teams working across policy and service processes.'],
      ['Workflow visibility', 'Make operational handoffs easier to follow.'],
    ]
  },
  {
    slug: 'grid-provider', n: '03', name: 'Grid Provider', eyebrow: 'DISTRIBUTION INTELLIGENCE',
    short: 'A smarter home for rate grids and comparison workflows.',
    desc: 'A platform for managing structured insurer grids and making relevant comparison information easier to use.',
    state: 'soon', icon: Layers3, theme: 'violet', label: 'Coming soon',
    highlights: ['Grid management', 'Structured comparisons', 'Business rules', 'Integration-ready design'],
    benefits: [
      ['Keep grids organized', 'Work toward a central place for structured grid information.'],
      ['Reduce manual comparisons', 'Make repeatable business-rule lookups easier.'],
      ['Support integrations', 'Plan for workflows that can connect to partner systems.'],
    ]
  },
  {
    slug: 'calling-agent', n: '04', name: 'Calling Agent', eyebrow: 'VOICE AUTOMATION',
    short: 'Voice-powered customer conversations, thoughtfully automated.',
    desc: 'A voice automation platform for businesses that manage repeatable customer conversations and follow-up workflows.',
    state: 'soon', icon: Headphones, theme: 'cyan', label: 'Coming soon',
    highlights: ['Voice workflows', 'Call campaign concepts', 'Conversation summaries', 'CRM-oriented design'],
    benefits: [
      ['More consistent outreach', 'Explore structured calling workflows for routine conversations.'],
      ['Better follow-through', 'Design for clear outcomes, summaries, and next actions.'],
      ['Human oversight', 'Keep business teams informed and in control of customer interactions.'],
    ]
  }
];

const HERO_SAMPLES = [
  {
    id: 'motor',
    tab: 'Motor Policy',
    file: 'motor-comprehensive-2026.pdf',
    meta: 'Motor • Comprehensive • 4 pages',
    fields: [
      ['Policyholder', 'Aarav Mehta'],
      ['Vehicle No.', 'TS09AB1234'],
      ['Policy Number', 'POL-2026-001245'],
      ['Coverage / IDV', '₹8,40,000 • Active']
    ],
    json: {
      policy_type: 'motor_comprehensive',
      policyholder: 'Aarav Mehta',
      vehicle_number: 'TS09AB1234',
      policy_number: 'POL-2026-001245',
      idv_amount: 840000,
      status: 'verified'
    }
  },
  {
    id: 'health',
    tab: 'Health Policy',
    file: 'family-floater-health.pdf',
    meta: 'Health • Family Floater • 6 pages',
    fields: [
      ['Primary Insured', 'Riya Shah'],
      ['Plan Category', 'Family Floater (4 Members)'],
      ['Policy Number', 'HLT-2026-884120'],
      ['Sum Insured', '₹15,00,000 • Active']
    ],
    json: {
      policy_type: 'health_floater',
      primary_insured: 'Riya Shah',
      members_covered: 4,
      policy_number: 'HLT-2026-884120',
      sum_insured: 1500000,
      status: 'verified'
    }
  },
  {
    id: 'commercial',
    tab: 'Commercial',
    file: 'commercial-fire-schedule.pdf',
    meta: 'Commercial • Fire & Perils • 9 pages',
    fields: [
      ['Insured Entity', 'Apex Logistics Pvt. Ltd.'],
      ['Risk Location', 'Hyderabad Warehouse Unit 04'],
      ['Policy Number', 'COM-2026-391044'],
      ['Total Sum Insured', '₹2,50,00,000 • Active']
    ],
    json: {
      policy_type: 'commercial_fire',
      insured_entity: 'Apex Logistics Pvt. Ltd.',
      risk_location: 'Hyderabad Warehouse Unit 04',
      policy_number: 'COM-2026-391044',
      sum_insured: 25000000,
      status: 'verified'
    }
  }
];

const SPOTLIGHT_ROWS = [
  ['Aarav Mehta', 'TS09AB1234', 'POL-10482', 'Motor'],
  ['Riya Shah', 'KA03CD2067', 'POL-10483', 'Health'],
  ['Zoya Khan', 'MH12EF3098', 'POL-10484', 'Commercial']
];

const SUPPORTED_DOC_TYPES = ['Motor Policies', 'Health & Floater', 'Commercial Fire', 'Marine / Transit', 'Renewal Schedules'];

const ProductContext = createContext(DEFAULT_PRODUCTS);
const useProducts = () => useContext(ProductContext);

function ProductProvider({ children }) {
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const r = await fetch(siteEndpoint('/api/site/products'), { cache: 'no-store' });
        if (!r.ok) throw new Error('Product service unavailable');
        const payload = await r.json();
        if (!Array.isArray(payload.products)) return;
        if (alive) {
          setProducts(payload.products.map((config, i) => {
            const base = DEFAULT_PRODUCTS.find(p => p.slug === config.slug);
            return {...base, ...config, icon: base?.icon || Sparkles,
              theme: config.theme || base?.theme || 'blue', n: String(i+1).padStart(2,'0'),
              benefits: base?.benefits || [], highlights: config.highlights || base?.highlights || [],
              label: config.state === 'live' ? 'Live now' : 'Coming soon'};
          }));
        }
      } catch (e) {
        console.warn('Using default product catalog:', e.message);
      }
    }
    load();
    window.addEventListener('products-updated', load);
    const interval = setInterval(load, 60000);
    return () => { alive = false; clearInterval(interval); window.removeEventListener('products-updated', load); };
  }, []);
  return <ProductContext.Provider value={products}>{children}</ProductContext.Provider>;
}

const FAQS = [
  ['Which Advancerex product is currently available?', 'Each product page displays its current availability. Administrators may update launch status and links without a site deployment.'],
  ['Can I integrate Policy Extractor with my own application?', 'The PDF extraction platform includes developer API workflows. You can request integration access and use your organization’s approved API credentials from your backend.'],
  ['Can I upload multiple policy PDFs?', 'Yes. The Policy Extractor product supports batch processing. Applicable upload limits and pricing are managed in the extraction workspace.'],
  ['What can I download from the Policy Extractor dashboard?', 'CSV exports are available for customer-facing downloads. Developer API integrations can use structured JSON responses.'],
  ['Do I need an API integration to use the extractor?', 'No. It also includes a customer dashboard for uploading and reviewing documents.'],
  ['How does billing work for Policy Extractor?', 'Policy Extractor uses a prepaid credit model with organization-specific extraction prices. Check your workspace or contact the team for the applicable rate.'],
  ['How long are extraction results visible?', 'The customer workspace is designed to show extracted results for 30 days by default. Under the current configured policy, internal records can be retained beyond that period. See the privacy notice and your service agreement for details.'],
  ['Can I request access to an upcoming product?', 'Use the contact page to express interest. The live status of each product is shown on its page.']
];

const footerGroups = [
  { title: 'Products', links: [['Policy Extractor', '/products/pdf-extractor'], ['Insurance Platform', '/products/insurance-platform'], ['Grid Provider', '/products/grid-provider'], ['Calling Agent', '/products/calling-agent']] },
  { title: 'Company', links: [['About Advancerex', '/about'], ['Security & data', '/security'], ['Contact', '/contact'], ['FAQ', '/faq']] },
  { title: 'Resources', links: [['Pricing', '/pricing'], ['Developers', '/developers'], ['Privacy notice', '/privacy'], ['Terms of use', '/terms']] }
];

function useTheme() {
  const [theme, setTheme] = useState(() => (typeof document === 'undefined' ? 'light' : (document.documentElement.dataset.theme || 'light')));
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'light' ? '#f8fafc' : '#080d18');
    try { localStorage.setItem('advancerex-theme', next); } catch { }
  };
  return [theme, toggleTheme];
}

function getPath() { return window.location.pathname.replace(/\/+$/, '') || '/'; }
function navigate(path) {
  if (!path || path.startsWith('#')) return;
  if (/^https?:\/\//.test(path) || path.startsWith('mailto:')) {
    window.open(path, /^https?:\/\//.test(path) ? '_blank' : '_self', /^https?:\/\//.test(path) ? 'noopener,noreferrer' : '');
    return;
  }
  const next = new URL(path, window.location.origin);
  if (next.pathname + next.search === window.location.pathname + window.location.search) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  window.history.pushState({}, '', next.pathname + next.search);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function Link({ to, children, className = '', onClick, ...props }) {
  return (
    <a
      href={to}
      className={className}
      onClick={e => {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (!to.startsWith('/') || to.startsWith('//')) return;
        e.preventDefault();
        onClick?.();
        navigate(to);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

function Brand({ light = false }) {
  return (
    <Link to="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="Advancerex home">
      <span className="brand-symbol"><img src="/advancerex-ar.svg" alt="" aria-hidden="true" /></span>
      <span className="brand-word">ADVANCEREX<span className="brand-accent">.</span></span>
    </Link>
  );
}

function Tag({ children, kind = 'blue' }) { return <span className={`tag tag-${kind}`}>{children}</span>; }
function StateLabel({ product }) { return <span className={`status status-${product.state}`}><span className="status-dot" />{product.label}</span>; }

function PrimaryCTA({ light = false, children = 'Open Policy Extractor', showIcon = true }) {
  const catalog = useProducts();
  const current = catalog.find(p => p.slug === 'pdf-extractor');
  const dest = current?.state === 'live' ? (current.url || EXTRACTOR_URL) : '';
  return dest ? (
    <a className={`btn ${light ? 'btn-white' : 'btn-primary'}`} href={dest} target="_blank" rel="noopener noreferrer">
      {children}{showIcon && <ArrowUpRight size={17} />}
    </a>
  ) : (
    <Link to="/contact?interest=Policy%20Extractor" className={`btn ${light ? 'btn-white' : 'btn-primary'}`}>
      Request extractor access{showIcon && <ArrowRight size={17} />}
    </Link>
  );
}

function ThemeToggleButton({ theme, onToggle }) {
  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={onToggle}
    >
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
      <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
    </button>
  );
}

function Header({ path }) {
  const PRODUCTS = useProducts();
  const [menu, setMenu] = useState(false);
  const [drop, setDrop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [theme, toggleTheme] = useTheme();

  useEffect(() => { setMenu(false); setDrop(false); }, [path]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div className="announcement">
        <span className="pulse" />
        <strong>{PRODUCTS.some(p => p.state === 'live') ? 'AVAILABLE NOW' : 'PRODUCT UPDATES'}</strong>
        <span>Explore Advancerex tools built for modern insurance operations</span>
        <Link to="/products">Explore products <ArrowRight size={13} /></Link>
      </div>
      <header className={`site-header ${scrolled ? 'site-header-scrolled' : ''}`}>
        <div className="container navbar">
          <Brand />
          <nav className={`nav-links ${menu ? 'nav-links-open' : ''}`} aria-label="Main navigation">
            <div className={`nav-dropdown ${drop ? 'dropdown-open' : ''}`} onMouseEnter={() => setDrop(true)} onMouseLeave={() => setDrop(false)}>
              <button
                type="button"
                className={`nav-link nav-drop-trigger ${path.startsWith('/products') ? 'current' : ''}`}
                onClick={() => setDrop(d => !d)}
                aria-expanded={drop}
              >
                Products <ChevronDown size={14} className={drop ? 'chevron-rotated' : ''} />
              </button>
              <div className="dropdown-menu">
                {PRODUCTS.map(p => (
                  <Link to={`/products/${p.slug}`} key={p.slug} className="dropdown-product" onClick={() => setMenu(false)}>
                    <span className={`small-icon icon-${p.theme}`}><p.icon size={18} /></span>
                    <span>
                      <strong>{p.name}</strong>
                      <small>{p.state === 'live' ? 'Live workspace & API' : 'Coming soon'}</small>
                    </span>
                    <ArrowUpRight size={15} />
                  </Link>
                ))}
                <Link to="/products" className="all-products" onClick={() => setMenu(false)}>
                  View all products <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <Link className={`nav-link ${path === '/about' ? 'current' : ''}`} to="/about">About</Link>
            <Link className={`nav-link ${path === '/developers' ? 'current' : ''}`} to="/developers">Developers</Link>
            <Link className={`nav-link ${path === '/pricing' ? 'current' : ''}`} to="/pricing">Pricing</Link>
            <Link className={`nav-link ${path === '/contact' ? 'current' : ''}`} to="/contact">Contact</Link>
            <div className="mobile-actions"><PrimaryCTA /></div>
          </nav>
          <div className="header-right">
            <div className="desktop-actions"><PrimaryCTA /></div>
            <ThemeToggleButton theme={theme} onToggle={toggleTheme} />
            <button
              type="button"
              className="mobile-menu"
              aria-label={menu ? 'Close menu' : 'Open menu'}
              aria-expanded={menu}
              onClick={() => setMenu(m => !m)}
            >
              {menu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>
      {menu && <button type="button" aria-label="Close navigation menu" className="nav-scrim" onClick={() => setMenu(false)} />}
    </>
  );
}

function Footer() {
  const products = useProducts();
  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <Brand light />
          <p>Thoughtful technology for complex insurance workflows. From document intelligence to the next generation of connected operations.</p>
          <Link to="/contact" className="footer-contact">Let's talk <ArrowUpRight size={15} /></Link>
        </div>
        {footerGroups.map(g => (
          <div className="footer-group" key={g.title}>
            <h4>{g.title}</h4>
            {(g.title === 'Products' ? products.map(p => [p.name, `/products/${p.slug}`]) : g.links).map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}
          </div>
        ))}
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Advancerex. All rights reserved.</span>
        <span>Insurance technology, built to move forward.</span>
        <div>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/admin">Product Manager</Link>
        </div>
      </div>
    </footer>
  );
}

function SectionHeading({ eyebrow, title, copy, center = false }) {
  return (
    <div className={`section-heading ${center ? 'center' : ''}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </div>
  );
}

function Breadcrumb({ items }) {
  return (
    <div className="breadcrumb">
      <Link to="/">Home</Link>
      {items.map((item, i) => (
        <React.Fragment key={i}>
          <ChevronRight size={13} />
          {item.to ? <Link to={item.to}>{item.label}</Link> : <span>{item.label}</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

function ProductCard({ p, compact = false }) {
  const Icon = p.icon;
  return (
    <Link to={`/products/${p.slug}`} className={`product-card product-${p.theme} ${p.state === 'live' ? 'product-card-live' : ''} ${compact ? 'product-card-compact' : ''}`}>
      <div className="product-card-top">
        <div className={`product-icon icon-${p.theme}`}><Icon size={26} /></div>
        <StateLabel product={p} />
      </div>
      <span className="product-number">{p.eyebrow}</span>
      <h3>{p.name}</h3>
      <p>{p.short}</p>
      <div className="product-card-bottom">
        <span>{p.state === 'live' ? 'Explore live product' : 'See what’s coming'}</span>
        <span className="card-arrow"><ArrowUpRight size={17} /></span>
      </div>
    </Link>
  );
}

function WorkflowVisual() {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [viewMode, setViewMode] = useState('fields');
  const sample = HERO_SAMPLES[sampleIdx];

  return (
    <div className="hero-visual-wrap">
      <div className="visual-glow" aria-hidden="true" />
      <div className="hero-visual" aria-label="Interactive illustration of policy extraction workflow">
        <div className="visual-toolbar">
          <div className="window-dots"><i /><i /><i /></div>
          <div className="visual-url"><LockKeyhole size={11} /> ADVANCEREX / POLICY EXTRACTOR</div>
          <div className="visual-mode-switch" role="tablist" aria-label="Output format">
            <button type="button" role="tab" aria-selected={viewMode === 'fields'} className={viewMode === 'fields' ? 'active' : ''} onClick={() => setViewMode('fields')}>Fields</button>
            <button type="button" role="tab" aria-selected={viewMode === 'json'} className={viewMode === 'json' ? 'active' : ''} onClick={() => setViewMode('json')}>JSON</button>
          </div>
        </div>
        <div className="visual-sample-tabs" role="tablist" aria-label="Sample insurance policies">
          {HERO_SAMPLES.map((item, i) => (
            <button
              type="button"
              role="tab"
              key={item.id}
              aria-selected={sampleIdx === i}
              className={`visual-sample-tab ${sampleIdx === i ? 'active' : ''}`}
              onClick={() => setSampleIdx(i)}
            >
              {item.tab}
            </button>
          ))}
        </div>
        <div className="visual-content">
          <div className="visual-title">
            <span className="visual-icon"><ScanSearch size={20} /></span>
            <div>
              <strong>Document extraction</strong>
              <span>{sample.meta}</span>
            </div>
            <span className="visual-success"><Info size={13} /> Sample preview</span>
          </div>
          <div className="visual-drop">
            <FileText size={18} />
            <span>
              <strong className="mono">{sample.file}</strong>
              <small>Illustrative sample document</small>
            </span>
            <CheckCircle2 size={16} />
          </div>
          <div className="visual-step-head">
            <span>{viewMode === 'fields' ? 'EXTRACTED FIELDS' : 'JSON PAYLOAD'}</span>
            <span>{viewMode === 'fields' ? '04 KEY FIELDS' : 'API RESPONSE'}</span>
          </div>
          <div className="visual-body-panel">
            {viewMode === 'fields' ? (
              <div className="visual-fields">
                {sample.fields.map(([k, v]) => (
                  <div className="visual-field" key={k}>
                    <small>{k}</small>
                    <strong className={k.includes('Number') || k.includes('Vehicle') ? 'mono' : ''}>{v}</strong>
                    <Check size={14} />
                  </div>
                ))}
              </div>
            ) : (
              <pre className="visual-json mono"><code>{JSON.stringify(sample.json, null, 2)}</code></pre>
            )}
          </div>
          <div className="visual-footer">
            <span><span className="live-dot" /> CSV &amp; JSON ready</span>
            <Link to="/developers">Batch &amp; REST API <ArrowRight size={13} /></Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-orb" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="hero-bolt"><Zap size={13} /></span>
            <span>POLICY EXTRACTION FOR INSURANCE TEAMS</span>
          </div>
          <h1>Turn policy documents<br />into <em>usable data.</em></h1>
          <p>Policy Extractor helps insurance teams turn policy PDFs into structured information for review, export, and integration.</p>
          <div className="hero-buttons">
            <PrimaryCTA />
            <Link className="btn btn-outline-dark" to="/products">Explore all products <ArrowRight size={17} /></Link>
          </div>
          <div className="hero-notes">
            <span><CheckCircle2 size={16} /> Built for real workflows</span>
            <span><CheckCircle2 size={16} /> Batch PDFs &amp; REST API</span>
            <span><CheckCircle2 size={16} /> 30-day workspace history</span>
          </div>
        </div>
        <WorkflowVisual />
      </div>
    </section>
  );
}

function downloadSampleCsv() {
  const header = ['Customer', 'Identifier', 'Policy Number', 'Line of Business'];
  const csv = [header, ...SPOTLIGHT_ROWS]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'advancerex-sample-policies.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function Home() {
  const PRODUCTS = useProducts();
  const extractorIsLive = PRODUCTS.find(p => p.slug === 'pdf-extractor')?.state === 'live';
  const [spotlightFormat, setSpotlightFormat] = useState('table');

  return (
    <>
      <Hero />
      <section className="signal-strip">
        <div className="container signal-inner">
          <span>FOUR PRODUCTS. ONE DIRECTION.</span>
          <div>
            <span><ScanSearch size={16} /> Document intelligence</span>
            <span><ShieldCheck size={16} /> Insurance operations</span>
            <span><Layers3 size={16} /> Grid workflows</span>
            <span><PhoneCall size={16} /> Voice automation</span>
          </div>
        </div>
      </section>

      <section className="section products-section">
        <div className="container">
          <div className="section-head-flex">
            <SectionHeading
              eyebrow="THE ADVANCEREX ECOSYSTEM"
              title={<>Focused products.<br /><span className="muted-ink">One clearer workflow.</span></>}
              copy="Explore the available products and what comes next for insurance operations."
            />
            <Link className="text-action" to="/products">All products <ArrowUpRight size={18} /></Link>
          </div>
          <div className="product-grid">{[...PRODUCTS].sort((a, b) => Number(b.state === 'live') - Number(a.state === 'live')).map(p => <ProductCard p={p} key={p.slug} />)}</div>
        </div>
      </section>

      <section className="section spotlight-section">
        <div className="container spotlight-grid">
          <div className="spotlight-copy">
            <Tag kind="bright">{extractorIsLive ? 'AVAILABLE NOW' : 'PRODUCT SPOTLIGHT'}</Tag>
            <h2>Policy documents,<br /><span className="muted-ink">without the manual entry.</span></h2>
            <p>From policy PDFs to organized fields, Advancerex Policy Extractor helps teams reduce repetitive manual work without changing how they operate.</p>
            <div className="spotlight-list">
              {[
                ['Bulk policy processing', 'Work with multiple documents in a single batch.'],
                ['Customer-friendly exports', 'Download CSV results, including selections from previous jobs.'],
                ['Developer API', 'Connect extraction directly to your internal systems.']
              ].map(([h, c]) => (
                <div key={h}>
                  <span><Check size={15} /></span>
                  <div><strong>{h}</strong><small>{c}</small></div>
                </div>
              ))}
            </div>
            <div className="supported-pills" aria-label="Supported policy types">
              {SUPPORTED_DOC_TYPES.map(type => <span key={type}>{type}</span>)}
            </div>
            <div className="cta-row">
              <Link to="/products/pdf-extractor" className="btn btn-dark">Discover Policy Extractor <ArrowRight size={17} /></Link>
              <PrimaryCTA />
            </div>
          </div>
          <div className="spotlight-art">
            <div className="spotlight-orb" aria-hidden="true" />
            <div className="result-table">
              <div className="result-table-head">
                <div>
              <span className="mini-caps">SAMPLE EXTRACTION PREVIEW</span>
                  <strong>Structured policy records</strong>
                </div>
                <div className="result-controls">
                  <div className="visual-mode-switch" role="tablist" aria-label="Spotlight preview format">
                    <button type="button" role="tab" aria-selected={spotlightFormat === 'table'} className={spotlightFormat === 'table' ? 'active' : ''} onClick={() => setSpotlightFormat('table')}>Table</button>
                    <button type="button" role="tab" aria-selected={spotlightFormat === 'json'} className={spotlightFormat === 'json' ? 'active' : ''} onClick={() => setSpotlightFormat('json')}>JSON</button>
                  </div>
                  <span className="pill-ready">Ready</span>
                </div>
              </div>
              <div className="spotlight-body-panel">
                {spotlightFormat === 'table' ? (
                  <>
                    <div className="result-columns">
                      <span>CUSTOMER</span><span>REFERENCE</span><span>POLICY</span><span>LINE</span>
                    </div>
                    {SPOTLIGHT_ROWS.map((x, i) => (
                      <div className="result-row" key={i}>
                        <span>{x[0]}</span>
                        <span className="mono">{x[1]}</span>
                        <span className="mono">{x[2]}</span>
                        <span>{x[3]}</span>
                      </div>
                    ))}
                  </>
                ) : (
                  <pre className="spotlight-json mono"><code>{JSON.stringify(SPOTLIGHT_ROWS.map(([customer, reference, policy, line]) => ({ customer, reference, policy, line })), null, 2)}</code></pre>
                )}
              </div>
              <div className="result-table-footer">
                <span><CheckCircle2 size={15} /> 3 of 3 processed</span>
                <button type="button" className="csv-download-btn" onClick={downloadSampleCsv}>
                  <Download size={14} /> Download sample CSV
                </button>
              </div>
            </div>
            <div className="art-floating"><Sparkles size={15} /> Designed for accuracy and structured review</div>
          </div>
        </div>
      </section>

      <section className="section why-section">
        <div className="container">
          <SectionHeading
            eyebrow="BUILT AROUND YOUR BUSINESS"
            title="Built for the work behind every policy."
            copy="A focused approach to the problems insurance teams encounter every day."
            center
          />
          <div className="value-grid">
            {[
              [Workflow, 'Workflow-first', 'Start with the business process, not the buzzwords.'],
              [Code2, 'Integration-minded', 'Build bridges between data, teams, and existing software.'],
              [ShieldCheck, 'Responsible by design', 'Access controls and clear data-handling policies matter.'],
              [Gauge, 'Designed to scale', 'Move from a small pilot to more demanding workloads.']
            ].map(([Icon, h, c]) => (
              <div className="value-card" key={h}>
                <span><Icon size={22} /></span>
                <h3>{h}</h3>
                <p>{c}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container steps-box">
          <div>
            <SectionHeading
              eyebrow="GET STARTED"
              title="A simpler way forward."
              copy="Explore the product, request workspace access, and connect the workflow that fits your organization."
            />
            <Link className="btn btn-dark" to="/contact">Talk to our team <ArrowRight size={17} /></Link>
          </div>
          <div className="steps-list">
            {[
              ['01', 'Explore', 'Find the Advancerex product that addresses your immediate need.'],
              ['02', 'Connect', 'Start in the web workspace or discuss your integration requirements.'],
              ['03', 'Move forward', 'Build a repeatable workflow with clear next steps.']
            ].map(([n, h, c]) => (
              <div key={n}>
                <strong>{n}</strong>
                <span><b>{h}</b><small>{c}</small></span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Callout />
    </>
  );
}

function Callout({ title = 'Make the next move a smarter one.', subtitle = 'Explore Advancerex products or tell us about the workflow you want to improve.' }) {
  return (
    <section className="cta-section">
      <div className="container">
        <div className="cta-block">
          <div className="cta-art" aria-hidden="true" />
          <span className="eyebrow">LET'S BUILD WHAT'S NEXT</span>
          <h2>{title}</h2>
          <p>{subtitle}</p>
          <div className="cta-buttons">
            <Link to="/contact" className="btn btn-white">Get in touch <ArrowUpRight size={17} /></Link>
            <Link to="/products" className="btn btn-transparent">Explore products <ArrowRight size={17} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductsPage() {
  const PRODUCTS = useProducts();
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <Breadcrumb items={[{ label: 'Products' }]} />
          <span className="eyebrow">OUR PRODUCTS</span>
          <h1>Tools for the work<br /><span>behind every policy.</span></h1>
          <p>Explore the current Advancerex offering and the insurance technology products we're developing next.</p>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <div className="product-grid">{[...PRODUCTS].sort((a, b) => Number(b.state === 'live') - Number(a.state === 'live')).map(p => <ProductCard p={p} key={p.slug} />)}</div>
          <div className="soft-note"><Info size={18} /> Coming-soon descriptions reflect planned product direction, not final availability or guaranteed functionality.</div>
        </div>
      </section>
      <Callout />
    </>
  );
}

function ProductDetailVisual({ product }) {
  if (!DEFAULT_PRODUCTS.some(p => p.slug === product.slug)) return <div className="cms-card"><Sparkles size={64} /><h2>{product.name}</h2><p>{product.short}</p></div>;
  if (product.slug === 'pdf-extractor') {
    return (
      <div className="detail-mockup">
        <div className="detail-mockup-head">
          <span className="mini-caps">BATCH EXTRACTION QUEUE</span>
          <span className="pill-ready">Active</span>
        </div>
        <div className="detail-mockup-rows">
          {[
            ['motor_policy_01.pdf', '18 fields • CSV/JSON'],
            ['health_renewal_02.pdf', '24 fields • CSV/JSON'],
            ['commercial_fire_03.pdf', '31 fields • CSV/JSON']
          ].map(([file, meta]) => (
            <div className="detail-mockup-row" key={file}>
              <FileText size={16} />
              <div><strong className="mono">{file}</strong><small>{meta}</small></div>
              <CheckCircle2 size={16} />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (product.slug === 'insurance-platform') {
    return (
      <div className="detail-mockup">
        <div className="detail-mockup-head">
          <span className="mini-caps">POLICY OPERATIONS VIEW</span>
          <span className="status status-soon"><span className="status-dot" />Preview</span>
        </div>
        <div className="detail-mockup-rows">
          {[
            ['Endorsement Review', 'Underwriting • Assigned'],
            ['Renewal Follow-up', 'Operations • Scheduled'],
            ['Document Checklist', 'Compliance • Verified']
          ].map(([task, meta]) => (
            <div className="detail-mockup-row" key={task}>
              <LayoutDashboard size={16} />
              <div><strong>{task}</strong><small>{meta}</small></div>
              <Check size={15} />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (product.slug === 'grid-provider') {
    return (
      <div className="detail-mockup">
        <div className="detail-mockup-head">
          <span className="mini-caps">RATE GRID MATRIX</span>
          <span className="status status-soon"><span className="status-dot" />Preview</span>
        </div>
        <div className="detail-grid-matrix">
          <div className="detail-matrix-head"><span>INSURER</span><span>SEGMENT</span><span>STATUS</span></div>
          {[
            ['Carrier A', 'Private Car • Zone A', 'Matched'],
            ['Carrier B', 'Two Wheeler • Metro', 'Matched'],
            ['Carrier C', 'Commercial • Tier 1', 'Rule Check']
          ].map(([insurer, seg, state]) => (
            <div className="detail-matrix-row" key={insurer}>
              <strong>{insurer}</strong><span>{seg}</span><em>{state}</em>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="detail-mockup">
      <div className="detail-mockup-head">
        <span className="mini-caps">VOICE WORKFLOW SUMMARY</span>
        <span className="status status-soon"><span className="status-dot" />Preview</span>
      </div>
      <div className="voice-wave" aria-hidden="true">
        {[35, 68, 48, 88, 62, 95, 54, 78, 42, 70, 52, 82].map((h, i) => (
          <span key={i} style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="detail-mockup-rows">
        {[
          ['Renewal reminder call', 'Outcome: Requested callback'],
          ['CRM summary generated', 'Synced to operations queue']
        ].map(([title, sub]) => (
          <div className="detail-mockup-row" key={title}>
            <PhoneCall size={15} />
            <div><strong>{title}</strong><small>{sub}</small></div>
            <Check size={15} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductDetail({ product }) {
  const PRODUCTS = useProducts();
  return (
    <>
      <div className={`product-detail-hero detail-${product.theme}`}>
        <div className="container">
          <Breadcrumb items={[{ label: 'Products', to: '/products' }, { label: product.name }]} />
          <div className="detail-hero-grid">
            <div>
              <StateLabel product={product} />
              <span className="eyebrow">{product.eyebrow}</span>
              <h1>{product.name}</h1>
              <p>{product.desc}</p>
              <div className="hero-buttons">
                {product.state === 'live' ? (
                  <>
                    {product.url ? (
                      <a className="btn btn-primary" href={product.url} target="_blank" rel="noopener noreferrer">
                        Launch {product.name} <ArrowUpRight size={17} />
                      </a>
                    ) : product.slug === 'pdf-extractor' ? (
                      <PrimaryCTA />
                    ) : (
                      <Link className="btn btn-primary" to="/contact">Request access <ArrowRight size={17} /></Link>
                    )}
                    {product.slug === 'pdf-extractor' && (
                      <Link className="btn btn-outline-dark" to="/developers">Explore API <ArrowUpRight size={17} /></Link>
                    )}
                  </>
                ) : (
                  <Link className="btn btn-primary" to={`/contact?interest=${encodeURIComponent(product.name)}`}>
                    Register interest <ArrowRight size={17} />
                  </Link>
                )}
              </div>
            </div>
            <div className="detail-art">
              <ProductDetailVisual product={product} />
              <span className="detail-floating-note">{product.state === 'live' ? 'Available for workspace use' : 'Product in development'}</span>
            </div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="WHAT IT'S ABOUT"
            title={product.state === 'live' ? 'Built for practical business workflows.' : 'An idea built around real operational needs.'}
            copy={product.state === 'live' ? `Explore ${product.name} and its key capabilities.` : 'The capabilities below describe the current planned direction for this offering.'}
          />
          <div className="feature-chips">{product.highlights.map(x => <span key={x}><CheckCircle2 size={17} />{x}</span>)}</div>
          <div className="benefit-grid">
            {product.benefits.map(([h, c], i) => (
              <div className="benefit-card" key={h}>
                <span className="number-light">0{i + 1}</span>
                <h3>{h}</h3>
                <p>{c}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {product.workflow && (
        <section className="section product-how">
          <div className="container">
            <SectionHeading
              eyebrow="HOW POLICY EXTRACTOR WORKS"
              title="Three steps. Less manual effort."
              copy="Use the dashboard for CSV exports, or integrate the API for JSON results."
            />
            <div className="three-step-grid">
              {product.workflow.map(([h, c], i) => (
                <div className="step-card" key={h}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <h3>{h}</h3>
                  <p>{c}</p>
                </div>
              ))}
            </div>
            <div className="detail-actions">
              <PrimaryCTA />
              <Link className="text-action" to="/pricing">Understand billing <ArrowRight size={17} /></Link>
            </div>
          </div>
        </section>
      )}

      {product.state === 'soon' && (
        <section className="section soon-panel-section">
          <div className="container">
            <div className="soon-panel">
              <div>
                <Tag>IN DEVELOPMENT</Tag>
                <h2>Want to hear when {product.name} takes shape?</h2>
                <p>Share your interests and requirements. We'll use them to guide the conversation as this offering develops.</p>
              </div>
              <Link className="btn btn-dark" to={`/contact?interest=${encodeURIComponent(product.name)}`}>
                Get in touch <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="section related-section">
        <div className="container">
          <SectionHeading eyebrow="EXPLORE MORE" title="More from Advancerex." />
          <div className="related-grid">{PRODUCTS.filter(p => p.slug !== product.slug).slice(0, 3).map(p => <ProductCard p={p} key={p.slug} compact />)}</div>
        </div>
      </section>
      <Callout title="Find the right next step." subtitle="See the full Advancerex product direction or talk to us about your requirements." />
    </>
  );
}

function About() {
  const PRODUCTS = useProducts();
  const liveCount = PRODUCTS.filter(p => p.state === 'live').length;
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <Breadcrumb items={[{ label: 'About' }]} />
          <span className="eyebrow">ABOUT ADVANCEREX</span>
          <h1>Software built for<br /><span>insurance teams.</span></h1>
          <p>Advancerex brings focused technology ideas together around a shared goal: making complex insurance workflows easier to operate.</p>
        </div>
      </div>
      <section className="section">
        <div className="container editorial-grid">
          <div>
            <SectionHeading eyebrow="OUR APPROACH" title="Solve for the workflow. Build for the future." />
            <p className="editorial-lead">Insurance organizations manage a complex mix of documents, policy details, distribution information, customer conversations, and interconnected systems.</p>
            <p className="editorial-muted">Our product direction starts with those operational challenges. Policy Extractor focuses on turning policy documents into usable data, with our other products covering adjacent insurance, distribution and customer engagement workflows.</p>
            <Link className="btn btn-dark" to="/products">Meet the product lineup <ArrowRight size={17} /></Link>
          </div>
          <div className="editorial-card">
            <span className="eyebrow">THE ADVANCEREX DIRECTION</span>
            <div><span className="editorial-number">{String(PRODUCTS.length).padStart(2,'0')}</span><span>Products in the ecosystem</span></div>
            <div><span className="editorial-number">{String(liveCount).padStart(2, '0')}</span><span>Currently available</span></div>
            <div><span className="editorial-number">01</span><span>Shared goal: simplify operations</span></div>
          </div>
        </div>
      </section>
      <section className="section values-section">
        <div className="container">
          <SectionHeading eyebrow="WHAT GUIDES US" title="Clarity. Responsibility. Progress." />
          <div className="value-grid">
            {[
              [ScanSearch, 'Practical value', 'Work backward from measurable business friction.'],
              [Layers3, 'Connected thinking', 'Consider how each product fits alongside existing systems.'],
              [ShieldCheck, 'Trust as a requirement', 'Keep access, privacy and responsible data handling in focus.'],
              [TrendingUp, 'Built for iteration', 'Improve through real feedback and changing workflows.']
            ].map(([I, h, c]) => (
              <div className="value-card" key={h}>
                <span><I size={22} /></span>
                <h3>{h}</h3>
                <p>{c}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Callout />
    </>
  );
}

function Pricing() {
  const [monthlyDocs, setMonthlyDocs] = useState(1500);
  const hoursSaved = Math.round((monthlyDocs * 4) / 60);
  const recommendedPlan = monthlyDocs <= 1000 ? 'Web Workspace' : monthlyDocs <= 5000 ? 'Workspace + API' : 'High-Volume API';

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <Breadcrumb items={[{ label: 'Pricing' }]} />
          <span className="eyebrow">PRICING &amp; ACCESS</span>
          <h1>Usage-based pricing.<br /><span>Room to scale.</span></h1>
          <p>Policy Extractor uses prepaid usage credits. Check each product page for its current availability.</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="pricing-layout">
            <div className="pricing-card">
              <Tag kind="bright">POLICY EXTRACTOR</Tag>
              <h2>Prepaid, per-document usage</h2>
              <p>Purchase workspace credits and use them for successful policy extractions. Your organization’s configured rate is visible in the customer dashboard.</p>
              <div className="pricing-points">
                <span><CheckCircle2 size={18} /> A wallet with available credit balance</span>
                <span><CheckCircle2 size={18} /> Customer-specific extraction rates</span>
                <span><CheckCircle2 size={18} /> Dashboard and developer API options</span>
                <span><CheckCircle2 size={18} /> Credit checks before submitting a batch</span>
              </div>
              <PrimaryCTA />
              <small>Pricing, tax treatment, and availability are subject to your account's configured terms.</small>
            </div>
            <div className="pricing-aside">
              <span className="eyebrow">WORKFLOW ESTIMATOR</span>
              <h3>Estimate your monthly scale</h3>
              <p>Adjust your expected monthly document volume to see the recommended integration path.</p>
              <div className="estimator-box">
                <div className="estimator-head">
                  <span>Monthly policy PDFs</span>
                  <strong className="mono">{monthlyDocs.toLocaleString()} docs</strong>
                </div>
                <input
                  type="range"
                  min={200}
                  max={20000}
                  step={100}
                  value={monthlyDocs}
                  aria-label="Estimated monthly policy PDFs"
                  onChange={e => setMonthlyDocs(Number(e.target.value))}
                />
                <div className="estimator-metrics">
                  <div>
                    <small>Suggested setup</small>
                    <strong>{recommendedPlan}</strong>
                  </div>
                  <div>
                    <small>Est. manual time saved</small>
                    <strong>~{hoursSaved.toLocaleString()} hrs / mo</strong>
                  </div>
                </div>
                <small className="estimator-disclaimer">Illustrative estimate based on 4 minutes of manual handling per document. Actual time savings vary by workflow.</small>
              </div>
              <hr />
              <h3>Need a custom commercial discussion?</h3>
              <p>For higher-volume PDF extraction or custom integration requirements, contact our team to discuss your operating model.</p>
              <Link className="text-action" to={`/contact?interest=${encodeURIComponent('Enterprise Pricing')}`}>
                Discuss your requirements <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section values-section">
        <div className="container">
          <SectionHeading eyebrow="CHOOSE YOUR WORKFLOW" title="Two ways to run Policy Extractor." />
          <div className="compare-grid">
            <div className="compare-card">
              <span className="eyebrow">OPERATIONS TEAMS</span>
              <h3>Customer Web Workspace</h3>
              <p>Ideal for operations staff uploading individual or batch PDFs and reviewing outputs before export.</p>
              <ul>
                <li><Check size={16} /> Drag-and-drop batch uploads</li>
                <li><Check size={16} /> 30-day searchable job history</li>
                <li><Check size={16} /> Download CSV exports anytime</li>
              </ul>
            </div>
            <div className="compare-card">
              <span className="eyebrow">ENGINEERING TEAMS</span>
              <h3>Developer REST API</h3>
              <p>Built for automated backend pipelines that need structured policy JSON directly inside internal tools.</p>
              <ul>
                <li><Check size={16} /> Authenticated server-to-server keys</li>
                <li><Check size={16} /> Idempotent job submission &amp; polling</li>
                <li><Check size={16} /> Pre-flight wallet quote checks</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="COMMON QUESTIONS" title="A few things worth knowing." />
          <FAQList items={FAQS.slice(2, 7)} />
        </div>
      </section>
      <Callout />
    </>
  );
}

function Developers() {
  const apiBase = API_URL || 'https://YOUR-API-DOMAIN';
  const snippets = {
    curl: {
      label: 'cURL',
      title: 'POST /api/jobs',
      code: `curl -X POST ${apiBase}/api/jobs \\\n  -H "Authorization: Bearer YOUR_ADVANCEREX_API_KEY" \\\n  -H "Idempotency-Key: unique-batch-id" \\\n  -F "files=@policy.pdf"`
    },
    node: {
      label: 'Node.js',
      title: 'POST /api/jobs',
      code: `const form = new FormData();\nform.append('files', fs.createReadStream('policy.pdf'));\n\nconst res = await fetch('${apiBase}/api/jobs', {\n  method: 'POST',\n  headers: {\n    Authorization: 'Bearer YOUR_ADVANCEREX_API_KEY',\n    'Idempotency-Key': 'unique-batch-id'\n  },\n  body: form\n});\nconst job = await res.json();`
    },
    python: {
      label: 'Python',
      title: 'POST /api/jobs',
      code: `import requests\n\nres = requests.post(\n    "${apiBase}/api/jobs",\n    headers={\n        "Authorization": "Bearer YOUR_ADVANCEREX_API_KEY",\n        "Idempotency-Key": "unique-batch-id",\n    },\n    files={"files": open("policy.pdf", "rb")},\n)\nprint(res.json())`
    },
    response: {
      label: 'Response JSON',
      title: 'GET /api/jobs/:jobId/results',
      code: `{\n  "jobId": "job_94f1c2e8",\n  "status": "completed",\n  "documents": [\n    {\n      "filename": "policy.pdf",\n      "policyNumber": "POL-2026-001245",\n      "customerName": "Aarav Mehta",\n      "vehicleNumber": "TS09AB1234"\n    }\n  ]\n}`
    }
  };
  const [lang, setLang] = useState('curl');
  const [copied, setCopied] = useState(false);
  const current = snippets[lang];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <Breadcrumb items={[{ label: 'Developers' }]} />
          <span className="eyebrow">FOR DEVELOPERS</span>
          <h1>Your systems.<br /><span>Connected to policy data.</span></h1>
          <p>Integrate Policy Extractor with internal software using the existing customer-authenticated backend API.</p>
        </div>
      </div>
      <section className="section">
        <div className="container developers-grid">
          <div>
            <SectionHeading
              eyebrow="INTEGRATION WORKFLOW"
              title="An API designed for real work."
              copy="Submit documents through your server and retrieve results when processing completes."
            />
            <div className="integration-points">
              {[
                [LockKeyhole, 'Authenticated access', 'Generate an approved API key from your company workspace.'],
                [FileText, 'Document submission', 'Upload policy PDFs using multipart/form-data.'],
                [Clock, 'Asynchronous jobs', 'Poll for job status or integrate completion workflows.'],
                [FileJson, 'Structured results', 'Receive clean JSON results ready for downstream storage.']
              ].map(([I, h, c]) => (
                <div key={h}>
                  <span><I size={21} /></span>
                  <div><strong>{h}</strong><p>{c}</p></div>
                </div>
              ))}
            </div>
            <PrimaryCTA />
          </div>
          <div className="developer-code">
            <div className="code-header">
              <span><span className="window-light-dot" /> <code className="mono">{current.title}</code></span>
              <button type="button" onClick={copy} aria-label="Copy API example">
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="code-tabs" role="tablist" aria-label="Code snippet examples">
              {Object.entries(snippets).map(([key, item]) => (
                <button
                  type="button"
                  role="tab"
                  key={key}
                  aria-selected={lang === key}
                  className={lang === key ? 'active' : ''}
                  onClick={() => { setLang(key); setCopied(false); }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <pre className="mono"><code>{current.code}</code></pre>
            <footer>This example is for server-side integrations only. Keep API keys private on your backend.</footer>
          </div>
        </div>
      </section>
      <section className="section developer-endpoints">
        <div className="container">
          <SectionHeading
            eyebrow="API REFERENCE OVERVIEW"
            title="Useful endpoints at a glance."
            copy="These routes reflect the current Policy Extractor integration surface. Full operational documentation belongs in the customer developer workspace."
          />
          <div className="endpoint-list">
            {[
              ['POST', '/api/jobs', 'Submit policy PDFs for extraction'],
              ['GET', '/api/jobs/:jobId', 'Check current progress and processing status'],
              ['GET', '/api/jobs/:jobId/results', 'Retrieve completed structured results'],
              ['GET', '/api/wallet', 'Check the customer’s current wallet'],
              ['GET', '/api/wallet/quote?count=10', 'Calculate how many PDFs the wallet can cover']
            ].map(([method, route, desc]) => (
              <div key={route}>
                <span className={`http-method ${method === 'POST' ? 'method-post' : ''}`}>{method}</span>
                <code className="mono">{route}</code>
                <small>{desc}</small>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Callout title="Ready to connect your workflow?" subtitle="Get in touch for API access and integration guidance." />
    </>
  );
}

function Security() {
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <Breadcrumb items={[{ label: 'Security & data' }]} />
          <span className="eyebrow">SECURITY &amp; DATA HANDLING</span>
          <h1>Good technology starts<br /><span>with responsible design.</span></h1>
          <p>Security and clear data-handling rules are key requirements for insurance document workflows.</p>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="OUR DESIGN PRIORITIES"
            title="Built with essential controls in mind."
            copy="The policies below describe the current product direction; verify your exact service agreement before uploading sensitive documents."
          />
          <div className="value-grid">
            {[
              [Fingerprint, 'Access control', 'Authenticated company workspaces and permission-aware API access.'],
              [LockKeyhole, 'Protect credentials', 'Keep integration keys on trusted servers, away from public browser code.'],
              [FileCheck2, 'Document handling', 'Original uploaded PDFs are processed temporarily under the active processing policy.'],
              [Database, 'Understand retention', 'Customer and internal retention periods are not necessarily the same.']
            ].map(([I, h, c]) => (
              <div className="value-card" key={h}>
                <span><I size={22} /></span>
                <h3>{h}</h3>
                <p>{c}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container retention-card">
          <div>
            <span className="eyebrow">DATA RETENTION</span>
            <h2>What the 30-day window means.</h2>
            <p>Policy Extractor’s customer-facing result availability is configured for a 30-day window. Under the current product configuration, extracted records may remain stored for Admin/internal purposes beyond the customer access window.</p>
            <p>Uploaded source PDFs are processed using temporary storage, with cleanup after processing and a limited retry window. Retained information, access permissions and deletion rights must be documented in the applicable privacy notice and customer agreement.</p>
            <Link className="text-action" to="/privacy">Read the privacy notice <ArrowRight size={17} /></Link>
          </div>
          <div className="retention-graphic">
            <ShieldCheck size={48} />
            <strong>30 days</strong>
            <span>customer-facing access window</span>
            <small>Not a promise of permanent database deletion</small>
          </div>
        </div>
      </section>
      <Callout title="Have a security question?" subtitle="Tell us about your data-handling or integration requirements." />
    </>
  );
}

function FAQList({ items = FAQS }) {
  const [opened, setOpened] = useState(0);
  return (
    <div className="faq-list">
      {items.map(([q, a], i) => (
        <div className={`faq-item ${opened === i ? 'faq-item-open' : ''}`} key={q}>
          <button type="button" onClick={() => setOpened(v => (v === i ? -1 : i))} aria-expanded={opened === i}>
            <span>{q}</span>
            {opened === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
          <div className="faq-answer-wrap">
            <div className="faq-answer">{a}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function FAQ() {
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <Breadcrumb items={[{ label: 'FAQ' }]} />
          <span className="eyebrow">FREQUENTLY ASKED QUESTIONS</span>
          <h1>Answers that help<br /><span>you move forward.</span></h1>
          <p>Common questions about the Advancerex product ecosystem and Policy Extractor.</p>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <div className="faq-layout">
            <div>
              <h2>What would you like to know?</h2>
              <p>Browse the questions or contact the team if your requirements are specific.</p>
              <Link className="text-action" to="/contact">Ask a question <ArrowRight size={16} /></Link>
            </div>
            <FAQList />
          </div>
        </div>
      </section>
      <Callout />
    </>
  );
}

function Contact() {
  const products = useProducts();
  const params = new URLSearchParams(window.location.search);
  const rawInterest = params.get('interest') || '';
  const mappedInterest = rawInterest === 'Policy Extractor Access' ? 'Policy Extractor' : rawInterest;
  const [form, setForm] = useState({ name: '', email: '', company: '', interest: mappedInterest || 'Policy Extractor', message: '' });
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (mappedInterest) setForm(v => ({ ...v, interest: mappedInterest }));
  }, [mappedInterest]);

  function update(k, v) { setForm(o => ({ ...o, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    const honeypot = String(new FormData(e.currentTarget).get('website') || '');
    if (form.name.trim().length < 2) {
      setStatus('error');
      setMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (form.message.trim().length < 10) {
      setStatus('error');
      setMsg('Please provide at least 10 characters describing your workflow or question.');
      return;
    }
    setStatus('loading');
    setMsg('');
    try {
      const response = await fetch(FORM_ENDPOINT || siteEndpoint('/api/contact'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ ...form, website: honeypot })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Could not send your enquiry. Please try again.');
      setStatus('success');
      setMsg('Your enquiry has been sent successfully. We will be in touch.');
      setForm(o => ({ ...o, name: '', email: '', company: '', message: '' }));
    } catch (error) {
      setStatus('error');
      setMsg(error.message || 'Could not send the request. Please try again.');
    }
  }

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <Breadcrumb items={[{ label: 'Contact' }]} />
          <span className="eyebrow">GET IN TOUCH</span>
          <h1>Let's discuss<br /><span>your workflow.</span></h1>
          <p>Whether you need PDF extraction today or want to discuss an upcoming product, we'd like to understand your requirements.</p>
        </div>
      </div>
      <section className="section">
        <div className="container contact-grid">
          <div className="contact-intro">
            <Tag kind="bright">LET'S CONNECT</Tag>
            <h2>Speak with our team.</h2>
            <p>Share your use case and the product you're interested in. Send us an enquiry about your workflow, integrations, or product access. Our team can respond to the address you provide.</p>
            <div className="contact-bullets">
              <span><Mail size={19} /> Product and access inquiries</span>
              <span><Code2 size={19} /> Developer API discussions</span>
              <span><Users size={19} /> Enterprise and partnership requests</span>
            </div>
            <div className="contact-methods" aria-label="Business contact options">
              <div className="contact-method">
                <span className="contact-method-icon"><Mail size={19} /></span>
                <div>
                  <span className="contact-method-label">Email</span>
                  <a data-contact-email href={CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}` : '#contact-form'}>
                    {CONTACT_EMAIL || 'Use enquiry form'}
                  </a>
                </div>
              </div>
              <div className="contact-method">
                <span className="contact-method-icon"><PhoneCall size={19} /></span>
                <div>
                  <span className="contact-method-label">Phone</span>
                  <a data-contact-phone href={CONTACT_PHONE ? `tel:${CONTACT_PHONE.replace(/[^+\d]/g, '')}` : '#contact-form'}>
                    {CONTACT_PHONE || 'Request a callback'}
                  </a>
                </div>
              </div>
              <div className="contact-method">
                <span className="contact-method-icon"><MessageCircle size={19} /></span>
                <div>
                  <span className="contact-method-label">WhatsApp</span>
                  <a
                    data-contact-whatsapp
                    href={WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello Advancerex, I would like to discuss your products.')}` : '#contact-form'}
                    target={WHATSAPP_NUMBER ? '_blank' : undefined}
                    rel={WHATSAPP_NUMBER ? 'noopener noreferrer' : undefined}
                  >
                    {WHATSAPP_NUMBER ? 'Chat on WhatsApp' : 'Request WhatsApp contact'}
                  </a>
                </div>
              </div>

               <div className="contact-method">
                <span className="contact-method-icon"><MapPinIcon size={19} /></span>
                <div>
                  <span className="contact-method-label">Address</span>
                  <a >
                    {'TIME SQUARE BUILDING, UNIT 2 4TH FLOOR A WING, ANDHERI KURLA ROAD, MAROL BAZAR, MUMBAI, Maharashtra, India, 400059'}
                  </a>
                </div>
              </div>
              
            </div>
          </div>
          <form id="contact-form" className="contact-form" data-contact-form="true" onSubmit={submit}>
            <div className="form-intro">
              <span className="eyebrow">BUSINESS ENQUIRY</span>
              <h2>Send a message</h2>
              <p>Tell us a little about what you need. We’ll direct your enquiry to the appropriate team.</p>
            </div>
            <label className="honeypot-field" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" name="website" /></label>
            <div className="form-row">
              <label>Full name *<input required minLength={2} maxLength={100} placeholder="Your name" name="name" value={form.name} onChange={e => update('name', e.target.value)} /></label>
              <label>Work email *<input required type="email" maxLength={180} placeholder="name@company.com" name="email" value={form.email} onChange={e => update('email', e.target.value)} /></label>
            </div>
            <label>Company / organization<input maxLength={120} placeholder="Company name" name="company" value={form.company} onChange={e => update('company', e.target.value)} /></label>
            <label>
              Product of interest
              <select name="interest" value={form.interest} onChange={e => update('interest', e.target.value)}>
                {products.map(p => <option key={p.slug}>{p.name}</option>)}
                <option>Enterprise Pricing</option>
                <option>Partnership / Other</option>
              </select>
            </label>
            <label>
              <span className="field-label-row">
                <span>How can we help? *</span>
                <small>{form.message.trim().length < 10 ? `${Math.max(0, 10 - form.message.trim().length)} more chars min` : `${form.message.length}/2000`}</small>
              </span>
              <textarea required minLength={10} rows={5} maxLength={2000} placeholder="Briefly tell us about your workflow or requirements..." name="message" value={form.message} onChange={e => update('message', e.target.value)} />
            </label>
            <div className="contact-form-footer">
              <button className="btn btn-primary" disabled={status === 'loading'} type="submit">
                {status === 'loading' ? 'Sending...' : 'Send enquiry'} <Send size={16} />
              </button>
              <small>By contacting us, you acknowledge our <Link to="/privacy">privacy notice</Link>.</small>
            </div>
            {msg && <div className={`form-feedback ${status === 'error' ? 'form-error' : 'form-good'}`} role="status">{msg}</div>}
          </form>
        </div>
      </section>
    </>
  );
}

function Legal({ type }) {
  const privacy = type === 'privacy';
  const title = privacy ? 'Privacy Notice' : 'Terms of Use';
  return (
    <>
      <div className="page-hero legal-hero">
        <div className="container">
          <Breadcrumb items={[{ label: title }]} />
          <span className="eyebrow">LEGAL INFORMATION</span>
          <h1>{title}</h1>
          <p>Information for visitors to the Advancerex website and prospective product customers.</p>
        </div>
      </div>
      <section className="section">
        <div className="container legal-layout">
          <aside>
            <strong>{title}</strong>
            <span>Draft for business review</span>
            <Link to="/contact">Questions? Contact us <ArrowRight size={13} /></Link>
          </aside>
          <article className="legal-content">
            <p className="legal-note"><Info size={18} /> This is a website-ready starting draft, not legal advice. The business owner should have counsel review and publish final entity details, jurisdiction, deletion rights, and service terms before launch.</p>
            {privacy ? (
              <>
                <h2>1. Scope</h2><p>This notice explains how the Advancerex marketing website and associated inquiry flows may handle information. Product services may have additional contractual privacy terms.</p>
                <h2>2. Information provided by you</h2><p>When you contact us, you may provide your name, email address, company name, selected product, and message. When configured, the enquiry is sent through a managed Node.js email API to the business inbox. A configured email provider is required to send the enquiry.</p>
                <h2>3. How information is used</h2><p>Inquiry information is used to respond to requests, provide product information and discuss services or integrations. The marketing site does not subscribe visitors to mailing lists automatically.</p>
                <h2>4. Product document information</h2><p>Policy Extractor processes insurance documents submitted through its separate authenticated service. Source PDFs are intended for temporary processing. Customer-facing extracted results are available for a configured period, currently 30 days, but internal extraction records may be retained longer. Customer-facing expiry does not mean automatic permanent deletion of underlying database records.</p>
                <h2>5. Third parties</h2><p>Depending on configuration, services may include an external form provider, hosting provider, extraction AI provider, payment processor, and operational email provider. Their privacy practices and commercial terms may also apply.</p>
                <h2>6. Security and user choices</h2><p>We aim to apply appropriate technical and operational controls. To ask about your personal information or a particular retention request, use the contact page. Specific rights depend on applicable law and the final customer agreement.</p>
                <h2>7. Changes</h2><p>This notice may be updated as the website, products and applicable practices evolve. A final effective date and company legal identity should be included before public launch.</p>
              </>
            ) : (
              <>
                <h2>1. Website purpose</h2><p>This website provides general information about Advancerex products. Product availability is updated on the website; descriptions are indicative and not commitments to deliver features by a specified date.</p>
                <h2>2. Product access</h2><p>Policy Extractor is accessed through a separate service and may require registration, authorization, prepaid credits and compliance with its own service agreement. Access to the website does not itself grant access to the product.</p>
                <h2>3. Information accuracy</h2><p>Website content is provided for general information and may change without notice. Public pricing, capabilities, availability and integration scope should be confirmed through the applicable customer agreement.</p>
                <h2>4. Intellectual property</h2><p>Advancerex names, designs and site materials belong to their respective rights holders and may not be reused without permission.</p>
                <h2>5. Acceptable use</h2><p>Visitors must not attempt unauthorized access, interference, automated abuse or misuse of the website or linked systems.</p>
                <h2>6. Third-party services</h2><p>External systems, including any extraction workspace, form delivery provider or payment processor, may have separate terms. Advancerex is not responsible for unrelated third-party websites linked from this site.</p>
                <h2>7. Legal details</h2><p>Before public launch, add the verified contracting entity, governing law, dispute resolution mechanism, service-specific disclaimers and a final effective date after legal review.</p>
              </>
            )}
          </article>
        </div>
      </section>
    </>
  );
}

function NotFound() {
  return (
    <section className="not-found">
      <div className="container">
        <span className="eyebrow">404 — PAGE NOT FOUND</span>
        <h1>Looks like this path took a wrong turn.</h1>
        <p>The page you requested doesn't exist. Find your way back to the Advancerex ecosystem.</p>
        <Link to="/" className="btn btn-primary"><ArrowLeft size={17} /> Back to home</Link>
      </div>
    </section>
  );
}

function AdminPage() {
  const catalog = useProducts();
  const [theme, toggleTheme] = useTheme();
  const [token, setToken] = useState(() => sessionStorage.getItem('advancerex_admin_session') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [items, setItems] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState('');
  const [adding, setAdding] = useState(false);

  async function api(route, method = 'GET', body = null, auth = token) {
    const r = await fetch(siteEndpoint(route), {
      method,
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: `Bearer ${auth}` } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (import.meta.env.DEV && r.status >= 500 && !data.message) {
        throw new Error('The local API is not running. Stop this process, complete .env, then run npm run dev to start both the website and API.');
      }
      throw new Error(r.status === 404
        ? 'Admin API not found. Confirm your Render Node Web Service is serving Advancerex V4.1 at /api/version.'
        : (data.message || `Request failed (${r.status})`));
    }
    return data;
  }

  async function load(auth = token) {
    try {
      const d = await api('/api/admin/products', 'GET', null, auth);
      setItems((d.products || []).map(p => ({...DEFAULT_PRODUCTS.find(x => x.slug === p.slug), ...p})));
      setError('');
    } catch (e) {
      setError(e.message);
      if (/session|invalid|expired|401/i.test(e.message)) {
        sessionStorage.removeItem('advancerex_admin_session');
        setToken('');
      }
    }
  }

  useEffect(() => { if (token) load(token); }, [token]);

  async function login(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const d = await api('/api/admin/login', 'POST', { email, password }, '');
      sessionStorage.setItem('advancerex_admin_session', d.token);
      setToken(d.token);
      setPassword('');
      setNotice('Signed in to Product Manager.');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function modify(item, key, value) {
    setItems(a => a.map(p => (p === item ? { ...p, [key]: value } : p)));
  }

  async function save(p) {
    setSaving(p.slug || '__new__');
    setError('');
    setNotice('');
    try {
      await api(p.isNew ? '/api/admin/products' : `/api/admin/products/${p.slug}`, p.isNew ? 'POST' : 'PATCH', {slug:p.slug, state:p.state, url:p.url, name:p.name, eyebrow:p.eyebrow, short:p.short, desc:p.desc, highlights:(p.highlights || []).filter(x => x.trim()), theme:p.theme || 'blue'});
      setAdding(false);
      window.dispatchEvent(new Event('products-updated'));
      setNotice(`${catalog.find(x => x.slug === p.slug)?.name || p.slug} updated successfully. Public pages refresh automatically.`);
      setItems(a => a.map(x => x === p ? {...p, isNew:false, updatedAt:new Date().toISOString()} : x));
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving('');
    }
  }

  const names = {
    'pdf-extractor': 'Policy Extractor',
    'insurance-platform': 'Insurance Platform',
    'grid-provider': 'Grid Provider',
    'calling-agent': 'Calling Agent'
  };

  return (
    <div className="cms-shell">
      <header className="cms-header">
        <div className="container cms-top">
          <Brand />
          <div className="cms-nav">
            <ThemeToggleButton theme={theme} onToggle={toggleTheme} />
            <Link to="/" className="btn btn-outline-dark">View Website <ArrowUpRight size={16} /></Link>
            {token && (
              <button
                type="button"
                className="btn btn-dark"
                onClick={() => { sessionStorage.removeItem('advancerex_admin_session'); setToken(''); setItems([]); setAdding(false); setNotice(''); }}
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="container cms-main">
        <div className="cms-title">
          <span className="eyebrow">ADVANCEREX / ADMIN <span className="cms-version">V4.1</span></span>
          <h1>Product Manager</h1>
          <p>Add products, edit their details, and publish live URLs without redeploying the website.</p>
        </div>
        {error && <div className="cms-error" role="alert">{error}</div>}
        {notice && <div className="cms-success" role="status">{notice}</div>}
        {!token ? (
          <form className="cms-login" onSubmit={login}>
            <h2>Administrator sign in</h2>
            <p>Use the admin credentials configured on your Render service.</p>
            <label>Email address<input autoComplete="username" type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
            <label>Password<input autoComplete="current-password" type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
          </form>
        ) : (
          <>
            <div className="cms-help">
              <ShieldCheck size={20} />
              <span>To set a product <strong>Live</strong>, add its full HTTPS URL first. Save each product separately. Updates are stored in MongoDB Atlas.</span>
            </div>
            <button className="btn btn-primary" disabled={adding || !!saving} onClick={() => {setAdding(true); setItems(a => [{slug:'', name:'', eyebrow:'', short:'', desc:'', state:'soon', url:'', highlights:[], theme:'blue', isNew:true}, ...a]);}}>Add product</button>
            <div className="cms-grid">
              {items.map(p => (
                <section className="cms-card" key={p.isNew ? 'new-product' : p.slug}>
                  <div className="cms-card-top">
                    <div>
                      <small>PRODUCT</small>
                      <h2>{p.name || names[p.slug] || 'New product'}</h2>
                    </div>
                    <span className={`status status-${p.state}`}><span className="status-dot" />{p.state === 'live' ? 'Live' : 'Coming soon'}</span>
                  </div>
                  <fieldset disabled={!!saving} className="cms-fields">
                  {p.isNew && <label>Page slug<input placeholder="my-new-product" maxLength={80} value={p.slug} onChange={e => modify(p, 'slug', e.target.value)} /><small>Permanent address: /products/{p.slug || 'my-new-product'}</small></label>}
                  {['name','eyebrow','short','desc'].map(key => <label key={key}>{({name:'Product name',eyebrow:'Category',short:'Card summary',desc:'Full description'})[key]}<textarea rows={key==='desc'?4:2} maxLength={({name:100,eyebrow:100,short:300,desc:3000})[key]} value={p[key] || ''} onChange={e => modify(p,key,e.target.value)} /></label>)}
                  <label>Highlights (one per line)<textarea rows={4} value={(p.highlights || []).join('\n')} onChange={e => modify(p,'highlights',e.target.value.split('\n'))} /></label>
                  <label>Color<select value={p.theme || 'blue'} onChange={e => modify(p,'theme',e.target.value)}>{['blue','indigo','violet','cyan'].map(c => <option key={c}>{c}</option>)}</select></label>
                  <label>
                    Product status
                    <select value={p.state} onChange={e => modify(p, 'state', e.target.value)}>
                      <option value="soon">Coming soon</option>
                      <option value="live">Live</option>
                    </select>
                  </label>
                  <label>
                    Live product URL
                    <input type="url" placeholder="https://app.example.com" value={p.url || ''} onChange={e => modify(p, 'url', e.target.value)} />
                  </label>
                  </fieldset>
                  <div className="cms-card-footer">
                    {p.isNew && <button type="button" className="btn btn-outline-dark" disabled={!!saving} onClick={() => {setItems(a => a.filter(x => !x.isNew));setAdding(false);}}>Cancel</button>}
                    <span>{p.updatedAt ? `Updated ${new Date(p.updatedAt).toLocaleDateString()}` : 'Using initial configuration'}</span>
                    <button type="button" className="btn btn-primary" disabled={!!saving} onClick={() => save(p)}>
                      {saving === p.slug ? 'Saving...' : 'Save changes'} <Check size={16} />
                    </button>
                  </div>
                </section>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

const routes = {
  '/': { title: 'Insurance technology, built to move forward', desc: 'Advancerex technology products for insurance operations; check each product page for its current launch status.', component: Home },
  '/products': { title: 'Products', desc: 'Explore Advancerex insurance technology products.', component: ProductsPage },
  '/about': { title: 'About Us', desc: 'Learn about the Advancerex mission and product direction.', component: About },
  '/contact': { title: 'Contact', desc: 'Contact Advancerex about products, integrations, partnerships and access.', component: Contact },
  '/pricing': { title: 'Pricing', desc: 'Policy Extractor uses prepaid wallet credits and organization-specific usage rates.', component: Pricing },
  '/developers': { title: 'Developers', desc: 'Explore API integration workflows for Advancerex Policy Extractor.', component: Developers },
  '/security': { title: 'Security & Data', desc: 'Read about data-handling and security design priorities at Advancerex.', component: Security },
  '/faq': { title: 'Frequently Asked Questions', desc: 'Answers about Advancerex products, Policy Extractor and the roadmap.', component: FAQ },
  '/privacy': { title: 'Privacy Notice', desc: 'Read the Advancerex website privacy notice.', component: () => <Legal type="privacy" /> },
  '/terms': { title: 'Terms of Use', desc: 'Read the Advancerex website terms of use.', component: () => <Legal type="terms" /> }
};

function useRoute() {
  const [path, setPath] = useState(getPath());
  useEffect(() => {
    const update = () => setPath(getPath());
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  return path;
}

function useSEO(path, route) {
  useEffect(() => {
    document.title = `${route.title} | Advancerex`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', route.desc);
    const og = document.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute('content', document.title);
    const desc = document.querySelector('meta[property="og:description"]');
    if (desc) desc.setAttribute('content', route.desc);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = SITE_URL + path;
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = path === '/admin' ? 'noindex,nofollow' : 'index,follow';
  }, [path, route.title, route.desc]);
}

function Site() {
  const path = useRoute();
  const PRODUCTS = useProducts();
  const product = path.startsWith('/products/') ? PRODUCTS.find(p => `/products/${p.slug}` === path) : null;
  const route = product
    ? { title: product.name, desc: product.short, component: () => <ProductDetail product={product} /> }
    : path === '/admin'
      ? { title: 'Product Manager', desc: 'Advancerex administration', component: AdminPage }
      : routes[path] || { title: 'Page Not Found', desc: 'The requested page was not found.', component: NotFound };
  useSEO(path, route);
  const Component = route.component;
  return path === '/admin' ? <Component /> : (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header path={path} />
      <main id="main"><Component /></main>
      <Footer />
    </>
  );
}

export default function App() {
  return <ProductProvider><Site /></ProductProvider>;
}
