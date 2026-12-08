const state = {
  user: null,
  route: "dashboard",
  authMode: "login",
  business: {},
  products: [],
  campaigns: [],
  analytics: null,
  generated: null,
  plan: null,
  contentHistory: [],
  segments: [],
  offers: [],
  recommendations: [],
  segmentsDemo: false,
  offersDemo: false,
  recommendationsDemo: false,
  segmentSearch: "",
  campaignSearch: "",
  demo: false
};

const icons = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9z"/>',
  chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  tag: '<path d="M20.6 13.4 11 3.8A2 2 0 0 0 9.6 3H4a1 1 0 0 0-1 1v5.6a2 2 0 0 0 .6 1.4l9.6 9.6a2 2 0 0 0 2.8 0l4.6-4.4a2 2 0 0 0 0-2.8Z"/><circle cx="7.5" cy="7.5" r="1"/>',
  megaphone: '<path d="m3 11 18-5v12L3 13v-2Z"/><path d="M11.6 15.6a3 3 0 0 1-5.7 1.5L5 14"/><path d="M21 12h1"/>',
  shop: '<path d="M3 9h18l-1.5 11h-15z"/><path d="M5 9 7 3h10l2 6"/><path d="M9 20v-6h6v6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.4.8l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.4-.8l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-1.7l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.4-.8l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.4.8l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 1.6Z"/>',
  arrow: '<path d="M7 17 17 7M7 7h10v10"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>'
};

const navigation = [
  { label: "Overview", route: "dashboard", icon: "home", section: "WORKSPACE" },
  { label: "AI content studio", route: "content", icon: "spark" },
  { label: "Campaign planner", route: "campaigns", icon: "megaphone" },
  { label: "Audience insights", route: "segments", icon: "users" },
  { label: "Smart offers", route: "offers", icon: "tag" },
  { label: "Marketing analytics", route: "analytics", icon: "chart", section: "GROWTH" },
  { label: "AI suggestions", route: "recommendations", icon: "spark" },
  { label: "My business", route: "business", icon: "shop", section: "YOU" },
  { label: "Settings & help", route: "settings", icon: "settings" }
];

