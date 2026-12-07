// PAGE NAVIGATION
const navButtons = document.querySelectorAll("[data-view]");
const views = document.querySelectorAll(".view");
const breadcrumb = document.getElementById("breadcrumb");

const pageNames = {
  overview: "Overview",
  checkup: "Financial Checkup",
  goals: "My Goals",
  ready: "Ready to Invest",
  risk: "Risk Match",
  company: "Company Lab",
  pricing: "Membership"
};

function navigate(viewName) {
  views.forEach(view => {
    view.classList.toggle("active", view.id === "view-" + viewName);
  });

  navButtons.forEach(button => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });

  breadcrumb.textContent = "Workspace / " + pageNames[viewName];
  window.scrollTo({ top: 0, behavior: "smooth" });
}

navButtons.forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.view));
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.go));
});

// FINANCIAL CHECKUP CALCULATOR
const checkupForm = document.getElementById("checkupForm");

checkupForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const income = Number(document.getElementById("income").value);
  const essential = Number(document.getElementById("essential").value);
  const commitment = Number(document.getElementById("commitment").value);
  const savings = Number(document.getElementById("savings").value);
  const emergency = Number(document.getElementById("emergency").value);

  const result = document.getElementById("checkupResult");
  const title = document.getElementById("resultTitle");
  const text = document.getElementById("resultText");

  if ([income, essential, commitment, savings, emergency].some(x => x < 0) ||
      income <= 0 || essential + commitment + savings > income) {
    result.classList.add("show");
    title.textContent = "Let's review your numbers! 📝";
    text.textContent = "Your expenses, commitments, and planned savings exceed your stated income, or one of your entries is invalid. Review the information before calculating.";
    return;
  }

  const available = income - essential - commitment;
  const emergencyMonths = emergency / Math.max(essential + commitment, 1);
  const savingsRate = savings / income;

  const emergencyScore = Math.min(emergencyMonths / 3, 1) * 50;
  const surplusScore = Math.min(available / income, 0.5) * 70;
  const savingScore = Math.min(savingsRate / 0.2, 1) * 30;
  const score = Math.round(Math.min(100, emergencyScore + surplusScore + savingScore));

  const money = value => "Rp" + Math.round(value).toLocaleString("id-ID");

  let headline;
  let message;

  if (emergencyMonths >= 3 && available > savings) {
    headline = "You're building a strong foundation! 🌱";
    message = "Your emergency fund covers about " +
      emergencyMonths.toFixed(1) + " months of essential expenses and commitments. " +
      "Your estimated monthly room after essential expenses and commitments is " +
      money(available) + ".";
  } else {
    headline = "Let's strengthen your safety net! 💚";
    message = "Your emergency fund currently covers about " +
      emergencyMonths.toFixed(1) + " months of essential expenses and commitments. " +
      "Your estimated monthly room after essential expenses and commitments is " +
      money(available) + ". Consider your upcoming needs before setting aside money for investing.";
  }

  title.textContent = headline;
  text.textContent = message +
    " This is an educational calculation based only on your entries, not a personalized investment recommendation.";

  result.classList.add("show");

  // Update readiness page
  document.getElementById("readyScore").textContent = score;
  document.getElementById("readyHeadline").textContent =
    score >= 75 ? "Good financial progress!" :
    score >= 50 ? "Keep building your foundation!" :
    "Let's take it step by step!";

  document.getElementById("readyDescription").textContent =
    "Your illustrative readiness indicator is " + score +
    "/100. Review your expenses, emergency reserves, and goals before making investment decisions.";

  const donut = document.querySelector("#view-ready .donut");
  donut.style.background =
    `conic-gradient(var(--green) 0 ${score}%, #EAF0E9 ${score}% 100%)`;
});

// GOAL CREATION
const goalForm = document.getElementById("goalForm");

goalForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("goalName").value.trim();
  const target = Number(document.getElementById("goalTarget").value);

  if (!name || !Number.isFinite(target) || target <= 0) {
    alert("Please enter a valid goal and target amount.");
    return;
  }

  const card = document.createElement("div");
  card.className = "card goal-card";

  const emoji = document.createElement("div");
  emoji.className = "goal-card-emoji";
  emoji.textContent = "🎯";

  const info = document.createElement("div");
  info.className = "goal-card-info";

  const heading = document.createElement("strong");
  heading.textContent = name;

  const description = document.createElement("small");
  description.textContent =
    "Rp0 saved of Rp" + target.toLocaleString("id-ID");

  const progress = document.createElement("div");
  progress.className = "progress-line";

  const fill = document.createElement("span");
  fill.style.width = "0%";
  progress.appendChild(fill);

  info.append(heading, description, progress);

  const percentage = document.createElement("strong");
  percentage.className = "green-text";
  percentage.textContent = "0%";

  card.append(emoji, info, percentage);
  document.getElementById("dynamicGoals").appendChild(card);

  goalForm.reset();
});

