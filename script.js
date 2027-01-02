let people = JSON.parse(localStorage.getItem("trip_people")) || [];
let expenses = JSON.parse(localStorage.getItem("trip_expenses")) || [];

const personInput = document.getElementById("personInput");
const peopleList = document.getElementById("peopleList");
const paidBySelect = document.getElementById("paidBySelect");
const splitCheckboxes = document.getElementById("splitCheckboxes");
const expenseList = document.getElementById("expenseList");
const settlementList = document.getElementById("settlementList");
const totalSpentEl = document.getElementById("totalSpent");

function saveAndRender() {
  localStorage.setItem("trip_people", JSON.stringify(people));
  localStorage.setItem("trip_expenses", JSON.stringify(expenses));
  renderPeople();
  renderExpenses();
  calculateSettlements();
}

function renderPeople() {
  peopleList.innerHTML = "";
  paidBySelect.innerHTML = '<option value="">Who paid?</option>';
  splitCheckboxes.innerHTML = "";

  people.forEach((person) => {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = person;
    peopleList.appendChild(badge);

    const opt = document.createElement("option");
    opt.value = person;
    opt.textContent = person;
    paidBySelect.appendChild(opt);

    const label = document.createElement("label");
    label.innerHTML = `<input type="checkbox" value="${person}" checked /> ${person}`;
    splitCheckboxes.appendChild(label);
  });
}

function renderExpenses() {
  expenseList.innerHTML = "";
  let total = 0;

  expenses.forEach((exp, index) => {
    total += exp.amount;
    const li = document.createElement("li");
    li.innerHTML = `
      <span><strong>${exp.title}</strong> — ₹${exp.amount} (Paid by ${exp.paidBy})</span>
      <button onclick="deleteExpense(${index})" style="background:none;color:#dc2626;padding:0;">✕</button>
    `;
    expenseList.appendChild(li);
  });

  totalSpentEl.textContent = `Total: ₹${total.toFixed(0)}`;
}

function deleteExpense(index) {
  expenses.splice(index, 1);
  saveAndRender();
}

function calculateSettlements() {
  settlementList.innerHTML = "";
  if (expenses.length === 0) {
    settlementList.innerHTML = "<li style='background:#f9fafb;color:#6b7280;'>No expenses added yet.</li>";
    return;
  }

  const balances = {};
  people.forEach((p) => (balances[p] = 0));

  expenses.forEach((exp) => {
    const share = exp.amount / exp.splitBetween.length;
    balances[exp.paidBy] += exp.amount;
    exp.splitBetween.forEach((p) => {
      balances[p] -= share;
    });
  });

  const debtors = [];
  const creditors = [];

  for (const [person, amount] of Object.entries(balances)) {
    if (amount < -0.01) debtors.push({ person, amount: -amount });
    if (amount > 0.01) creditors.push({ person, amount });
  }

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const settleAmount = Math.min(debtors[i].amount, creditors[j].amount);
    const li = document.createElement("li");
    li.textContent = `${debtors[i].person} pays ${creditors[j].person} ₹${Math.round(settleAmount)}`;
    settlementList.appendChild(li);

    debtors[i].amount -= settleAmount;
    creditors[j].amount -= settleAmount;

    if (debtors[i].amount < 0.01) i++;
    if (creditors[j].amount < 0.01) j++;
  }
}

document.getElementById("addPersonBtn").addEventListener("click", () => {
  const name = personInput.value.trim();
  if (!name || people.includes(name)) return;
  people.push(name);
  personInput.value = "";
  saveAndRender();
});

document.getElementById("addExpenseBtn").addEventListener("click", () => {
  const title = document.getElementById("expenseTitle").value.trim();
  const amount = parseFloat(document.getElementById("expenseAmount").value);
  const paidBy = paidBySelect.value;
  const checked = Array.from(splitCheckboxes.querySelectorAll("input:checked")).map((cb) => cb.value);

  if (!title || isNaN(amount) || amount <= 0 || !paidBy || checked.length === 0) {
    alert("Please fill all expense details and select at least one person to split.");
    return;
  }

  expenses.push({ title, amount, paidBy, splitBetween: checked });
  document.getElementById("expenseTitle").value = "";
  document.getElementById("expenseAmount").value = "";
  saveAndRender();
});

document.getElementById("demoBtn").addEventListener("click", () => {
  people = ["Arjun", "Priya", "Karthik"];
  expenses = [
    { title: "Hotel Stay", amount: 4500, paidBy: "Arjun", splitBetween: ["Arjun", "Priya", "Karthik"] },
    { title: "Cab & Fuel", amount: 1800, paidBy: "Priya", splitBetween: ["Arjun", "Priya", "Karthik"] },
    { title: "Dinner", amount: 1200, paidBy: "Karthik", splitBetween: ["Priya", "Karthik"] }
  ];
  saveAndRender();
});

document.getElementById("clearBtn").addEventListener("click", () => {
  people = [];
  expenses = [];
  saveAndRender();
});

document.getElementById("copyBtn").addEventListener("click", () => {
  const lines = Array.from(settlementList.querySelectorAll("li")).map((li) => li.textContent);
  navigator.clipboard.writeText("Trip Settlement:\n" + lines.join("\n"));
  alert("Settlement summary copied to clipboard!");
});

saveAndRender();
