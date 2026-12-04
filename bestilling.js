const params = new URLSearchParams(window.location.search);
const chocolate = params.get("chocolate") || "Melkesjokolade";
const toppings = params.get("toppings") || "Uten topping";
const image = params.get("image");
const imagePosition = params.get("imagePosition") || "på baksiden";
const price = params.get("price") || "179 kr";
const plateName = params.get("name") || "";
const packaging = params.get("packaging") || "standard";
const allergens = params.get("allergens") || "Melk, Soya";

const packagingLabels = { standard: "Standardemballasje", gave: "Gaveinnpakning", premium: "Premium gaveeske" };

document.querySelector("#order-design").textContent = `${chocolate} · ${toppings}`;
document.querySelector("#order-details").textContent =
  `${plateName ? `Navn: ${plateName} · ` : ""}${packagingLabels[packaging]}`;
document.querySelector("#order-allergens").textContent = `Allergener i hele platen: ${allergens}`;
const allergenNote = params.get("allergenNote");
if (allergenNote) document.querySelector("#order-allergen-note").textContent = allergenNote;
document.querySelector("#order-price").textContent = price;
const breakdown = params.get("breakdown");
if (breakdown) {
  const priceBreakdown = document.querySelector("#order-price-breakdown");
  priceBreakdown.textContent = breakdown;
  priceBreakdown.hidden = false;
}
const greeting = params.get("greeting");
if (greeting) {
  const greetingSummary = document.querySelector("#order-greeting");
  greetingSummary.textContent = `Hilsen på forsiden: «${greeting}»`;
  greetingSummary.hidden = false;
}
if (image) {
  const imageSummary = document.querySelector("#order-image");
  imageSummary.textContent = `${image} ${imagePosition}`;
  imageSummary.hidden = false;
}

const fulfillment = document.querySelector("#fulfillment");
const deliveryFields = document.querySelector("#delivery-fields");
const orderNote = document.querySelector("#order-note");

function updateDeliveryFields() {
  const delivery = fulfillment.value === "Levering";
  deliveryFields.hidden = !delivery;
  deliveryFields.disabled = !delivery;
  orderNote.placeholder = delivery ? "For eksempel portkode eller hvor pakken kan settes" : "For eksempel ønsket hentetid";
}

fulfillment.addEventListener("change", updateDeliveryFields);
updateDeliveryFields();

function restoreOrderPlate(snapshot) {
  const image = typeof snapshot.image === "string" && snapshot.image.startsWith("data:image/png;base64,");
  const element = document.createElement(image ? "img" : snapshot.inline ? "span" : "div");
  element.className = snapshot.className;
  if (snapshot.style) element.style.cssText = snapshot.style;
  if (image) {
    element.src = snapshot.image;
    element.alt = "";
  } else {
    element.textContent = snapshot.text || "";
    element.append(...snapshot.children.map(restoreOrderPlate));
  }
  return element;
}

// Viser platen fra designeren: én eller to sider (forside med bilde/hilsen, bakside med topping)
try {
  const preview = JSON.parse(sessionStorage.getItem("chocolate-order-preview"));
  if (preview?.query === params.toString() && Array.isArray(preview.sides) && preview.sides.length) {
    const stages = preview.sides.map((side) => {
      const plate = restoreOrderPlate(side.plate);
      Object.assign(plate.dataset, side.appearance);
      plate.setAttribute("role", "img");
      plate.setAttribute("aria-label", side.label);
      const label = document.createElement("p");
      label.className = "flip-hint";
      label.textContent = side.label;
      const stage = document.createElement("div");
      stage.className = "preview-stage order-page__plate";
      stage.append(label, plate);
      return stage;
    });
    const plates = document.querySelector("#order-plates");
    plates.replaceChildren(...stages);
    plates.classList.toggle("order-plates--two", stages.length > 1);
    plates.hidden = false;
  }
} catch {
  // Bestillingen virker også uten forhåndsvisning hvis nettleserlagring er blokkert.
}

document.querySelector("#order-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const name = formData.get("name").trim().replace(/(^|[\s-])(\p{L})/gu,
    (_, separator, initial) => separator + initial.toLocaleUpperCase("nb-NO"));
  document.querySelector("#confirmation-name").textContent = name;
  document.querySelector("#confirmation-details").textContent =
    `${formData.get("fulfillment")} · ${price} · ${formData.get("payment")} (demo)`;
  if (formData.get("fulfillment") === "Levering") {
    const deliverySummary = document.querySelector("#confirmation-delivery");
    deliverySummary.textContent = `Leveringsadresse: ${formData.get("address")}, ${formData.get("postcode")} ${formData.get("city")}`;
    deliverySummary.hidden = false;
  }
  event.currentTarget.hidden = true;
  document.querySelector("#order-confirmation").hidden = false;
  document.querySelector("#order-page-title").textContent = "Demo-bestilling bekreftet";
  document.querySelector(".order-page__intro").textContent = "Her er en oppsummering av bestillingen din.";
});
