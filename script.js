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
