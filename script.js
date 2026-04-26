const timelineEl = document.getElementById("timeline");
const checklistEl = document.getElementById("checklist-items");
const form = document.getElementById("assistant-form");
const countryEl = document.getElementById("country");
const regionEl = document.getElementById("state-region");
const deadlineNoteEl = document.getElementById("deadline-note");
const savePlanEl = document.getElementById("save-plan");
const loadPlanEl = document.getElementById("load-plan");
const exportPlanEl = document.getElementById("export-plan");
const printPlanEl = document.getElementById("print-plan");
const chatLogEl = document.getElementById("chat-log");
const chatChoicesEl = document.getElementById("chat-choices");
const statusMessageEl = document.getElementById("status-message");
const electionTypeEl = document.getElementById("election-type");
const voterStatusEl = document.getElementById("voter-status");
const voteMethodEl = document.getElementById("vote-method");

const PLAN_KEY = "election-path-assistant-plan";
const hasAppShell = Boolean(
  timelineEl &&
    checklistEl &&
    form &&
    countryEl &&
    regionEl &&
    deadlineNoteEl &&
    savePlanEl &&
    loadPlanEl &&
    exportPlanEl &&
    printPlanEl &&
    chatLogEl &&
    chatChoicesEl &&
    electionTypeEl &&
    voterStatusEl &&
    voteMethodEl
);

const locationData = {
  us: {
    label: "United States",
    regions: {
      california: {
        label: "California",
        deadlines: {
          registration: "15 days before Election Day",
          mailRequest: "7 days before Election Day",
          earlyVoting: "Starts up to 29 days before Election Day"
        }
      },
      texas: {
        label: "Texas",
        deadlines: {
          registration: "30 days before Election Day",
          mailRequest: "11 days before Election Day",
          earlyVoting: "Starts about 17 days before Election Day"
        }
      },
      newyork: {
        label: "New York",
        deadlines: {
          registration: "10 days before Election Day",
          mailRequest: "10 days before Election Day",
          earlyVoting: "Starts about 10 days before Election Day"
        }
      }
    }
  },
  ca: {
    label: "Canada",
    regions: {
      ontario: {
        label: "Ontario",
        deadlines: {
          registration: "Anytime before election, including at polling site with ID",
          mailRequest: "Set by election authority for each election period",
          earlyVoting: "Advance polls typically open a few days before election day"
        }
      },
      british_columbia: {
        label: "British Columbia",
        deadlines: {
          registration: "Can register online or at voting place during election period",
          mailRequest: "Mail package request deadline varies by election",
          earlyVoting: "Advance voting dates are published each election cycle"
        }
      }
    }
  },
  in: {
    label: "India",
    regions: {
      maharashtra: {
        label: "Maharashtra",
        deadlines: {
          registration: "Before electoral roll revision cutoff announced by ECI",
          mailRequest: "Postal ballot eligibility depends on voter category",
          earlyVoting: "Voting typically follows phase schedule set by ECI"
        }
      },
      karnataka: {
        label: "Karnataka",
        deadlines: {
          registration: "Apply before final roll publication deadline",
          mailRequest: "Postal ballot timelines published per election",
          earlyVoting: "Polling dates are set in official election notifications"
        }
      }
    }
  }
};

const timelineByMethod = {
  "in-person": [
    {
      title: "6-8 weeks before",
      detail: "Confirm your registration status and update your address if needed."
    },
    {
      title: "2-3 weeks before",
      detail: "Review sample ballots and candidate information for your district."
    },
    {
      title: "1 week before",
      detail: "Check your polling place, hours, and accepted voter ID list."
    },
    {
      title: "Election Day",
      detail: "Vote in person and request assistance at the poll site if needed."
    }
  ],
  early: [
    {
      title: "6-8 weeks before",
      detail: "Verify registration and set a reminder for early voting start dates."
    },
    {
      title: "3 weeks before",
      detail: "Locate early voting centers and compare available opening times."
    },
    {
      title: "Early voting window",
      detail: "Bring required ID and cast your ballot at your chosen location."
    },
    {
      title: "After voting",
      detail: "Keep your confirmation slip and monitor any local election updates."
    }
  ],
  mail: [
    {
      title: "8-10 weeks before",
      detail: "Request your mail ballot as soon as applications open."
    },
    {
      title: "4-5 weeks before",
      detail: "Watch for your ballot packet and read all return instructions carefully."
    },
    {
      title: "2-3 weeks before",
      detail: "Complete the ballot, sign where required, and use the correct envelope."
    },
    {
      title: "At least 1 week before Election Day",
      detail: "Mail or drop off your ballot early and track its delivery status."
    }
  ]
};

