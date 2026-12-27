const statusEl = document.getElementById("status");
const listEl = document.getElementById("list");

async function loadHostels() {
  const response = await fetch("/api/hostels");
  if (!response.ok) {
    throw new Error("Could not load hostels");
  }
  const hostels = await response.json();
  statusEl.textContent = `${hostels.length} verified hostels`;
  listEl.innerHTML = hostels
    .map(
      (hostel) => `
        <article class="card">
          <span class="badge">Verified</span>
          <h2>${hostel.name}</h2>
          <p class="meta">${hostel.area} · ${hostel.university}</p>
          <p class="meta">${hostel.gender_policy}</p>
          <p class="rent">PKR ${hostel.monthly_rent.toLocaleString()} / month</p>
        </article>
      `
    )
    .join("");
}

loadHostels().catch(() => {
  statusEl.textContent = "Hostels could not be loaded.";
});
