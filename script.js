"use strict";

const STORAGE_KEY = "churchVolunteerSignups";

const opportunities = [
  { id: "sunday-greeter", event: "Sunday Service", role: "Greeter", date: "August 16, 2026", capacity: 3 },
  { id: "sunday-usher", event: "Sunday Service", role: "Usher", date: "August 16, 2026", capacity: 4 },
  { id: "youth-setup", event: "Youth Night", role: "Setup Helper", date: "August 21, 2026", capacity: 3 },
  { id: "dinner-server", event: "Community Dinner", role: "Food Server", date: "August 22, 2026", capacity: 5 },
  { id: "church-cleanup", event: "Church Cleanup", role: "Cleanup Volunteer", date: "August 29, 2026", capacity: 6 }
];

let registrations = loadRegistrations();

function emptyRegistrations() {
  return Object.fromEntries(opportunities.map((opportunity) => [opportunity.id, []]));
}

function loadRegistrations() {
  const empty = emptyRegistrations();

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      return empty;
    }

    opportunities.forEach((opportunity) => {
      if (Array.isArray(saved[opportunity.id])) {
        empty[opportunity.id] = saved[opportunity.id]
          .filter((name) => typeof name === "string" && name.trim())
          .slice(0, opportunity.capacity);
      }
    });
  } catch (error) {
    console.warn("Saved registrations could not be loaded.", error);
  }

  return empty;
}

function saveRegistrations() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(registrations));
}

function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function renderOpportunities() {
  const list = document.querySelector("#opportunity-list");
  list.replaceChildren();

  opportunities.forEach((opportunity) => {
    const volunteers = registrations[opportunity.id];
    const remaining = opportunity.capacity - volunteers.length;
    const isFull = remaining === 0;

    const card = document.createElement("article");
    card.className = "opportunity-card";

    const top = document.createElement("div");
    top.className = "card-top";

    const eventDetails = document.createElement("div");
    eventDetails.append(
      createTextElement("h3", "event-name", opportunity.event),
      createTextElement("p", "event-date", opportunity.date)
    );

    const spots = createTextElement(
      "span",
      `spots${isFull ? " full" : ""}`,
      isFull ? "Full" : `${remaining} ${remaining === 1 ? "spot" : "spots"} remaining`
    );

    top.append(eventDetails, spots);

    const volunteerSection = document.createElement("div");
    volunteerSection.className = "volunteers";
    volunteerSection.append(createTextElement("h4", "", "Volunteers signed up"));

    if (volunteers.length === 0) {
      volunteerSection.append(createTextElement("p", "no-volunteers", "No volunteers yet."));
    } else {
      const volunteerList = document.createElement("ul");
      volunteerList.className = "volunteer-list";
      volunteers.forEach((name) => {
        volunteerList.append(createTextElement("li", "", name));
      });
      volunteerSection.append(volunteerList);
    }

    const signupButton = createTextElement("button", "signup-button", isFull ? "Full" : "Sign Up");
    signupButton.type = "button";
    signupButton.disabled = isFull;
    signupButton.addEventListener("click", () => signUp(opportunity.id));

    card.append(
      top,
      createTextElement("p", "role-label", "Volunteer role"),
      createTextElement("p", "role-name", opportunity.role),
      volunteerSection,
      signupButton
    );

    list.append(card);
  });
}

function signUp(opportunityId) {
  const opportunity = opportunities.find((item) => item.id === opportunityId);
  const volunteers = registrations[opportunityId];

  if (!opportunity || volunteers.length >= opportunity.capacity) {
    renderOpportunities();
    return;
  }

  const enteredName = window.prompt(`Enter your name to volunteer as ${opportunity.role}:`);

  if (enteredName === null) {
    return;
  }

  const name = enteredName.trim();

  if (!name) {
    window.alert("Please enter your name to sign up.");
    return;
  }

  volunteers.push(name);
  saveRegistrations();
  renderOpportunities();
}

document.querySelector("#clear-data").addEventListener("click", () => {
  const shouldClear = window.confirm("Clear all volunteer registrations and restore every available spot?");

  if (shouldClear) {
    localStorage.removeItem(STORAGE_KEY);
    registrations = emptyRegistrations();
    renderOpportunities();
  }
});

renderOpportunities();