function icon(name, cls = "") {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.spark}</svg>`;
}
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function money(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value) || 0);
}
function initials(name = "M") {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "M";
}
function toast(message, type = "success") {
  const region = document.getElementById("toast-region");
  const item = document.createElement("div");
  item.className = `toast toast-${type}`;
  item.textContent = message;
  region.append(item);
  window.setTimeout(() => item.remove(), 3400);
}
async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "Something went wrong. Please try again.");
  return payload;
}
function formValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}
function field(label, name, value = "", type = "text", placeholder = "", required = false, extra = "") {
  return `<label class="field"><span>${label}</span><input ${extra} type="${type}" name="${name}" value="${escapeHTML(value)}" placeholder="${escapeHTML(placeholder)}" ${required ? "required" : ""}></label>`;
}
function textarea(label, name, value = "", placeholder = "", rows = 4, required = false) {
  return `<label class="field"><span>${label}</span><textarea name="${name}" rows="${rows}" placeholder="${escapeHTML(placeholder)}" ${required ? "required" : ""}>${escapeHTML(value)}</textarea></label>`;
}
function selectField(label, name, values, selected = "") {
  return `<label class="field"><span>${label}</span><select name="${name}">${values.map(value =>
    `<option ${selected === value ? "selected" : ""}>${escapeHTML(value)}</option>`).join("")}</select></label>`;
}
function button(text, action, cls = "button button-primary", attrs = "") {
  return `<button type="button" class="${cls}" data-action="${action}" ${attrs}>${text}</button>`;
}
function pageTitle(eyebrow, title, description, right = "") {
  return `<div class="page-heading"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="muted">${description}</p></div>${right}</div>`;
}
function demoNote() {
  return `<div class="demo-note">${icon("spark")} AI demo mode is on · Sample responses, ready to make your own</div>`;
}

function renderLanding() {
  document.getElementById("app").innerHTML = `
    <div class="landing">
      <header class="landing-nav"><a class="brand" href="/"><span class="brand-mark">m</span><span>marketmate<span class="brand-ai">.ai</span></span></a>
        <nav><a href="#how">How it works</a><a href="#features">What you can do</a></nav>
        <div class="landing-actions"><button class="button button-quiet" data-action="show-login">Log in</button><button class="button button-primary" data-action="show-register">Get started free <span>↗</span></button></div>
      </header>
      <main>
        <section class="landing-hero">
          <div class="hero-copy"><span class="pill"><span class="live-dot"></span> Your small-business marketing sidekick</span>
            <h1>Big marketing energy.<br><span class="gradient-text">Small-business friendly.</span></h1>
            <p>Meet the easy-to-use AI sidekick that helps your business find its voice, reach the right people and turn good ideas into real growth.</p>
            <div class="hero-cta"><button class="button button-primary button-large" data-action="show-register">Make marketing easier ${icon("arrow")}</button><a class="text-link" href="#how">Take a little tour ↓</a></div>
            <div class="hero-proof"><div class="avatar-stack"><span>☕</span><span>🌿</span><span>🧵</span><span>✦</span></div><span>Made for the people behind<br><strong>the businesses we love.</strong></span></div>
          </div>
          <div class="hero-visual"><div class="orb orb-one"></div><div class="orb orb-two"></div>
            <div class="preview-card preview-main"><div class="preview-top"><span class="mini-brand">m</span><span>YOUR WEEK, AT A GLANCE</span><span class="preview-status">● looking good</span></div>
              <p class="preview-greeting">A little momentum<br>goes a long way. <span>✳</span></p>
              <div class="preview-metrics"><div><small>PEOPLE REACHED</small><strong>12.4k</strong><em>↗ 18% this week</em></div><div><small>YOUR ENGAGEMENT</small><strong>8.4%</strong><em>↗ looking lovely</em></div></div>
              <div class="preview-chart"><div class="chart-lines"><i></i><i></i><i></i></div><svg viewBox="0 0 420 90" preserveAspectRatio="none"><defs><linearGradient id="heroGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8172ee" stop-opacity=".24"/><stop offset="1" stop-color="#8172ee" stop-opacity="0"/></linearGradient></defs><path d="M0 72 C35 69 44 45 76 52 S119 67 145 43 S183 53 212 32 S255 54 282 26 S325 43 353 23 S389 31 420 9 L420 90 L0 90Z" fill="url(#heroGradient)"/><path d="M0 72 C35 69 44 45 76 52 S119 67 145 43 S183 53 212 32 S255 54 282 26 S325 43 353 23 S389 31 420 9" fill="none" stroke="#7664e8" stroke-width="3" vector-effect="non-scaling-stroke"/></svg></div>
              <div class="preview-days"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div>
              <div class="preview-tip"><span class="tip-icon">✦</span><span><b>A tiny tip, just for you</b><br>Saturday posts are finding their people. Keep that lovely momentum going.</span><span>↗</span></div>
            </div><div class="float-card float-content"><span>✦ A fresh caption, made in seconds</span><strong>“Your new favourite little ritual...”</strong><small>Instagram · Friendly tone</small></div><div class="float-card float-spark">✿ A little brand magic, right this way</div>
          </div>
        </section>
        <section class="trust-strip"><span>MADE FOR YOUR KIND OF BUSINESS</span><div>☕ Cafés & kitchens</div><div>✿ Local shops</div><div>⌂ Homegrown brands</div><div>♡ Independent makers</div></section>
        <section id="how" class="landing-section"><p class="eyebrow">MARKETING, WITHOUT THE MYSTERY</p><h2>More heart in your marketing.<br><span class="gradient-text">Less time figuring it out.</span></h2><p class="section-intro">The good ideas were already there. MarketMate helps you bring them to life—minus the agency-sized budget.</p>
          <div id="features" class="feature-grid"><article class="feature-card"><span class="feature-icon lilac">✳</span><h3>Find your words</h3><p>Lovely, on-brand social captions, product stories and hashtags—made for the people you want to reach.</p></article><article class="feature-card"><span class="feature-icon peach">↗</span><h3>Make a simple plan</h3><p>Turn a product and a goal into an approachable campaign that fits your budget, platform and week.</p></article><article class="feature-card"><span class="feature-icon mint">◌</span><h3>Know your people</h3><p>Spot the customer groups that matter and find thoughtful ways to make them feel seen.</p></article></div>
        </section>
        <section class="landing-bottom"><div><span class="eyebrow">YOUR NEXT GOOD IDEA IS CLOSER THAN YOU THINK</span><h2>Your business already<br>has the good stuff.</h2><p>Let's help more people find it.</p></div><button class="button button-light button-large" data-action="show-register">Say hello to your sidekick ${icon("arrow")}</button></section>
      </main><footer class="landing-footer"><a class="brand" href="/"><span class="brand-mark">m</span><span>marketmate<span class="brand-ai">.ai</span></span></a><span>Made with ♡ for the little businesses doing big things.</span><span>© ${new Date().getFullYear()} MarketMate AI</span></footer>
    </div>`;
}

function renderAuth() {
  const isRegister = state.authMode === "register";
  document.getElementById("app").innerHTML = `
    <main class="auth-shell"><a class="brand auth-brand" href="/"><span class="brand-mark">m</span><span>marketmate<span class="brand-ai">.ai</span></span></a>
      <section class="auth-card"><div class="auth-icon">✳</div><p class="eyebrow">${isRegister ? "A FRESH START, RIGHT THIS WAY" : "GOOD TO SEE YOU AGAIN"}</p><h1>${isRegister ? "Let's grow something lovely." : "Welcome back."}</h1><p class="muted">${isRegister ? "Your little business deserves a big sidekick." : "Your next good idea is waiting."}</p>
        <form id="auth-form" class="form-stack">${isRegister ? field("Your name", "name", "", "text", "What should we call you?", true) : ""}
          ${field("Email address", "email", "", "email", "you@yourbusiness.com", true)}
          ${field("Password", "password", "", "password", isRegister ? "At least 8 characters" : "Your password", true)}
          <button class="button button-primary button-block button-large" type="submit">${isRegister ? "Create your free account" : "Log in to MarketMate"} ${icon("arrow")}</button>
        </form><p class="auth-switch">${isRegister ? "Already have an account?" : "New around here?"} <button data-action="${isRegister ? "show-login" : "show-register"}">${isRegister ? "Log in" : "Let's get started"}</button></p>
        <button class="back-home" data-action="show-landing">← Back to the homepage</button>
      </section><div class="auth-footer">Your ideas stay yours. Your marketing gets a little easier.</div></main>`;
}

const titles = {
  dashboard: ["YOUR LITTLE CORNER OF THE INTERNET", "Looking good, {name}.", "Here's the lovely little momentum you're building."],
  content: ["A LITTLE SOMETHING TO SAY", "Words that sound like you.", "Fresh ideas for your next post, product story or promotion."],
  campaigns: ["FROM GOOD IDEA TO GOOD PLAN", "Your next campaign, sorted.", "A thoughtful plan that fits your people, your goal and your budget."],
  segments: ["GET TO KNOW YOUR PEOPLE", "The people behind the purchases.", "A few thoughtful ways to make the right people feel right at home."],
  offers: ["A LITTLE SOMETHING EXTRA", "Good offers. Good feelings.", "Thoughtful little nudges that feel lovely for everyone."],
  analytics: ["THE NUMBERS, MADE FRIENDLY", "Look at you, growing.", "A little picture of how your marketing has been doing."],
  recommendations: ["A FRESH PAIR OF EYES", "A few good ideas for next.", "Small, sensible next steps—personalised for your business."],
  business: ["THIS IS YOUR STORY", "Tell us about your business.", "The more we know, the more your marketing feels like you."],
  settings: ["THE LITTLE DETAILS", "Make yourself at home.", "Your account, a little guidance and the details you might need."]
};

function sidebar() {
  let prior = "";
  return `<aside class="sidebar"><a class="brand sidebar-brand" href="#" data-action="go" data-route="dashboard"><span class="brand-mark">m</span><span>marketmate<span class="brand-ai">.ai</span></span></a>
    <div class="workspace-chip"><div class="workspace-icon">${icon("shop")}</div><div><b>${escapeHTML(state.business.name || "Your business")}</b><small>${escapeHTML(state.business.category || "Let’s get started")}</small></div><span>⌄</span></div>
    <nav class="side-nav">${navigation.map((item, index) => {
      const heading = item.section && item.section !== prior ? `<span class="nav-section">${item.section}</span>` : "";
      prior = item.section || prior;
      return `${heading}<button class="nav-link ${state.route === item.route ? "active" : ""}" data-action="go" data-route="${item.route}">${icon(item.icon)}<span>${item.label}</span>${item.route === "recommendations" ? '<i class="nav-new">NEW</i>' : ""}</button>`;
    }).join("")}</nav>
    <div class="sidebar-bottom"><div class="upgrade-note"><span>✳ A little nudge</span><p>Your next idea is closer than you think.</p><button data-action="go" data-route="recommendations">See what’s possible ↗</button></div>
      <button class="profile-button" data-action="go" data-route="settings"><span class="avatar">${initials(state.user.name)}</span><span><b>${escapeHTML(state.user.name)}</b><small>${escapeHTML(state.user.email)}</small></span><span class="profile-dots">···</span></button></div>
  </aside>`;
}
function topbar() {
  return `<header class="topbar"><button class="mobile-menu" data-action="toggle-sidebar" aria-label="Toggle navigation">${icon("menu")}</button><div class="breadcrumb">Your workspace <span>/</span> <b>${navigation.find(item => item.route === state.route)?.label || "Overview"}</b></div><div class="topbar-right"><span class="today-label">A good day to grow ✿</span><button class="top-avatar" title="Your settings" data-action="go" data-route="settings">${initials(state.user.name)}</button></div></header>`;
}
function layout(body) {
  const heading = titles[state.route] || titles.dashboard;
  const headingTitle = state.route === "dashboard" ? heading[1].replace("{name}", escapeHTML(state.user.name.split(" ")[0])) : heading[1];
  return `<div class="app-shell">${sidebar()}<div class="main-column">${topbar()}<main class="page-content">${pageTitle(heading[0], headingTitle, heading[2])}${body}<footer class="app-footer"><span>Made with ♡ for the little businesses doing big things.</span><span>Need a hand? <button data-action="go" data-route="settings">We're right here.</button></span></footer></main></div></div>`;
}
function metricCard(label, value, note, iconName, color) {
  return `<article class="metric-card"><div class="metric-top"><span class="metric-icon ${color}">${icon(iconName)}</span><span class="metric-menu">···</span></div><p>${label}</p><strong>${value}</strong><small>${note}</small></article>`;
}
function chartCard(title, subtitle, id, type = "line") {
  return `<article class="card chart-card"><div class="card-heading"><div><h3>${title}</h3><p>${subtitle}</p></div><span class="chart-legend"><i></i>${type === "bar" ? "Conversions" : "Reach"}</span></div><div class="chart-wrap"><canvas id="${id}" aria-label="${title} chart"></canvas></div></article>`;
}
function dashboardView() {
  const analytics = state.analytics || { campaign_count: state.campaigns.length, reach: 12480, engagement: 8.4, clicks: 386, conversions: 47 };
  const business = state.business.name ? `for ${escapeHTML(state.business.name)}` : "to your little business";
  return `<div class="welcome-banner"><div><span class="welcome-eyebrow">✿ YOUR WEEKLY CHECK-IN</span><h2>Good things are growing ${business}.</h2><p>A few small, consistent steps add up. Here’s where you’re at this week.</p><button data-action="go" data-route="recommendations" class="welcome-link">Your next little nudge <span>↗</span></button></div><div class="welcome-art"><span>✿</span><i>✳</i><b>✧</b><div>♡</div></div></div>
    <div class="metrics-grid">${metricCard("CAMPAIGNS PLANNED", analytics.campaign_count, "Ideas ready to grow", "megaphone", "violet")}${metricCard("PEOPLE REACHED", "12,480", "↑ 18% from last week", "users", "blue")}${metricCard("ENGAGEMENT", "8.4%", "↑ 1.2% from last week", "spark", "peach")}${metricCard("CONVERSIONS", "47", "Lovely things happening", "arrow", "green")}</div>
    <div class="dashboard-grid">${chartCard("A little momentum", "Reach & engagement over the last 7 days", "dashboard-trend")}<article class="card quick-card"><div class="card-heading"><div><h3>Pick up where you left off</h3><p>Your next good idea is one click away.</p></div><span class="soft-spark">✳</span></div><div class="quick-actions"><button data-action="go" data-route="content"><span class="quick-icon lilac">✧</span><span><b>Write something lovely</b><small>Make a caption sound like you</small></span><span>↗</span></button><button data-action="go" data-route="campaigns"><span class="quick-icon peach">↗</span><span><b>Plan a little campaign</b><small>From a bright idea to a plan</small></span><span>↗</span></button><button data-action="go" data-route="segments"><span class="quick-icon mint">◌</span><span><b>Meet your people</b><small>See who's ready to find you</small></span><span>↗</span></button></div></article></div>
    <p class="simulation-note">✦ Analytics use clearly labelled simulated demo data—not live social platform connections.</p>`;
}
function contentView() {
  const result = state.generated ? `<article class="card output-card"><div class="output-head"><div><span class="result-label">✦ YOUR FRESHLY MADE CONTENT</span><h3>Sounds like a lovely start.</h3></div><span class="platform-pill">${escapeHTML(state.generated.platform || "Ready to share")}</span></div>
    ${state.demo ? demoNote() : ""}
    <div class="output-part"><div><b>Caption</b>${button("Copy", "copy-caption", "button button-outline button-small")}</div><p>${escapeHTML(state.generated.caption || "")}</p></div>
    <div class="output-part"><div><b>Hashtags</b>${button("Copy", "copy-hashtags", "button button-outline button-small")}</div><p class="hashtag-text">${escapeHTML((state.generated.hashtags || []).join(" "))}</p></div>
    <div class="output-part"><b>Product description</b><p>${escapeHTML(state.generated.description || "")}</p></div><div class="output-part"><b>Call to action</b><p>${escapeHTML(state.generated.call_to_action || "")}</p></div>
    <div class="output-footer"><span>✳ Already saved to your content library</span>${button("Make another", "reset-content", "button button-quiet")}</div></article>` : `<article class="card empty-output"><span class="empty-star">✳</span><h3>Your next caption is just around the corner.</h3><p>Tell us what you’re sharing and we’ll help you find just the right words.</p><span class="empty-decoration">✧</span></article>`;
  const history = state.contentHistory.length ? `<article class="card content-history"><div class="card-heading"><div><h3>Your little library</h3><p>Your latest saved creations, ready to copy again.</p></div><span class="soft-spark">✳</span></div><div class="history-list">${state.contentHistory.map(item => `<div class="history-row"><span class="history-icon">✧</span><div class="history-copy"><b>${escapeHTML(item.product)}</b><small>${escapeHTML(item.platform)} · ${escapeHTML(item.created_at)}</small><p>${escapeHTML(item.caption)}</p></div><button class="button button-outline button-small" data-action="copy-history" data-id="${item.id}">Copy caption</button></div>`).join("")}</div></article>` : "";
  return `<div class="studio-layout"><article class="card form-card"><div class="card-heading"><div><span class="form-kicker">A LITTLE BRIEF, IF YOU PLEASE</span><h3>What are we sharing?</h3><p>Give us a few details and we’ll make something lovely.</p></div><span class="form-spark">✳</span></div>
    <form id="content-form" class="form-stack">${field("Product or service", "product", "", "text", "e.g. Our freshly baked sourdough", true)}${textarea("Tell us a little more", "description", "", "What makes it special? The little details matter.", 3, true)}${field("Who would love this?", "audience", state.business.audience || "", "text", "e.g. Busy neighbourhood foodies", true)}
    <div class="form-row">${selectField("Made for", "platform", ["Instagram", "Facebook", "WhatsApp"])}${selectField("Sound like", "tone", ["Friendly", "Professional", "Creative", "Promotional"])}</div>
    <button class="button button-primary button-block button-large" type="submit"><span>✦</span> Make me a little marketing magic</button></form></article>
    <div class="studio-side">${result}<article class="gentle-tip"><span>✿ A gentle tip</span><p>The best posts feel like a conversation, not an advert. Tell your story the way you’d tell a friend.</p></article></div></div>${history}`;
}
function campaignRows() {
  const filtered = state.campaigns.filter(item => `${item.name} ${item.product} ${item.platform}`.toLowerCase().includes(state.campaignSearch.toLowerCase()));
  return filtered.length ? `<div class="campaign-list">${filtered.map(item => `<article class="campaign-row"><span class="campaign-symbol">✳</span><div class="campaign-info"><b>${escapeHTML(item.name)}</b><small>${escapeHTML(item.product)} · ${escapeHTML(item.platform)} · ${escapeHTML(item.duration)}</small></div><span class="status-pill">${escapeHTML(item.status)}</span><span class="campaign-budget">${money(item.budget)}</span>${button("Delete", "delete-campaign", "icon-button", `data-id="${item.id}" aria-label="Delete campaign"`)}</article>`).join("")}</div>` : `<div class="empty-list"><span>↗</span><h3>${state.campaignSearch ? "No little plans found." : "Your first plan is waiting."}</h3><p>${state.campaignSearch ? "Try another search." : "Give the planner a product and a goal to get started."}</p></div>`;
}
function campaignsView() {
  const plan = state.plan ? `<article class="card plan-result"><div class="output-head"><div><span class="result-label">✦ YOUR CAMPAIGN BLUEPRINT</span><h3>${escapeHTML(state.plan.name)}</h3></div><span class="platform-pill">${escapeHTML(state.plan.platform)}</span></div>${state.plan.demo ? demoNote() : ""}
    <div class="plan-meta"><span>◷ ${escapeHTML(state.plan.duration)}</span><span>◎ ${money(state.plan.budget)}</span></div><div class="output-part"><b>The idea</b><p>${escapeHTML(state.plan.strategy)}</p></div><div class="output-part"><b>What success can look like</b><p>${escapeHTML(state.plan.outcomes)}</p></div><button class="button button-primary" data-action="save-campaign">Save this campaign ↗</button></article>` : "";
  return `<div class="two-column"><article class="card form-card"><div class="card-heading"><div><span class="form-kicker">THE SEED OF A GOOD IDEA</span><h3>What are we growing?</h3><p>Start with the product and where you’d like to go.</p></div><span class="form-spark">✳</span></div><form id="campaign-form" class="form-stack">${field("Product or service", "product", "", "text", "e.g. Our weekend brunch box", true)}${selectField("Kind of business", "category", ["Café & restaurant", "Local retail", "Beauty & wellness", "Home & lifestyle", "Food & beverage", "Services", "Other"], state.business.category || "")}${field("Who are you hoping to reach?", "audience", state.business.audience || "", "text", "e.g. Local families", true)}${selectField("A little goal", "objective", ["Grow local awareness", "Bring in more visits", "Launch something new", "Build customer loyalty", "Increase online orders"])}${field("Your campaign budget (₹)", "budget", "2500", "number", "", false, 'min="0" step="100"')}<button class="button button-primary button-block button-large" type="submit">✦ Put together a campaign plan</button></form></article><div class="campaign-right">${plan}<article class="card saved-campaigns"><div class="card-heading card-heading-row"><div><h3>Your campaign shelf</h3><p>Your plans, ready when you are.</p></div><label class="search-wrap"><span>⌕</span><input id="campaign-search" aria-label="Search campaigns" value="${escapeHTML(state.campaignSearch)}" placeholder="Find one..."></label></div>${campaignRows()}</article></div></div>`;
}
function segmentsView() {
  const list = state.segments.filter(item => `${item.name} ${item.interests} ${item.location} ${item.behaviour}`.toLowerCase().includes(state.segmentSearch.toLowerCase()));
  return `${state.segmentsDemo ? demoNote() : ""}<div class="filter-row"><span class="filter-label">A few friendly faces you might meet</span><label class="search-wrap"><span>⌕</span><input id="segment-search" aria-label="Search audiences" value="${escapeHTML(state.segmentSearch)}" placeholder="Search audiences, interests..."></label></div>
    <div class="segment-grid">${list.map((item, index) => `<article class="card segment-card"><div class="segment-top"><span class="segment-emoji segment-${index % 4}">${["☕", "✧", "♡", "✿"][index % 4]}</span><span class="fit-pill fit-${index % 4}">${escapeHTML(item.fit)}</span></div><h3>${escapeHTML(item.name)}</h3><div class="segment-meta"><span>${icon("users")} ${escapeHTML(item.age)}</span><span>⌖ ${escapeHTML(item.location)}</span></div>    <div class="segment-detail"><small>THEY'RE INTO</small><p>${escapeHTML(item.interests)}</p></div><div class="segment-detail"><small>PRODUCTS THEY MIGHT LOVE</small><p>${escapeHTML(item.product_preferences)}</p></div><div class="segment-detail"><small>HOW THEY SHOP</small><p>${escapeHTML(item.behaviour)}</p></div><div class="segment-note">✦ ${escapeHTML(item.note)}</div><button class="text-button" data-action="segment-content">Create something for them ↗</button></article>`).join("") || `<div class="empty-list"><h3>No matching audiences just yet.</h3><p>Try a different search.</p></div>`}</div><p class="simulation-note">✦ These are helpful AI-generated audience ideas—not identified or tracked individuals.</p>`;
}
function offersView() {
  return `${state.offersDemo ? demoNote() : ""}<div class="offer-intro"><span class="offer-art">✿</span><div><h2>Good offers feel generous, not pushy.</h2><p>A few small ideas to make your regulars smile and new customers feel welcome.</p></div>${button("✧ Freshen up my ideas", "refresh-offers", "button button-outline")}</div>
    <div class="offer-grid">${state.offers.map((offer, i) => `<article class="card offer-card"><div class="offer-card-top"><span class="offer-icon offer-${i % 4}">${escapeHTML(offer.icon)}</span><span class="offer-kind">${escapeHTML(offer.type)}</span></div><h3>${escapeHTML(offer.title)}</h3><div class="offer-deal">${escapeHTML(offer.deal)}</div><p>${escapeHTML(offer.why)}</p><div class="offer-bottom"><span>♡ ${escapeHTML(offer.fit)}</span><button data-action="use-offer" data-deal="${escapeHTML(offer.deal)}">Make a post ↗</button></div></article>`).join("")}</div><p class="offer-disclaimer">✿ Offers are ideas—not financial advice. Choose savings that make sense for your margins and customers.</p>`;
}
function analyticsView() {
  const data = state.analytics;
  return `<div class="simulation-banner"><span>✦</span><div><b>A friendly heads-up: this is simulated demo data.</b><p>Your social channels aren’t connected, so these numbers help you explore the dashboard. They aren't live campaign results.</p></div></div>
    <div class="metrics-grid analytics-metrics">${metricCard("CAMPAIGNS PLANNED", data.campaign_count, "Your saved ideas", "megaphone", "violet")}${metricCard("PEOPLE REACHED", "12,480", "Simulated · this month", "users", "blue")}${metricCard("IMPRESSIONS", "18,920", "Simulated · this month", "chart", "violet")}${metricCard("ENGAGEMENT", "8.4%", "Simulated · this month", "spark", "green")}${metricCard("LINK CLICKS", "386", "Simulated · this month", "arrow", "peach")}${metricCard("CONVERSIONS", "47", "Simulated · this month", "spark", "green")}</div>
    <div class="analytics-grid">${chartCard("Finding your people", "Simulated weekly reach", "analytics-reach")}<article class="card chart-card"><div class="card-heading"><div><h3>Little moments of connection</h3><p>Simulated engagement by day</p></div><span class="chart-legend legend-alt"><i></i>Engagement</span></div><div class="chart-wrap"><canvas id="analytics-engagement" aria-label="Engagement chart"></canvas></div></article>${chartCard("A friendly comparison", "Simulated campaign reach & conversions", "analytics-comparison", "bar")}<article class="card insight-card"><span class="insight-icon">✿</span><p class="eyebrow">A THOUGHTFUL REMINDER</p><h3>Numbers tell a story. People make it.</h3><p>Once you connect real campaign results, look for the posts that started conversations—not just the ones that collected likes.</p><button class="text-button" data-action="go" data-route="recommendations">See a few good ideas ↗</button></article></div>`;
}
function recommendationsView() {
  return `${state.recommendationsDemo ? demoNote() : ""}<div class="simulation-banner rec-banner"><span>✳</span><div><b>A little advice, never a one-size-fits-all playbook.</b><p>These are practical ideas to experiment with—not promises about results.</p></div></div><div class="recommendation-grid">${state.recommendations.map((item, i) => `<article class="card recommendation-card"><div class="rec-top"><span class="rec-number">0${i + 1}</span><span class="rec-tag">${escapeHTML(item.tag)}</span></div><span class="rec-spark">✳</span><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.text)}</p><button class="rec-action" data-action="rec-content" data-title="${escapeHTML(item.action)}">${escapeHTML(item.action)} <span>↗</span></button></article>`).join("")}</div><div class="rec-footer"><span>✿</span><p>Small, sustainable steps usually beat trying to do everything at once. Choose just one to try this week.</p></div>`;
}
function businessView() {
  const business = state.business;
  return `<div class="two-column profile-layout"><article class="card form-card"><div class="card-heading"><div><span class="form-kicker">THE HEART OF YOUR BRAND</span><h3>A few things about you.</h3><p>We use this to make your marketing ideas feel a little more like your business.</p></div><span class="form-spark">♡</span></div><form id="business-form" class="form-stack">${field("Business name", "name", business.name, "text", "What do people call you?", true)}${selectField("What kind of business?", "category", ["", "Café & restaurant", "Local retail", "Beauty & wellness", "Home & lifestyle", "Food & beverage", "Services", "Education", "Other"], business.category || "")}${field("Where are you based?", "location", business.location, "text", "Neighbourhood, city or region")}${field("Best way to reach you", "contact", business.contact, "text", "Email, phone or website")}${textarea("What makes you, you?", "description", business.description, "Tell us what you do and what makes it special.", 3)}${textarea("Who do you love serving?", "audience", business.audience, "A little about the people who make your day.", 3)}<div class="form-actions"><button class="button button-primary" type="submit">Save my little details ↗</button>${business.name ? button("Clear business profile", "delete-business", "button button-danger-quiet") : ""}</div></form></article>
    <div class="profile-side"><article class="business-preview"><span class="business-preview-icon">✿</span><p class="eyebrow">YOUR BRAND AT A GLANCE</p><h3>${escapeHTML(business.name || "Your business, here.")}</h3><p>${escapeHTML(business.description || "This little space will grow into a lovely snapshot of your business.")}</p><span class="preview-category">${escapeHTML(business.category || "Your category")}</span>${business.location ? `<span class="preview-location">⌖ ${escapeHTML(business.location)}</span>` : ""}</article>
      <article class="card products-card"><div class="card-heading card-heading-row"><div><h3>Your products & services</h3><p>Keep a little shelf of what you offer.</p></div><span class="soft-spark">✳</span></div><form id="product-form" class="product-form">${field("Product or service", "name", "", "text", "Name", true)}${field("Price (₹)", "price", "0", "number", "", false, 'min="0" step="1"')}${field("A little description", "description", "", "text", "What makes it special?")}<button class="button button-outline button-block" type="submit">＋ Add to my shelf</button></form><div class="product-list">${state.products.map(product => `<div class="product-row"><span>✧</span><div><b>${escapeHTML(product.name)}</b><small>${escapeHTML(product.description || "A little something lovely")}${product.price ? ` · ${money(product.price)}` : ""}</small></div>${button("×", "delete-product", "icon-button", `data-id="${product.id}" aria-label="Delete ${escapeHTML(product.name)}"`)}</div>`).join("") || '<div class="product-empty">Nothing on the shelf yet. Add something lovely above.</div>'}</div></article></div></div>`;
}
function settingsView() {
  return `<div class="settings-grid"><article class="card settings-card"><span class="settings-icon">⌂</span><p class="eyebrow">YOUR ACCOUNT</p><h3>You're in good company.</h3><p>Your account is set up as <b>${escapeHTML(state.user.name)}</b>, using <b>${escapeHTML(state.user.email)}</b>.</p><div class="setting-row"><span>Account status</span><span class="status-pill">All set ✿</span></div><div class="setting-row"><span>Business profile</span><span>${state.business.name ? "Looking lovely" : "Ready when you are"}</span></div><button class="button button-outline" data-action="go" data-route="business">Update business details ↗</button></article>
    <article class="card settings-card"><span class="settings-icon settings-lilac">♡</span><p class="eyebrow">A LITTLE HELP</p><h3>You're never on your own.</h3><p>A couple of friendly reminders as you find your feet.</p><div class="help-row"><span>✦</span><p><b>Your AI creations are saved.</b><br>Find them in the content studio to copy and share.</p></div><div class="help-row"><span>◉</span><p><b>Analytics are sample data.</b><br>No social accounts are connected to this demo.</p></div><div class="help-row"><span>♧</span><p><b>Gemini is completely optional.</b><br>No API key? No problem—demo mode has your back.</p></div><a class="help-email" href="mailto:hello@marketmate.ai?subject=Hello%20MarketMate">Send us a note ↗</a></article>
    <article class="card settings-card signout-card"><span class="settings-icon settings-peach">↪</span><p class="eyebrow">WHENEVER YOU'RE READY</p><h3>Your workspace goes nowhere.</h3><p>Sign out securely on this device. Your saved campaigns and creative ideas will be right here when you return.</p><button class="button button-danger-quiet" data-action="logout">Log out of MarketMate</button></article></div>`;
}