// RISK MATCH
const riskOptions = document.querySelectorAll("[data-risk]");
const riskResult = document.getElementById("riskResult");

const riskDescriptions = {
  conservative: {
    title: "🌱 Conservative profile",
    text: "You may feel more comfortable learning about options that emphasize stability and liquidity. Remember that all investments carry risks."
  },
  moderate: {
    title: "🌳 Moderate profile",
    text: "You may be comfortable exploring a balance between stability and potential growth. Consider how market fluctuations fit your goals and time horizon."
  },
  aggressive: {
    title: "🚀 Aggressive profile",
    text: "You may be more comfortable with significant market fluctuations in pursuit of long-term growth. Understand that larger potential returns can also involve larger losses."
  }
};

riskOptions.forEach(button => {
  button.addEventListener("click", () => {
    riskOptions.forEach(option => option.classList.remove("selected"));
    button.classList.add("selected");

    const result = riskDescriptions[button.dataset.risk];
    riskResult.innerHTML =
      "<strong>" + result.title + "</strong><br>" + result.text;
  });
});

// DYNAMIC DATE
document.getElementById("breadcrumb").textContent =
  "Workspace / Overview";


/* =========================================
   FORCASH COMPANY LAB — TRADINGVIEW WIDGETS
========================================= */
const FORCASH_STOCKS = {
  BBCA: {
    name: "PT Bank Central Asia Tbk",
    shortName: "Bank Central Asia",
    symbol: "IDX:BBCA"
  },
  BBRI: {
    name: "PT Bank Rakyat Indonesia (Persero) Tbk",
    shortName: "Bank Rakyat Indonesia",
    symbol: "IDX:BBRI"
  },
  BMRI: {
    name: "PT Bank Mandiri (Persero) Tbk",
    shortName: "Bank Mandiri",
    symbol: "IDX:BMRI"
  },
  BBNI: {
    name: "PT Bank Negara Indonesia (Persero) Tbk",
    shortName: "Bank Negara Indonesia",
    symbol: "IDX:BBNI"
  },
  TLKM: {
    name: "PT Telkom Indonesia (Persero) Tbk",
    shortName: "Telkom Indonesia",
    symbol: "IDX:TLKM"
  },
  ASII: {
    name: "PT Astra International Tbk",
    shortName: "Astra International",
    symbol: "IDX:ASII"
  },
  ICBP: {
    name: "PT Indofood CBP Sukses Makmur Tbk",
    shortName: "Indofood CBP",
    symbol: "IDX:ICBP"
  }
};

let forcashActiveTicker = "BBCA";
let forcashCompanyLabInitialized = false;

function mountForcashTradingViewWidget(containerId, widgetFile, config) {
  const mount = document.getElementById(containerId);
  if (!mount) return;

  mount.replaceChildren();

  const wrapper = document.createElement("div");
  wrapper.className = "tradingview-widget-container";

  const widget = document.createElement("div");
  widget.className = "tradingview-widget-container__widget";
  wrapper.appendChild(widget);

  const copyright = document.createElement("div");
  copyright.className = "tradingview-widget-copyright";
  const link = document.createElement("a");
  link.href = "https://www.tradingview.com/";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Market data by TradingView";
  copyright.appendChild(link);
  wrapper.appendChild(copyright);

  const script = document.createElement("script");
  script.type = "text/javascript";
  script.async = true;
  script.src = "https://s3.tradingview.com/external-embedding/" + widgetFile;
  script.textContent = JSON.stringify(config);
  wrapper.appendChild(script);

  mount.appendChild(wrapper);
}

function forcashBaseWidgetConfig(symbol) {
  return {
    symbol: symbol,
    colorTheme: "light",
    isTransparent: true,
    locale: "en"
  };
}

function loadForcashTickerTape() {
  mountForcashTradingViewWidget("companyTickerTape", "embed-widget-ticker-tape.js", {
    symbols: [
      { proName: "IDX:BBCA", title: "BBCA" },
      { proName: "IDX:BBRI", title: "BBRI" },
      { proName: "IDX:BMRI", title: "BMRI" },
      { proName: "IDX:BBNI", title: "BBNI" },
      { proName: "IDX:TLKM", title: "TLKM" },
      { proName: "IDX:ASII", title: "ASII" },
      { proName: "IDX:ICBP", title: "ICBP" }
    ],
    showSymbolLogo: true,
    isTransparent: true,
    displayMode: "adaptive",
    colorTheme: "light",
    locale: "en"
  });
}

