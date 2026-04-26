const resultsEl = document.getElementById("results");
const summaryEl = document.getElementById("summary");

const tests = [];

function test(name, fn) {
  tests.push({ name, fn });
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

test("buildChecklistItems includes method-specific task", () => {
  const items = window.ElectionAssistantCore.buildChecklistItems("new", "mail");
  assert(items.length === 4, "Expected 4 checklist items for new+mail");
  assert(items[3].includes("Track your ballot"), "Expected mail-specific checklist item");
});

test("isValidPlan accepts known valid plan", () => {
  const plan = {
    country: "us",
    region: "california",
    electionType: "national",
    voterStatus: "registered",
    voteMethod: "early"
  };
  assert(window.ElectionAssistantCore.isValidPlan(plan), "Expected valid plan to pass");
});

test("isValidPlan rejects unknown region", () => {
  const plan = {
    country: "us",
    region: "unknown",
    electionType: "national",
    voterStatus: "registered",
    voteMethod: "early"
  };
  assert(!window.ElectionAssistantCore.isValidPlan(plan), "Expected invalid region to fail");
});

runTests();

function runTests() {
  let passed = 0;

  tests.forEach((entry) => {
    const item = document.createElement("li");

    try {
      entry.fn();
      item.textContent = `PASS: ${entry.name}`;
      item.className = "pass";
      passed += 1;
    } catch (error) {
      item.textContent = `FAIL: ${entry.name} - ${error.message}`;
      item.className = "fail";
    }

    resultsEl.appendChild(item);
  });

  summaryEl.textContent = `${passed}/${tests.length} tests passed`;
}