async function loadRouteData() {
  if (state.route === "dashboard") {
    const [analytics, business, campaigns] = await Promise.all([api("/analytics"), api("/business"), api("/campaigns")]);
    state.analytics = analytics; state.business = business.business || {}; state.campaigns = campaigns.campaigns;
  } else if (state.route === "content") {
    const [business, content] = await Promise.all([api("/business"), api("/content")]);
    state.business = business.business || {}; state.contentHistory = content.content;
  } else if (state.route === "campaigns") {
    const [business, campaigns] = await Promise.all([api("/business"), api("/campaigns")]);
    state.business = business.business || {}; state.campaigns = campaigns.campaigns;
  } else if (state.route === "segments") {
    const [business, segments] = await Promise.all([api("/business"), api("/segments")]);
    state.business = business.business || {}; state.segments = segments.segments; state.segmentsDemo = segments.demo;
  } else if (state.route === "offers") {
    const [business, offers] = await Promise.all([api("/business"), api("/offers")]);
    state.business = business.business || {}; state.offers = offers.offers; state.offersDemo = offers.demo;
  } else if (state.route === "analytics") {
    state.analytics = await api("/analytics");
  } else if (state.route === "recommendations") {
    const result = await api("/recommendations");
    state.recommendations = result.recommendations; state.recommendationsDemo = result.demo;
  } else if (state.route === "business") {
    const [business, products] = await Promise.all([api("/business"), api("/products")]);
    state.business = business.business || {}; state.products = products.products;
  }
}
async function renderApp() {
  if (!state.user) return renderLanding();
  try {
    await loadRouteData();
    const pages = { dashboard: dashboardView, content: contentView, campaigns: campaignsView,
      segments: segmentsView, offers: offersView, analytics: analyticsView,
      recommendations: recommendationsView, business: businessView, settings: settingsView };
    document.getElementById("app").innerHTML = layout((pages[state.route] || dashboardView)());
    if (state.route === "dashboard") drawTrend("dashboard-trend", state.analytics.trend, false);
    if (state.route === "analytics") drawAnalytics();
  } catch (error) {
    document.getElementById("app").innerHTML = layout(`<article class="card error-card"><span>✳</span><h2>We hit a small bump.</h2><p>${escapeHTML(error.message)}</p><button class="button button-primary" data-action="go" data-route="dashboard">Give it another go</button></article>`);
  }
}
function drawTrend(canvasId, trend, engagement = false) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !window.Chart) return;
  const datasets = engagement ? [{ label: "Engagement", data: trend.engagement, borderColor: "#ee9b79", backgroundColor: "rgba(238,155,121,.12)", tension: .42, fill: true, borderWidth: 2, pointRadius: 2 }] :
    [{ label: "Reach", data: trend.reach, borderColor: "#8373e8", backgroundColor: "rgba(131,115,232,.12)", tension: .42, fill: true, borderWidth: 2.5, pointRadius: 2 }];
  new Chart(canvas, { type: "line", data: { labels: trend.labels, datasets }, options: { maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { backgroundColor: "#26243a", padding: 11, displayColors: false } }, scales: { x: { grid: { display: false }, border: { display: false }, ticks: { color: "#9997a8", font: { family: "DM Sans", size: 10 } } }, y: { grid: { color: "#efeff4", drawTicks: false }, border: { display: false }, ticks: { color: "#9997a8", padding: 10, font: { family: "DM Sans", size: 10 }, maxTicksLimit: 4 } } } } });
}
function drawAnalytics() {
  if (!window.Chart || !state.analytics) return;
  drawTrend("analytics-reach", state.analytics.trend);
  drawTrend("analytics-engagement", state.analytics.trend, true);
  const canvas = document.getElementById("analytics-comparison");
  if (canvas) new Chart(canvas, { type: "bar", data: { labels: state.analytics.comparison.labels, datasets: [
    { label: "Reach", data: state.analytics.comparison.reach, backgroundColor: "#8877ed", borderRadius: 5, maxBarThickness: 28 },
    { label: "Conversions", data: state.analytics.comparison.conversions.map(value => value * 100), backgroundColor: "#b4e2cb", borderRadius: 5, maxBarThickness: 28 }
  ] }, options: { maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 7, color: "#858394", padding: 18, font: { family: "DM Sans" } } } }, scales: { x: { grid: { display: false }, border: { display: false }, ticks: { color: "#9997a8", font: { family: "DM Sans", size: 10 } } }, y: { grid: { color: "#efeff4" }, border: { display: false }, ticks: { color: "#9997a8", font: { family: "DM Sans", size: 10 } } } } } });
}