function setForcashCompany(ticker) {
  const stock = FORCASH_STOCKS[ticker];
  if (!stock) {
    const input = document.getElementById("companySearchInput");
    if (input) {
      input.setCustomValidity("Choose a supported IDX ticker from the suggestions.");
      input.reportValidity();
      input.setCustomValidity("");
    }
    return;
  }

  forcashActiveTicker = ticker;

  const name = document.getElementById("companySelectedName");
  const tickerLabel = document.getElementById("companySelectedTicker");
  const input = document.getElementById("companySearchInput");
  const tradingViewLink = document.getElementById("companyTradingViewLink");

  if (name) name.textContent = stock.name;
  if (tickerLabel) tickerLabel.textContent = stock.symbol + " · " + ticker;
  if (input) input.value = ticker + " — " + stock.shortName;
  if (tradingViewLink) {
    tradingViewLink.href = "https://www.tradingview.com/symbols/" + stock.symbol.replace(":", "-") + "/";
  }

  document.querySelectorAll("[data-company-symbol]").forEach(button => {
    button.classList.toggle("active", button.dataset.companySymbol === ticker);
  });

  // Live quote and interactive chart.
  mountForcashTradingViewWidget("companyQuoteWidget", "embed-widget-symbol-info.js", {
    ...forcashBaseWidgetConfig(stock.symbol),
    width: "100%"
  });

  mountForcashTradingViewWidget("companyChartWidget", "embed-widget-advanced-chart.js", {
    autosize: true,
    symbol: stock.symbol,
    interval: "D",
    timezone: "Asia/Jakarta",
    theme: "light",
    style: "1",
    locale: "en",
    allow_symbol_change: true,
    withdateranges: true,
    hide_side_toolbar: false,
    details: true,
    hotlist: false,
    calendar: false,
    save_image: false,
    support_host: "https://www.tradingview.com"
  });

  mountForcashTradingViewWidget("companyProfileWidget", "embed-widget-symbol-profile.js", {
    ...forcashBaseWidgetConfig(stock.symbol),
    width: "100%",
    height: "100%"
  });

  mountForcashTradingViewWidget("companyFinancialWidget", "embed-widget-financials.js", {
    ...forcashBaseWidgetConfig(stock.symbol),
    displayMode: "adaptive",
    width: "100%",
    height: "500"
  });
}

function setForcashComparison(tickerA, tickerB) {
  const stockA = FORCASH_STOCKS[tickerA];
  const stockB = FORCASH_STOCKS[tickerB];
  if (!stockA || !stockB) return;

  document.getElementById("compareTitleA").textContent =
    tickerA + " · " + stockA.shortName;
  document.getElementById("compareTitleB").textContent =
    tickerB + " · " + stockB.shortName;

  mountForcashTradingViewWidget("companyCompareQuoteA", "embed-widget-symbol-info.js", {
    ...forcashBaseWidgetConfig(stockA.symbol),
    width: "100%"
  });
  mountForcashTradingViewWidget("companyCompareQuoteB", "embed-widget-symbol-info.js", {
    ...forcashBaseWidgetConfig(stockB.symbol),
    width: "100%"
  });

  mountForcashTradingViewWidget("companyCompareFinancialA", "embed-widget-financials.js", {
    ...forcashBaseWidgetConfig(stockA.symbol),
    displayMode: "regular",
    width: "100%",
    height: "390"
  });
  mountForcashTradingViewWidget("companyCompareFinancialB", "embed-widget-financials.js", {
    ...forcashBaseWidgetConfig(stockB.symbol),
    displayMode: "regular",
    width: "100%",
    height: "390"
  });
}

function initializeForcashCompanyLab() {
  if (forcashCompanyLabInitialized) return;
  forcashCompanyLabInitialized = true;

  loadForcashTickerTape();
  setForcashCompany(forcashActiveTicker);
  setForcashComparison("BBCA", "BBRI");

  const searchForm = document.getElementById("companySearchForm");
  const searchInput = document.getElementById("companySearchInput");

  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", event => {
      event.preventDefault();
      const query = searchInput.value.trim().toUpperCase();
      const ticker = query.match(/\b(BBCA|BBRI|BMRI|BBNI|TLKM|ASII|ICBP)\b/);
      if (ticker) {
        setForcashCompany(ticker[1]);
      } else {
        searchInput.setCustomValidity("Choose a supported IDX ticker: BBCA, BBRI, BMRI, BBNI, TLKM, ASII or ICBP.");
        searchInput.reportValidity();
        searchInput.setCustomValidity("");
      }
    });
  }

  document.querySelectorAll("[data-company-symbol]").forEach(button => {
    button.addEventListener("click", () => setForcashCompany(button.dataset.companySymbol));
  });

  const compareButton = document.getElementById("runCompanyComparison");
  if (compareButton) {
    compareButton.addEventListener("click", () => {
      const tickerA = document.getElementById("compareCompanyA").value;
      const tickerB = document.getElementById("compareCompanyB").value;
      setForcashComparison(tickerA, tickerB);
    });
  }
}

// Initialize the external market widgets only when the user opens Company Lab.
const originalForcashNavigate = navigate;
navigate = function(viewName) {
  originalForcashNavigate(viewName);
  if (viewName === "company") initializeForcashCompanyLab();
};
