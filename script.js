import { app, auth, db, analyticsReady } from "./firebase.js";

// Firebase service instances are shared here for the authentication and database features.
// These imports intentionally initialize the services without making database requests yet.
console.info("FORCASH services ready:", { projectId: app.options.projectId, auth, db });

// PAGE NAVIGATION
const navButtons = document.querySelectorAll("[data-view]");
const views = document.querySelectorAll(".view");
const breadcrumb = document.getElementById("breadcrumb");

const pageNames = {
  overview: "Overview",
  transactions: "Transactions",
  planning: "Budget & Forecast",
  insights: "Insights & Reports",
  settings: "Settings & Data",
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

  const dashboardScore = document.getElementById("dashboardHealthScore");
  const dashboardDonut = document.getElementById("dashboardHealthDonut");
  const dashboardTitle = document.getElementById("dashboardHealthTitle");
  const dashboardText = document.getElementById("dashboardHealthText");
  if (dashboardScore) dashboardScore.textContent = score;
  if (dashboardDonut) dashboardDonut.style.background = `conic-gradient(var(--green) 0 ${score}%, #EAF0E9 ${score}% 100%)`;
  if (dashboardTitle) dashboardTitle.textContent = score >= 75 ? "A solid foundation is taking shape" : score >= 50 ? "Your habits are developing" : "One step at a time";
  if (dashboardText) dashboardText.textContent = "Your latest educational checkup score is " + score + "/100. Review the details and keep your goals realistic.";
  if (typeof fcRefresh === "function") fcRefresh();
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

// RISK MATCH 2.0 — EDUCATIONAL SELF-ASSESSMENT
const riskAssessmentForm = document.getElementById("riskAssessmentForm");

if (riskAssessmentForm) {
  const riskQuestionGroups = ["riskHorizon", "riskLiquidity", "riskReserve", "riskReaction", "riskComfort"];
  const riskResultPanel = document.getElementById("riskAssessmentResult");
  const riskAnsweredCount = document.getElementById("riskAnsweredCount");
  const riskProgressFill = document.getElementById("riskProgressFill");

  function getRiskAnswer(groupName) {
    const selected = riskAssessmentForm.querySelector('input[name="' + groupName + '"]:checked');
    return selected ? Number(selected.value) : null;
  }

  function updateRiskProgress() {
    const answered = riskQuestionGroups.filter(getRiskAnswer).length;
    riskAnsweredCount.textContent = answered;
    riskProgressFill.style.width = (answered / riskQuestionGroups.length * 100) + "%";
  }

  function classifyRiskScore(score) {
    if (score < 1.76) return "Lower";
    if (score < 2.51) return "Cautious";
    if (score < 3.26) return "Balanced";
    return "Higher";
  }

  function writeRiskResult(id, text) {
    const target = document.getElementById(id);
    if (target) target.textContent = text;
  }

  riskAssessmentForm.addEventListener("change", updateRiskProgress);

  riskAssessmentForm.addEventListener("submit", event => {
    event.preventDefault();

    if (!riskAssessmentForm.reportValidity()) return;

    const horizon = getRiskAnswer("riskHorizon");
    const liquidity = getRiskAnswer("riskLiquidity");
    const reserve = getRiskAnswer("riskReserve");
    const reaction = getRiskAnswer("riskReaction");
    const comfort = getRiskAnswer("riskComfort");

    const capacity = (horizon + liquidity + reserve) / 3;
    const tolerance = (reaction + comfort) / 2;
    const capacityLabel = classifyRiskScore(capacity);
    const toleranceLabel = classifyRiskScore(tolerance);

    let profileTitle;
    let profileSummary;
    let insight;

    if (capacity <= 2.25 && tolerance >= 2.75) {
      profileTitle = "Comfort and capacity are different";
      profileSummary = "You appear relatively comfortable with uncertainty, while your current financial flexibility may be more limited.";
      insight = "Your willingness to accept fluctuations appears higher than your current time horizon, liquidity needs, or safety-net flexibility. Emotional comfort alone does not mean money can be tied up or exposed to loss. Prioritize understanding upcoming expenses and the role of accessible savings.";
    } else if (capacity >= 2.75 && tolerance <= 2.25) {
      profileTitle = "A cautious approach may feel more natural";
      profileSummary = "You report having some financial flexibility, but you prefer more predictability.";
      insight = "Having time and a separate safety net does not mean you must feel comfortable with fluctuations. Your emotional comfort matters too. Learn how different products behave during difficult periods before comparing them.";
    } else if (capacity <= 2.25 && tolerance <= 2.25) {
      profileTitle = "Building a steady foundation";
      profileSummary = "Your answers point to a preference for predictability and a need to keep financial flexibility in focus.";
      insight = "Your answers suggest that liquidity, upcoming commitments, and a separate safety net are especially important considerations. It may help to focus on understanding your current finances and learning about risk before making any investment decision.";
    } else if (capacity >= 2.75 && tolerance >= 2.75) {
      profileTitle = "Comfortable exploring uncertainty";
      profileSummary = "You report greater flexibility and more comfort with fluctuations, while uncertainty and potential loss still matter.";
      insight = "Your answers indicate greater reported flexibility and comfort with uncertainty. This does not remove market risk or guarantee that a product is suitable. Check the time horizon, liquidity limits, fees, and possible loss for every product you study.";
    } else {
      profileTitle = "A balanced learning profile";
      profileSummary = "Your answers show a mix of flexibility and caution. More context about each goal can help you understand the trade-offs.";
      insight = "Your answers sit between greater caution and comfort with uncertainty. Your profile can differ across goals: money needed soon may have different constraints from money set aside for a distant goal. Review each goal separately.";
    }

    writeRiskResult("riskProfileTitle", profileTitle);
    writeRiskResult("riskProfileSummary", profileSummary);
    writeRiskResult("riskToleranceLabel", toleranceLabel + " comfort");
    writeRiskResult("riskCapacityLabel", capacityLabel + " flexibility");
    writeRiskResult(
      "riskToleranceDescription",
      "Based on your answers about reactions to fluctuations and uncertainty."
    );
    writeRiskResult(
      "riskCapacityDescription",
      "Based on your time horizon, liquidity needs, and safety-net answers."
    );
    writeRiskResult("riskInsightText", insight);

    document.getElementById("riskToleranceBar").style.width = (tolerance / 4 * 100) + "%";
    document.getElementById("riskCapacityBar").style.width = (capacity / 4 * 100) + "%";

    const reviewItems = [
      "Time horizon: when the money may be needed.",
      "Liquidity: withdrawal rules and possible waiting periods.",
      "Costs: management fees, transaction fees, and other charges.",
      "Risk: what could cause a loss and how large it could be.",
      "Issuer and provider: verify licensing and official product documents."
    ];
    const reviewList = document.getElementById("riskReviewList");
    reviewList.replaceChildren();
    reviewItems.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      reviewList.appendChild(li);
    });

    riskResultPanel.hidden = false;
    riskResultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("riskRetakeButton").addEventListener("click", () => {
    riskAssessmentForm.reset();
    riskResultPanel.hidden = true;
    updateRiskProgress();
    riskAssessmentForm.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  updateRiskProgress();
}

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
  const status = document.getElementById("companyComparisonStatus");
  if (!stockA || !stockB) return;
  if (tickerA === tickerB) { if (status) status.textContent = "Choose two different companies to compare."; return; }
  if (status) status.textContent = "Comparing " + tickerA + " with " + tickerB + ". Use the same reporting period, then compare growth, profitability, financial strength and valuation in context.";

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


/* FORCASH PERSONAL FINANCE TOOLS — browser-local prototype storage */
const FC = { tx:"forcash.transactions.v1", plan:"forcash.monthlyPlan.v1", budgets:"forcash.categoryBudgets.v1", prefs:"forcash.preferences.v1" };
function fcLoad(k,d){try{const x=localStorage.getItem(k);return x?JSON.parse(x):d;}catch(e){return d;}}
function fcSave(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){alert("Browser storage is unavailable. Please try again.");return false;}}
let fcTx=fcLoad(FC.tx,[]),fcPlan=fcLoad(FC.plan,{income:0,savings:0}),fcBudgets=fcLoad(FC.budgets,[]),fcPrefs=fcLoad(FC.prefs,{displayName:"",reduceMotion:false}),fcFilter="all";
if(!Array.isArray(fcTx))fcTx=[];if(!Array.isArray(fcBudgets))fcBudgets=[];
const fcNow=new Date(),fcRp=n=>"Rp"+Math.round(Number(n)||0).toLocaleString("id-ID");
const fcKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
const fcMonth=d=>fcTx.filter(t=>fcKey(new Date(t.date+"T12:00:00"))===fcKey(d));
const fcTotal=(arr,type)=>arr.filter(t=>!type||t.type===type).reduce((s,t)=>s+Number(t.amount||0),0);
const fcLabel=d=>d.toLocaleDateString("en-US",{month:"long",year:"numeric"});
function fcNode(parent,tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=txt;parent.appendChild(n);return n;}
function fcRefresh(){
  const month=fcMonth(fcNow),income=fcTotal(month,"income"),expense=fcTotal(month,"expense"),net=income-expense;
  [["dashboardIncomeValue",income],["dashboardExpenseValue",expense],["transactionIncomeTotal",income],["transactionExpenseTotal",expense],["transactionNetTotal",net]].forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.textContent=fcRp(v);});
  const emergency=Number(document.getElementById("emergency")?.value||0),fund=document.getElementById("dashboardEmergencyValue");if(fund)fund.textContent=emergency?fcRp(emergency):"Not set";
  const history=document.getElementById("transactionList"),recent=document.getElementById("overviewRecentActivity");
  const visible=[...fcTx].filter(t=>fcFilter==="all"||t.type===fcFilter).sort((a,b)=>(b.date+b.id).localeCompare(a.date+a.id));
  const count=document.getElementById("transactionCount");if(count)count.textContent=visible.length+" entries";
  function buildRows(container,items,compact=false){
    if(!container)return;container.replaceChildren();
    if(!items.length){container.innerHTML=compact?'<div class="empty-state compact-empty"><strong>No transactions yet</strong><p>Your latest income and expenses will appear here.</p><button class="btn btn-light" data-go="transactions">Add a transaction →</button></div>':'<div class="empty-state"><strong>No entries yet</strong><p>Add a transaction to start tracking.</p></div>';return;}
    items.slice(0,compact?4:items.length).forEach(t=>{const row=document.createElement("div");row.className=compact?"activity":"transaction-row";fcNode(row,"span",compact?"activity-icon":"transaction-row-icon "+t.type,t.type==="income"?"+":"−");const copy=document.createElement("div");copy.className=compact?"activity-info":"transaction-row-copy";fcNode(copy,"strong","",t.description);fcNode(copy,"small","",t.category+" · "+t.date);row.appendChild(copy);fcNode(row,"strong",compact?"activity-amount "+(t.type==="income"?"green-text":""):"transaction-amount "+t.type,(t.type==="income"?"+":"−")+fcRp(t.amount));if(!compact){const del=fcNode(row,"button","icon-button","×");del.type="button";del.dataset.deleteTransaction=t.id;del.setAttribute("aria-label","Delete "+t.description);}container.appendChild(row);});
  }
  buildRows(history,visible);buildRows(recent,[...fcTx].sort((a,b)=>(b.date+b.id).localeCompare(a.date+a.id)),true);
  const planIncome=Number(fcPlan.income)||0,savings=Number(fcPlan.savings)||0,spending=Math.max(0,planIncome-savings),remaining=Math.max(0,spending-expense),days=new Date(fcNow.getFullYear(),fcNow.getMonth()+1,0).getDate(),elapsed=fcNow.getDate();
  const safe=document.getElementById("safeToSpendValue"),safeText=document.getElementById("safeToSpendExplanation");if(safe)safe.textContent=planIncome?fcRp(remaining/Math.max(1,days-elapsed+1)):"Set your plan";if(safeText)safeText.textContent=planIncome?"Daily guide after planned savings and expenses recorded so far.":"Add monthly income and savings targets to calculate a daily guide.";
  const forecast=document.getElementById("forecastExpenseValue"),forecastText=document.getElementById("forecastExpenseExplanation");if(forecast)forecast.textContent=expense?fcRp(expense/Math.max(1,elapsed)*days):"Waiting for entries";if(forecastText)forecastText.textContent=expense?"Projected from your average recorded daily expenses. This is an estimate, not a guarantee.":"Record some expenses to see a projection.";
  const planBreak=document.getElementById("planBreakdown");if(planBreak)planBreak.innerHTML=planIncome?'<div class="plan-summary-line"><span>Monthly income</span><strong>'+fcRp(planIncome)+'</strong></div><div class="plan-summary-line"><span>Planned savings</span><strong>'+fcRp(savings)+'</strong></div><div class="plan-summary-line"><span>Spending room</span><strong>'+fcRp(spending)+'</strong></div><div class="plan-summary-line"><span>Expenses recorded</span><strong>'+fcRp(expense)+'</strong></div>':'<p>Set your monthly income and savings target to see your available spending room.</p>';
  const budgetList=document.getElementById("budgetAllocationList"),dashBudget=document.getElementById("dashboardBudgetSummary");const monthName=fcLabel(fcNow);const caption=document.getElementById("dashboardBudgetCaption");if(caption)caption.textContent=monthName;
  if(budgetList){budgetList.replaceChildren();if(!fcBudgets.length)budgetList.innerHTML='<div class="empty-state compact-empty"><strong>No category budgets yet</strong><p>Add category limits to compare your plan with actual expenses.</p></div>';fcBudgets.forEach(b=>{const actual=month.filter(t=>t.type==="expense"&&t.category===b.category).reduce((s,t)=>s+Number(t.amount),0);const row=document.createElement("div");row.className="allocation-row";const top=document.createElement("div");top.className="allocation-row-top";fcNode(top,"strong","",b.category);fcNode(top,"span","",fcRp(actual)+" / "+fcRp(b.amount));const bar=document.createElement("div");bar.className="progress-line";const fill=document.createElement("span");fill.style.width=Math.min(100,actual/b.amount*100)+"%";if(actual>b.amount)fill.classList.add("over-budget");bar.appendChild(fill);row.append(top,bar);fcNode(row,"div","allocation-row-bottom",actual>b.amount?"Over limit by "+fcRp(actual-b.amount):fcRp(b.amount-actual)+" remaining");const del=fcNode(row,"button","text-button","Remove limit");del.type="button";del.dataset.removeBudget=b.category;budgetList.appendChild(row);});}
  if(dashBudget)dashBudget.innerHTML=planIncome?'<div class="budget-row"><span>Spending room</span><strong>'+fcRp(spending)+'</strong></div><div class="progress-line"><span style="width:'+Math.min(100,spending?expense/spending*100:0)+'%"></span></div><div class="budget-caption"><span>'+fcRp(expense)+' spent</span><span>'+fcRp(remaining)+' left</span></div>':'<div class="empty-state compact-empty"><strong>No budget set yet</strong><p>Create a monthly plan to see what remains.</p><button class="btn btn-light" data-go="planning">Set a budget →</button></div>';
  const current=new Date(fcNow.getFullYear(),fcNow.getMonth(),1,12),previous=new Date(fcNow.getFullYear(),fcNow.getMonth()-1,1,12),a=fcMonth(current),b=fcMonth(previous);
  ["insightCurrentMonth","tableCurrentMonth","insightCategoryMonth"].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=fcLabel(current);});["insightPreviousMonth","tablePreviousMonth"].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=fcLabel(previous);});
  const metrics=[{key:"Income",name:"Income",now:fcTotal(a,"income"),prev:fcTotal(b,"income"),note:"Money received"},{key:"Expense",name:"Expenses",now:fcTotal(a,"expense"),prev:fcTotal(b,"expense"),note:"Money spent"},{key:"Net",name:"Net cash flow",now:fcTotal(a,"income")-fcTotal(a,"expense"),prev:fcTotal(b,"income")-fcTotal(b,"expense"),note:"Income minus expenses"}];
  metrics.forEach(m=>{const d=m.now-m.prev,change=document.getElementById("insight"+m.key+"Change"),value=document.getElementById("insight"+m.key+"Current"),copy=document.getElementById("insight"+m.key+"Explanation");if(value)value.textContent=fcRp(m.now);if(change)change.textContent=b.length?(d>0?"+":d<0?"−":"")+fcRp(Math.abs(d)):"No previous entries";if(copy)copy.textContent=!b.length?"No transactions in "+fcLabel(previous)+". Add entries in both months for a fair comparison.":m.key==="Expense"?(d<0?"Expenses are lower than last month.":d>0?"Expenses are higher than last month.":"Expenses match last month."):m.key==="Income"?(d>0?"Income is higher than last month.":d<0?"Income is lower than last month.":"Income matches last month."):(d>0?"Net cash flow improved.":d<0?"Net cash flow is lower.":"Net cash flow matches last month.");const max=Math.max(Math.abs(m.now),Math.abs(m.prev),1);const p=document.getElementById("insight"+m.key+"PreviousBar"),c=document.getElementById("insight"+m.key+"CurrentBar");if(p)p.style.width=Math.max(4,Math.abs(m.prev)/max*100)+"%";if(c)c.style.width=Math.max(4,Math.abs(m.now)/max*100)+"%";});
  const narrative=document.getElementById("insightNarrative");if(narrative)narrative.textContent=b.length?"Compared with "+fcLabel(previous)+", income "+(metrics[0].now>=metrics[0].prev?"increased or stayed the same":"decreased")+", expenses "+(metrics[1].now<=metrics[1].prev?"decreased or stayed the same":"increased")+", and net cash flow "+(metrics[2].now>=metrics[2].prev?"improved or stayed the same":"was lower")+". Review categories and one-off purchases to understand why.":"No transactions in "+fcLabel(previous)+". Add activity in both months to see a useful comparison.";
  const tbody=document.getElementById("insightComparisonRows");if(tbody){tbody.replaceChildren();metrics.forEach(m=>{const tr=document.createElement("tr"),d=m.now-m.prev;[m.name,fcRp(m.prev),fcRp(m.now),(d>0?"+":d<0?"−":"")+fcRp(Math.abs(d)),m.note].forEach(v=>fcNode(tr,"td","",v));tbody.appendChild(tr);});}
  const mix=document.getElementById("categoryBreakdown");if(mix){const groups={};a.filter(t=>t.type==="expense").forEach(t=>groups[t.category]=(groups[t.category]||0)+Number(t.amount));const entries=Object.entries(groups).sort((x,y)=>y[1]-x[1]);mix.replaceChildren();if(!entries.length)mix.innerHTML='<div class="empty-state compact-empty"><strong>No expense data yet</strong><p>Record expenses to see your spending mix.</p></div>';const total=entries.reduce((s,x)=>s+x[1],0);entries.forEach(([name,amount])=>{const row=document.createElement("div");row.className="category-breakdown-row";const top=document.createElement("div");top.className="allocation-row-top";fcNode(top,"strong","",name);fcNode(top,"span","",fcRp(amount)+" · "+Math.round(amount/total*100)+"%");const bar=document.createElement("div");bar.className="progress-line";const fill=document.createElement("span");fill.style.width=amount/total*100+"%";bar.appendChild(fill);row.append(top,bar);mix.appendChild(row);});}
}
const txDate=document.getElementById("transactionDate");if(txDate){const d=new Date(Date.now()-new Date().getTimezoneOffset()*60000);txDate.value=d.toISOString().slice(0,10);}
document.getElementById("transactionForm")?.addEventListener("submit",e=>{e.preventDefault();const form=e.currentTarget,type=form.querySelector('input[name="transactionType"]:checked')?.value||"expense",description=document.getElementById("transactionDescription").value.trim(),amount=Number(document.getElementById("transactionAmount").value),category=document.getElementById("transactionCategory").value,date=document.getElementById("transactionDate").value;if(!description||amount<=0||!date){alert("Enter a description, a positive amount and a date.");return;}fcTx.push({id:String(Date.now()),type,description,amount,category,date});if(fcSave(FC.tx,fcTx)){form.reset();const d=new Date(Date.now()-new Date().getTimezoneOffset()*60000);txDate.value=d.toISOString().slice(0,10);fcRefresh();}});
document.querySelectorAll("[data-transaction-filter]").forEach(btn=>btn.addEventListener("click",()=>{fcFilter=btn.dataset.transactionFilter;document.querySelectorAll("[data-transaction-filter]").forEach(b=>b.classList.toggle("active",b===btn));fcRefresh();}));
document.getElementById("transactionList")?.addEventListener("click",e=>{const btn=e.target.closest("[data-delete-transaction]");if(!btn)return;fcTx=fcTx.filter(t=>t.id!==btn.dataset.deleteTransaction);fcSave(FC.tx,fcTx);fcRefresh();});
const planForm=document.getElementById("monthlyPlanForm");if(planForm){document.getElementById("planIncome").value=fcPlan.income||"";document.getElementById("planSavings").value=fcPlan.savings||"";planForm.addEventListener("submit",e=>{e.preventDefault();const income=Number(document.getElementById("planIncome").value),savings=Number(document.getElementById("planSavings").value);if(income<=0||savings<0||savings>income){alert("Enter valid amounts. Savings cannot exceed income.");return;}fcPlan={income,savings};if(fcSave(FC.plan,fcPlan))fcRefresh();});}
document.getElementById("categoryBudgetForm")?.addEventListener("submit",e=>{e.preventDefault();const category=document.getElementById("budgetCategory").value,amount=Number(document.getElementById("budgetAmount").value);if(amount<=0)return;const old=fcBudgets.find(b=>b.category===category);if(old)old.amount=amount;else fcBudgets.push({category,amount});if(fcSave(FC.budgets,fcBudgets)){e.currentTarget.reset();fcRefresh();}});
document.getElementById("budgetAllocationList")?.addEventListener("click",e=>{const btn=e.target.closest("[data-remove-budget]");if(!btn)return;fcBudgets=fcBudgets.filter(b=>b.category!==btn.dataset.removeBudget);fcSave(FC.budgets,fcBudgets);fcRefresh();});
function fcInitPrefs(){const name=document.getElementById("displayNameInput"),motion=document.getElementById("reduceMotionToggle"),profile=document.querySelector(".profile-name");if(name)name.value=fcPrefs.displayName||"";if(motion)motion.checked=Boolean(fcPrefs.reduceMotion);if(profile)profile.textContent=fcPrefs.displayName?"Welcome, "+fcPrefs.displayName:"Welcome back!";document.documentElement.classList.toggle("reduce-motion",Boolean(fcPrefs.reduceMotion));}
fcInitPrefs();
document.getElementById("settingsForm")?.addEventListener("submit",e=>{e.preventDefault();fcPrefs={displayName:document.getElementById("displayNameInput").value.trim(),reduceMotion:document.getElementById("reduceMotionToggle").checked};if(fcSave(FC.prefs,fcPrefs))fcInitPrefs();});
document.getElementById("exportDataButton")?.addEventListener("click",()=>{const data={exportedAt:new Date().toISOString(),transactions:fcTx,monthlyPlan:fcPlan,categoryBudgets:fcBudgets,preferences:fcPrefs},blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="forcash-data-backup.json";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);});
document.getElementById("clearDataButton")?.addEventListener("click",()=>{if(!confirm("Clear transactions, budgets and preferences from this browser? Export a backup first if you may need the data."))return;Object.values(FC).forEach(k=>localStorage.removeItem(k));fcTx=[];fcPlan={income:0,savings:0};fcBudgets=[];fcPrefs={displayName:"",reduceMotion:false};fcInitPrefs();planForm?.reset();fcRefresh();});
document.getElementById("overviewRecentActivity")?.addEventListener("click",event=>{const button=event.target.closest("[data-go]");if(button)navigate(button.dataset.go);});
document.getElementById("dashboardBudgetSummary")?.addEventListener("click",event=>{const button=event.target.closest("[data-go]");if(button)navigate(button.dataset.go);});
fcRefresh();