const checklistByStatus = {
  new: [
    "Register to vote before your local deadline.",
    "Gather accepted ID or residency documents.",
    "Review a sample ballot to understand contests and questions."
  ],
  registered: [
    "Recheck your registration details for accuracy.",
    "Set calendar reminders for key voting dates.",
    "Prepare transportation or accessibility arrangements."
  ],
  moved: [
    "Update your voter registration with your new address.",
    "Confirm your new polling place or ballot mailing district.",
    "Verify whether additional proof of residence is needed."
  ]
};

const electionTypeTip = {
  national: "National elections may include federal offices and ballot measures with wider deadlines.",
  state: "State elections can include statewide offices and propositions; check state-specific voting rules.",
  local: "Local elections often have lower turnout, so your vote can have a strong community impact."
};

const chatState = {
  step: "country",
  values: {}
};

if (hasAppShell) {
  countryEl.addEventListener("change", () => {
    populateRegions(countryEl.value);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const country = countryEl.value;
    const region = regionEl.value;
    const electionType = electionTypeEl.value;
    const voterStatus = voterStatusEl.value;
    const voteMethod = voteMethodEl.value;

    if (!country || !region || !electionType || !voterStatus || !voteMethod) {
      announceStatus("Please complete all fields before building your plan.");
      return;
    }

    renderDeadlines(country, region);
    renderTimeline(voteMethod, electionType);
    renderChecklist(voterStatus, voteMethod);
    syncChatStateFromForm();
    announceStatus("Plan created successfully.");
  });

  savePlanEl.addEventListener("click", savePlan);
  loadPlanEl.addEventListener("click", loadPlan);
  exportPlanEl.addEventListener("click", exportPlan);
  printPlanEl.addEventListener("click", () => window.print());

  initialize();
}

function renderTimeline(voteMethod, electionType) {
  const steps = timelineByMethod[voteMethod];
  const tip = electionTypeTip[electionType];

  timelineEl.innerHTML = "";
  timelineEl.appendChild(createTimelineStep("Assistant tip", tip));
  (steps || []).forEach((step) => {
    timelineEl.appendChild(createTimelineStep(step.title, step.detail));
  });

  timelineEl.classList.remove("empty-state");
}

function renderChecklist(voterStatus, voteMethod) {
  const allItems = buildChecklistItems(voterStatus, voteMethod);

  checklistEl.classList.remove("empty-state");
  checklistEl.innerHTML = "";
  allItems.forEach((item, index) => {
    const li = document.createElement("li");
    const input = document.createElement("input");
    const label = document.createElement("label");
    const taskId = `task-${index}`;
    input.id = taskId;
    input.type = "checkbox";
    label.htmlFor = taskId;
    label.textContent = item;
    li.appendChild(input);
    li.appendChild(label);
    checklistEl.appendChild(li);
  });
}

function buildChecklistItems(voterStatus, voteMethod) {
  const statusItems = checklistByStatus[voterStatus] || [];
  return [...statusItems, getMethodSpecificTask(voteMethod)];
}

function getMethodSpecificTask(voteMethod) {
  if (voteMethod === "mail") {
    return "Track your ballot online after sending it.";
  }

  if (voteMethod === "early") {
    return "Pick an early voting day and set a reminder 24 hours ahead.";
  }

  return "Plan your route and backup travel option for Election Day.";
}

function populateRegions(country) {
  const countryInfo = locationData[country];

  regionEl.innerHTML = "";

  if (!countryInfo) {
    addRegionOption("", "Select country first", true, true);
    return;
  }

  addRegionOption("", "Select one", true, true);

  Object.entries(countryInfo.regions).forEach(([key, value]) => {
    addRegionOption(key, value.label, false, false);
  });
}

function addRegionOption(value, text, disabled, selected) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  option.disabled = disabled;
  option.selected = selected;
  regionEl.appendChild(option);
}

