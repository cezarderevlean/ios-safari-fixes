// Demo content only. The Safari fixes are in ios-safari.js.

const places = [
  ["dolomites", "mountains", "Dolomites, Italy", "A morning at Lago di Braies", "Start beside the wooden boathouse before the first boats go out. Follow the west bank for a clear view of the peaks reflected in the lake."],
  ["alberta", "water", "Alberta, Canada", "Into the turquoise", "Walk past the canoe launch and look for the small coves between the pines. The water shifts from jade to blue as the sun climbs."],
  ["oregon", "land", "Oregon, USA", "Under the forest canopy", "Follow the narrow path between the cedars. Pause where the canopy opens and watch the light move across the ferns."],
  ["skye", "mountains", "Isle of Skye, Scotland", "Where the mist settles", "Watch the clouds roll over the ridge from the lower slopes. Keep a waterproof layer handy even on bright mornings."],
  ["algarve", "water", "Algarve, Portugal", "Last light on the Atlantic", "Check the tide before heading out. Settle above the wet sand and stay for the pink glow after the sun disappears."],
  ["tuscany", "land", "Tuscany, Italy", "Hills of gold", "Take the public lane that winds between the fields. Look back at each bend for a different silhouette against the sky."],
  ["chamonix", "mountains", "Chamonix, France", "A window on the Alps", "The best views open up just beyond the tree line. Bring an extra layer for the exposed stretch above the valley."],
  ["california", "water", "California, USA", "Along the Merced", "Trace the river through the valley floor. Still pools near the bank mirror the tall trees overhead."],
  ["virginia", "land", "Virginia, USA", "Ridges in the haze", "Find a west-facing clearing among the trees. The distant ridges soften into layers of blue at dusk."],
  ["snowdonia", "mountains", "Snowdonia, Wales", "Above the valley", "Leave time for a break at the broad grassy saddle. On clear days you can trace the whole valley from here."],
  ["bali", "water", "Bali, Indonesia", "Following the water", "Follow the marked path along the irrigation channels. Stay on the public walkways to protect the fragile terrace walls."],
  ["nevada", "land", "Nevada, USA", "Open road, red rock", "Stop at a designated turnout before the canyon narrows. Late sunlight brings out bands of rust and ochre in the stone."],
].map(([id, kind, where, title, text]) => ({ id, kind, where, title, text }));

const $ = (selector) => document.querySelector(selector);
const searchDialog = $("#search-dialog");
const placeDialog = $("#place-dialog");
const searchField = $("#search-dialog input");
const results = $("#results");

const photo = ({ id }) => `<img src="images/${id}.jpg" alt="" loading="lazy">`;

function showTab() {
  const tab = $(`.bottom-bar a[href="${location.hash}"]`) ?? $(".bottom-bar a");
  const kind = tab.hash.slice(1);
  $(".bottom-bar [aria-current]")?.removeAttribute("aria-current");
  tab.setAttribute("aria-current", "page");
  $("h1").textContent = tab.textContent;
  $("#feed").innerHTML = places
    .filter((place) => kind === "explore" || place.kind === kind)
    .map((place) => `<button data-id="${place.id}">${photo(place)}<h2>${place.title}</h2><small>${place.where}</small></button>`)
    .join("");
  scrollTo(0, 0);
}

function showResults() {
  const query = searchField.value.trim().toLowerCase();
  results.innerHTML =
    places
      .filter((place) => `${place.where} ${place.title}`.toLowerCase().includes(query))
      .map((place) => `<button data-id="${place.id}">${photo(place)}<span>${place.where}<small>${place.title}</small></span></button>`)
      .join("") || "<p>No places found</p>";
  results.scrollTop = 0;
}

function openPlace(event) {
  const id = event.target.closest("[data-id]")?.dataset.id;
  if (!id) return;
  const place = places.find((place) => place.id === id);
  $("#place-dialog img").src = `images/${id}.jpg`;
  $("#place-dialog h2").textContent = place.title;
  $("#place-dialog small").textContent = place.where;
  $("#place-dialog p").textContent = place.text;
  searchDialog.close();
  placeDialog.showModal();
}

$("#open-search").addEventListener("click", () => {
  searchField.value = "";
  searchDialog.showModal();
  showResults();
});
searchField.addEventListener("input", showResults);
results.addEventListener("click", openPlace);
$("#feed").addEventListener("click", openPlace);

// The Done key closes the keyboard.
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.isComposing && event.target.matches("input")) event.target.blur();
});

window.addEventListener("hashchange", showTab);
showTab();
