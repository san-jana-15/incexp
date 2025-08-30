// script.js

// DOM Elements
const form = document.getElementById("entry-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const entriesList = document.getElementById("entries-list");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const balanceEl = document.getElementById("balance");
const submitBtn = document.getElementById("submit-btn");
const resetBtn = document.getElementById("reset-btn");

// Data store
let entries = [];
let editingId = null;
const STORAGE_KEY = "income-expense-entries";

// Load from localStorage
function loadEntries() {
  const data = localStorage.getItem(STORAGE_KEY);
  entries = data ? JSON.parse(data) : [];
}

// Save to localStorage
function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// Format currency
function formatCurrency(num) {
  return "₹" + Number(num).toFixed(2);
}

// Update totals
function updateSummary() {
  const income = entries
    .filter(e => e.type === "income")
    .reduce((sum, e) => sum + e.amount, 0);

  const expense = entries
    .filter(e => e.type === "expense")
    .reduce((sum, e) => sum + e.amount, 0);

  const balance = income - expense;

  totalIncomeEl.textContent = formatCurrency(income);
  totalExpenseEl.textContent = formatCurrency(expense);
  balanceEl.textContent = formatCurrency(balance);
  balanceEl.style.color = balance < 0 ? "red" : "green";
}

// Render entries
function renderEntries() {
  entriesList.innerHTML = "";

  const filter = document.querySelector("input[name='filter']:checked").value;
  const filteredEntries =
    filter === "all" ? entries : entries.filter(e => e.type === filter);

  if (filteredEntries.length === 0) {
    entriesList.innerHTML = "<li>No entries yet.</li>";
    return;
  }

  filteredEntries.forEach(entry => {
    const li = document.createElement("li");

    li.innerHTML = `
      <div class="entry-left">
        <span class="type-badge ${entry.type === "income" ? "type-income" : "type-expense"}">
          ${entry.type.toUpperCase()}
        </span>
        <span class="entry-desc">${entry.description}</span>
      </div>
      <div class="entry-right">
        <span class="entry-amt">${formatCurrency(entry.amount)}</span>
        <div class="entry-actions">
          <button class="edit">Edit</button>
          <button class="del">Delete</button>
        </div>
      </div>
    `;

    // Edit
    li.querySelector(".edit").addEventListener("click", () => {
      editingId = entry.id;
      document.querySelector(`input[name="type"][value="${entry.type}"]`).checked = true;
      descriptionInput.value = entry.description;
      amountInput.value = entry.amount;
      submitBtn.textContent = "Update Entry";
    });

    // Delete
    li.querySelector(".del").addEventListener("click", () => {
      entries = entries.filter(e => e.id !== entry.id);
      saveEntries();
      updateSummary();
      renderEntries();
    });

    entriesList.appendChild(li);
  });
}

// Reset form
function resetForm() {
  form.reset();
  editingId = null;
  submitBtn.textContent = "Add Entry";
}

// Handle form submit
form.addEventListener("submit", e => {
  e.preventDefault();

  const type = document.querySelector("input[name='type']:checked").value;
  const description = descriptionInput.value.trim();
  const amount = parseFloat(amountInput.value);

  if (!description || isNaN(amount) || amount <= 0) {
    alert("Please enter a valid description and a positive amount.");
    return;
  }

  if (editingId) {
    // Update entry
    const entry = entries.find(e => e.id === editingId);
    if (entry) {
      entry.type = type;
      entry.description = description;
      entry.amount = amount;
    }
  } else {
    // Add new entry
    entries.push({
      id: Date.now().toString(),
      type,
      description,
      amount
    });
  }

  saveEntries();
  updateSummary();
  renderEntries();
  resetForm();
});

// Reset button
resetBtn.addEventListener("click", resetForm);

// Filter change
document.querySelectorAll("input[name='filter']").forEach(radio => {
  radio.addEventListener("change", renderEntries);
});

// Initialize
loadEntries();
updateSummary();
renderEntries();