function renderDeadlines(country, region) {
  const countryInfo = locationData[country];
  const regionInfo = countryInfo?.regions?.[region];

  if (!countryInfo || !regionInfo) {
    deadlineNoteEl.classList.add("empty-state");
    deadlineNoteEl.textContent = "Select your location to show jurisdiction-specific planning dates.";
    return;
  }

  deadlineNoteEl.classList.remove("empty-state");
  deadlineNoteEl.innerHTML = "";

  const title = document.createElement("strong");
  title.textContent = `${countryInfo.label} - ${regionInfo.label}`;

  const registration = document.createElement("div");
  registration.textContent = `Registration: ${regionInfo.deadlines.registration}`;

  const mailRequest = document.createElement("div");
  mailRequest.textContent = `Mail ballot request: ${regionInfo.deadlines.mailRequest}`;

  const earlyVoting = document.createElement("div");
  earlyVoting.textContent = `Early voting: ${regionInfo.deadlines.earlyVoting}`;

  deadlineNoteEl.appendChild(title);
  deadlineNoteEl.appendChild(registration);
  deadlineNoteEl.appendChild(mailRequest);
  deadlineNoteEl.appendChild(earlyVoting);
}

function savePlan() {
  const plan = collectPlan();

  if (!plan) {
    announceStatus("Create a plan first, then save it.");
    return;
  }

  localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
  announceStatus("Plan saved to this browser.");
}

function loadPlan() {
  const raw = localStorage.getItem(PLAN_KEY);

  if (!raw) {
    announceStatus("No saved plan found.");
    return;
  }

  let plan;
  try {
    plan = JSON.parse(raw);
  } catch (error) {
    announceStatus("Saved plan data is invalid. Please build and save a new plan.");
    return;
  }

  if (!isValidPlan(plan)) {
    announceStatus("Saved plan failed validation. Please build and save a new plan.");
    return;
  }

  applyPlan(plan);
  announceStatus("Saved plan loaded.");
}

function exportPlan() {
  const plan = collectPlan();

  if (!plan) {
    announceStatus("Create a plan first, then export it.");
    return;
  }

  const checklistText = plan.checklist.map((item, i) => `${i + 1}. ${item}`).join("\n");
  const text = [
    "Election Path Assistant - Checklist",
    "",
    `Country: ${plan.countryLabel}`,
    `State/Region: ${plan.regionLabel}`,
    `Election type: ${plan.electionType}`,
    `Voter status: ${plan.voterStatus}`,
    `Voting method: ${plan.voteMethod}`,
    "",
    "Checklist:",
    checklistText
  ].join("\n");

  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "election-checklist.txt";
  link.click();
  URL.revokeObjectURL(url);
  announceStatus("Checklist exported as text file.");
}

function collectPlan() {
  const country = countryEl.value;
  const region = regionEl.value;
  const electionType = electionTypeEl.value;
  const voterStatus = voterStatusEl.value;
  const voteMethod = voteMethodEl.value;

  if (!country || !region || !electionType || !voterStatus || !voteMethod) {
    return null;
  }

  return {
    country,
    region,
    electionType,
    voterStatus,
    voteMethod,
    countryLabel: countryEl.options[countryEl.selectedIndex].text,
    regionLabel: regionEl.options[regionEl.selectedIndex].text,
    checklist: buildChecklistItems(voterStatus, voteMethod)
  };
}

function applyPlan(plan) {
  countryEl.value = plan.country;
  populateRegions(plan.country);
  regionEl.value = plan.region;
  electionTypeEl.value = plan.electionType;
  voterStatusEl.value = plan.voterStatus;
  voteMethodEl.value = plan.voteMethod;
  renderDeadlines(plan.country, plan.region);
  renderTimeline(plan.voteMethod, plan.electionType);
  renderChecklist(plan.voterStatus, plan.voteMethod);
  syncChatStateFromForm();
}

function initialize() {
  addChatLine("assistant", "Welcome. I can build your election plan step-by-step. Start below.");
  renderChatChoices();
}

function renderChatChoices() {
  const prompts = getPromptsForStep(chatState.step);
  chatChoicesEl.innerHTML = "";

  prompts.forEach((prompt) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chat-choice";
    button.textContent = prompt.label;
    button.addEventListener("click", () => handleChatChoice(prompt));
    chatChoicesEl.appendChild(button);
  });
}