async function navigate(route) {
  state.route = route;
  document.querySelector(".sidebar")?.classList.remove("sidebar-open");
  await renderApp();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
async function handleSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  const values = formValues(form);
  try {
    if (form.id === "auth-form") {
      const result = await api(state.authMode === "register" ? "/auth/register" : "/auth/login", { method: "POST", body: JSON.stringify(values) });
      state.user = result.user; state.route = "dashboard"; state.generated = null; state.plan = null;
      await renderApp(); toast(state.authMode === "register" ? "Lovely to have you here. Welcome to MarketMate!" : "You're back. Let's make something lovely.");
    } else if (form.id === "business-form") {
      const result = await api("/business", { method: "PUT", body: JSON.stringify(values) });
      state.business = result.business; await renderApp(); toast("Your little business details are saved.");
    } else if (form.id === "product-form") {
      await api("/products", { method: "POST", body: JSON.stringify(values) });
      await renderApp(); toast("Added to your little shelf.");
    } else if (form.id === "content-form") {
      const result = await api("/ai/content", { method: "POST", body: JSON.stringify(values) });
      state.generated = { ...result.content, platform: values.platform }; state.demo = result.demo;
      await renderApp(); toast(result.demo ? "Made with a little AI demo magic." : "Your fresh content is ready.");
    } else if (form.id === "campaign-form") {
      const result = await api("/ai/campaign", { method: "POST", body: JSON.stringify(values) });
      state.plan = { ...result.plan, ...result, product: values.product };
      await renderApp(); toast(result.demo ? "Your sample campaign plan is ready." : "Your campaign idea is ready.");
    }
  } catch (error) { toast(error.message, "error"); }
}
async function handleAction(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  if (action === "show-login" || action === "show-register") {
    state.authMode = action === "show-register" ? "register" : "login"; renderAuth();
  } else if (action === "show-landing") { renderLanding(); }
  else if (action === "go") { await navigate(target.dataset.route); }
  else if (action === "toggle-sidebar") { document.querySelector(".sidebar")?.classList.toggle("sidebar-open"); }
  else if (action === "logout") {
    try { await api("/auth/logout", { method: "POST" }); state.user = null; state.route = "dashboard"; state.business = {}; state.products = []; state.campaigns = []; state.contentHistory = []; state.generated = null; state.plan = null; state.segments = []; state.offers = []; state.recommendations = []; renderLanding(); toast("You’re signed out. See you soon!"); }
    catch (error) { toast(error.message, "error"); }
  } else if (action === "delete-business") {
    if (!window.confirm("Clear your saved business details? Your products and campaigns will stay safe.")) return;
    try { await api("/business", { method: "DELETE" }); state.business = {}; await renderApp(); toast("Business details cleared."); } catch (error) { toast(error.message, "error"); }
  } else if (action === "delete-product") {
    try { await api(`/products/${target.dataset.id}`, { method: "DELETE" }); await renderApp(); toast("Removed from your shelf."); } catch (error) { toast(error.message, "error"); }
  } else if (action === "delete-campaign") {
    try { await api(`/campaigns/${target.dataset.id}`, { method: "DELETE" }); await renderApp(); toast("Campaign removed."); } catch (error) { toast(error.message, "error"); }
  } else if (action === "save-campaign") {
    if (!state.plan) return;
    try {
      await api("/campaigns", { method: "POST", body: JSON.stringify(state.plan) });
      state.plan = null; await renderApp(); toast("Saved! Your campaign is on the shelf.");
    } catch (error) { toast(error.message, "error"); }
  } else if (action === "reset-content") { state.generated = null; await renderApp(); }
  else if (action === "copy-caption" || action === "copy-hashtags") {
    const text = action === "copy-caption" ? state.generated?.caption : (state.generated?.hashtags || []).join(" ");
    try { await navigator.clipboard.writeText(text || ""); toast(action === "copy-caption" ? "Caption copied. Go make someone's day." : "Hashtags copied."); }
    catch { toast("Clipboard access is unavailable in this browser.", "error"); }
  } else if (action === "copy-history") {
    const item = state.contentHistory.find(entry => String(entry.id) === target.dataset.id);
    if (!item) return;
    try { await navigator.clipboard.writeText(item.caption); toast("Saved caption copied."); }
    catch { toast("Clipboard access is unavailable in this browser.", "error"); }
  } else if (action === "use-offer") {
    const deal = target.dataset.deal || "";
    await navigate("content");
    const description = document.querySelector('#content-form textarea[name="description"]');
    const product = document.querySelector('#content-form input[name="product"]');
    if (description) description.value = `A little offer for our lovely customers: ${deal}.`;
    if (product) product.value = deal;
    toast("Your offer is ready to turn into a post.");
  } else if (action === "segment-content" || action === "rec-content") {
    const seed = action === "rec-content" ? target.dataset.title : target.closest(".segment-card")?.querySelector("h3")?.textContent;
    await navigate("content");
    const description = document.querySelector('#content-form textarea[name="description"]');
    const audience = document.querySelector('#content-form input[name="audience"]');
    const product = document.querySelector('#content-form input[name="product"]');
    if (description) description.value = `Create a friendly, personal post inspired by: ${seed}.`;
    if (audience && action === "segment-content") audience.value = seed || audience.value;
    if (product) product.value = seed || "";
    toast("A fresh idea is ready for your content studio.");
  } else if (action === "refresh-offers") {
    try { const result = await api("/offers"); state.offers = result.offers; state.offersDemo = result.demo; renderApp(); toast("A fresh little mix of ideas, just for you."); }
    catch (error) { toast(error.message, "error"); }
  }
}
document.addEventListener("submit", handleSubmit);
document.addEventListener("click", handleAction);
document.addEventListener("input", event => {
  if (event.target.id === "campaign-search") {
    const position = event.target.selectionStart;
    state.campaignSearch = event.target.value;
    const list = document.querySelector(".campaign-right .saved-campaigns");
    if (list) {
      const rows = campaignRows();
      const existing = list.querySelector(".campaign-list, .empty-list");
      if (existing) existing.outerHTML = rows;
      const input = list.querySelector("#campaign-search");
      if (input) { input.focus(); input.setSelectionRange(position, position); }
    }
  } else if (event.target.id === "segment-search") {
    state.segmentSearch = event.target.value;
    const grid = document.querySelector(".segment-grid");
    if (grid) {
      const wrap = document.createElement("div");
      wrap.innerHTML = segmentsView();
      grid.innerHTML = wrap.querySelector(".segment-grid").innerHTML;
    }
  }
});

(async function start() {
  try {
    const result = await api("/auth/me");
    state.user = result.user;
    if (state.user) { state.route = "dashboard"; await renderApp(); }
    else renderLanding();
  } catch { renderLanding(); }
})();