function getPromptsForStep(step) {
  if (step === "country") {
    return [
      { label: "United States", value: "us", next: "region" },
      { label: "Canada", value: "ca", next: "region" },
      { label: "India", value: "in", next: "region" }
    ];
  }

  if (step === "region") {
    const regions = locationData[chatState.values.country]?.regions || {};
    const regionPrompts = Object.entries(regions).map(([value, details]) => ({
      label: details.label,
      value,
      next: "electionType"
    }));
    return regionPrompts;
  }

  if (step === "electionType") {
    return [
      { label: "National / Federal", value: "national", next: "voterStatus" },
      { label: "State / Regional", value: "state", next: "voterStatus" },
      { label: "Local / Municipal", value: "local", next: "voterStatus" }
    ];
  }

  if (step === "voterStatus") {
    return [
      { label: "New voter", value: "new", next: "voteMethod" },
      { label: "Already registered", value: "registered", next: "voteMethod" },
      { label: "Moved recently", value: "moved", next: "voteMethod" }
    ];
  }

  if (step === "voteMethod") {
    return [
      { label: "In-person on Election Day", value: "in-person", next: "done" },
      { label: "Early in-person voting", value: "early", next: "done" },
      { label: "Vote by mail / absentee", value: "mail", next: "done" }
    ];
  }

  return [{ label: "Start over", value: "restart", next: "country" }];
}

function handleChatChoice(prompt) {
  addChatLine("user", prompt.label);

  if (prompt.value === "restart") {
    resetChat();
    return;
  }

  if (chatState.step === "country") {
    chatState.values.country = prompt.value;
    countryEl.value = prompt.value;
    populateRegions(prompt.value);
    addChatLine("assistant", "Great. Now choose your state or region.");
  } else if (chatState.step === "region") {
    chatState.values.region = prompt.value;
    regionEl.value = prompt.value;
    renderDeadlines(chatState.values.country, prompt.value);
    addChatLine("assistant", "Now pick election type.");
  } else if (chatState.step === "electionType") {
    chatState.values.electionType = prompt.value;
    electionTypeEl.value = prompt.value;
    addChatLine("assistant", "What best describes your voter status?");
  } else if (chatState.step === "voterStatus") {
    chatState.values.voterStatus = prompt.value;
    voterStatusEl.value = prompt.value;
    addChatLine("assistant", "How do you want to vote?");
  } else if (chatState.step === "voteMethod") {
    chatState.values.voteMethod = prompt.value;
    voteMethodEl.value = prompt.value;
    renderTimeline(prompt.value, chatState.values.electionType);
    renderChecklist(chatState.values.voterStatus, prompt.value);
    addChatLine("assistant", "Plan created. You can now save or export it.");
    announceStatus("Plan created through guided chat.");
  }

  chatState.step = prompt.next;
  renderChatChoices();
}

function addChatLine(role, text) {
  const line = document.createElement("div");
  line.className = `chat-line ${role === "assistant" ? "assistant-line" : "user-line"}`;
  line.textContent = text;
  chatLogEl.appendChild(line);
  chatLogEl.scrollTop = chatLogEl.scrollHeight;
}

function resetChat() {
  chatState.step = "country";
  chatState.values = {};
  chatLogEl.innerHTML = "";
  addChatLine("assistant", "New session started. Select your country.");
  renderChatChoices();
}

function syncChatStateFromForm() {
  chatState.values = {
    country: countryEl.value,
    region: regionEl.value,
    electionType: electionTypeEl.value,
    voterStatus: voterStatusEl.value,
    voteMethod: voteMethodEl.value
  };
  chatState.step = "done";
  addChatLine("assistant", "Form choices applied. Use Start over to run guided chat again.");
  renderChatChoices();
}

function createTimelineStep(title, detail) {
  const block = document.createElement("div");
  block.className = "timeline-step";

  const strong = document.createElement("strong");
  strong.textContent = title;

  const text = document.createElement("span");
  text.textContent = detail;

  block.appendChild(strong);
  block.appendChild(text);
  return block;
}

function isValidPlan(plan) {
  if (!plan || typeof plan !== "object") {
    return false;
  }

  const countryExists = Object.hasOwn(locationData, plan.country);
  const regionExists = countryExists && Object.hasOwn(locationData[plan.country].regions, plan.region);
  const electionTypeExists = Object.hasOwn(electionTypeTip, plan.electionType);
  const voterStatusExists = Object.hasOwn(checklistByStatus, plan.voterStatus);
  const voteMethodExists = Object.hasOwn(timelineByMethod, plan.voteMethod);

  return Boolean(countryExists && regionExists && electionTypeExists && voterStatusExists && voteMethodExists);
}

function announceStatus(message) {
  if (!statusMessageEl) {
    return;
  }

  statusMessageEl.textContent = message;
}

window.ElectionAssistantCore = {
  getMethodSpecificTask,
  buildChecklistItems,
  isValidPlan
};
