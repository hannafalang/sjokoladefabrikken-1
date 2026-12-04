const chocolates = {
  milk: { name: "Melkesjokolade", colors: ["#a9562c", "#732c0a", "#9f4d23"] },
  dark: { name: "Mørk sjokolade", colors: ["#803f1d", "#542104", "#783716"] },
  white: { name: "Hvit sjokolade", colors: ["#f8ebc3", "#b79865", "#fff5d0"] },
  pink: { name: "Rosa sjokolade", colors: ["#f19cab", "#a23f4c", "#ffb0bd"] },
};

const greetingFonts = {
  classic: '700 100px Arial, sans-serif',
  elegant: 'italic 600 100px "Palatino Linotype", Georgia, serif',
  handwriting: 'italic 600 100px "Segoe Script", "Brush Script MT", cursive',
};

const toppings = [
  { name: "Nonstop", category: "Sjokolade", allergens: ["Melk", "Soya"], paid: true, color: "#cb4b42", shape: "candy" },
  { name: "Seigmenn", category: "Søtt", allergens: [], paid: true, color: "#e5aa54", shape: "gummy" },
  { name: "Salt lakris", category: "Salt", allergens: ["Hvete"], paid: true, color: "#382828", shape: "licorice" },
  { name: "Myk karamell", category: "Søtt", allergens: ["Melk"], paid: true, color: "#aa7047", shape: "caramel" },
  { name: "Bringebærbiter", category: "Fruktig", allergens: [], paid: true, color: "#b7395f", shape: "raspberry" },
  { name: "Havsalt", category: "Salt", allergens: [], paid: true, color: "#f0e5c8", shape: "salt" },
  { name: "Mini-marshmallows", category: "Søtt", allergens: [], paid: true, color: "#e9c2c8", shape: "marshmallow" },
  { name: "Kjeksbiter", category: "Sjokolade", allergens: ["Hvete", "Melk"], paid: true, color: "#ad805c", shape: "cookie" },
  { name: "Salte kringler", category: "Salt", allergens: ["Hvete"], paid: true, color: "#865537", shape: "pretzel" },
  { name: "Surt eple", category: "Syrlig", allergens: [], paid: true, color: "#86a65c", shape: "apple" },
  { name: "Sure jordbær", category: "Syrlig", allergens: [], paid: true, color: "#d85d69", shape: "strawberry" },
  { name: "Sitronbiter", category: "Syrlig", allergens: [], paid: true, color: "#e8d75c", shape: "lemon" },
  { name: "Jordbærbiter", category: "Fruktig", allergens: [], paid: true, color: "#ce6271", shape: "strawberry-piece" },
  { name: "Appelsinskall", category: "Fruktig", allergens: [], paid: true, color: "#e78a3b", shape: "orange" },
  { name: "Krokankrønsj", category: "Sprøtt", allergens: ["Mandler", "Melk"], paid: true, color: "#b1814e", shape: "brittle" },
  { name: "Hasselnøtter", category: "Nøtter", allergens: ["Hasselnøtter"], paid: true, color: "#95643d", shape: "hazelnut" },
  { name: "Marsipanbiter", category: "Nøtter", allergens: ["Mandler"], paid: true, color: "#d4ad83", shape: "marzipan" },
  { name: "Vaniljefudge", category: "Søtt", allergens: ["Melk"], paid: true, color: "#e5cba1", shape: "fudge" },
  { name: "Surt colagodteri", category: "Syrlig", allergens: [], paid: true, color: "#6e4850", shape: "cola" },
  { name: "Chiliflak", category: "Sterkt", allergens: [], paid: true, color: "#ba3c30", shape: "chili" },
  { name: "Salt karamell", category: "Salt", allergens: ["Melk"], paid: true, color: "#bd8151", shape: "salted-caramel" },
];

const state = {
  chocolate: "milk",
  selectedToppings: new Set(),
  filter: "Alle",
  query: "",
  shape: "rektangel",
  plateName: "",
  occasion: "",
  packaging: "standard",
  allergenFilter: { excluded: [], severe: false },
  imageUrl: null,
  imageMode: "",
  imageProcessing: false,
  sourceFile: null,
  imageJob: 0,
  focusX: 0.5,
  focusY: 0.5,
  backgroundSoftness: 0.8,
  ownsImageUrl: false,
  demoImageName: "",
  previewBack: true,
  decoration: "none",
  text: "",
  font: "classic",
};

const $ = (selector) => document.querySelector(selector);
const toppingGrid = $("#topping-options");
let toastTimeout;
let shareImageUrl;
let shareImageFile;

const allergenOptions = [
  { id: "gluten", name: "Glutenholdige kornslag", matches: ["Hvete", "Gluten"] },
  { id: "milk", name: "Melk", matches: ["Melk"] },
  { id: "eggs", name: "Egg", matches: ["Egg"] },
  { id: "soy", name: "Soya", matches: ["Soya"] },
  { id: "peanuts", name: "Peanøtter", matches: ["Peanøtter"] },
  { id: "tree-nuts", name: "Nøtter", matches: ["Nøtter", "Mandler", "Hasselnøtter"] },
  { id: "sesame", name: "Sesam", matches: ["Sesam"] },
];

function createToppingShape(topping, preview = false) {
  const shape = document.createElement("span");
  shape.className = `topping-shape topping-shape--${topping.shape}${preview ? " topping-shape--preview" : ""}`;
  shape.style.setProperty("--topping-color", topping.color);
  shape.setAttribute("aria-hidden", "true");
  const piece = document.createElement("span");
  piece.className = "topping-shape__piece";
  shape.append(piece);
  return shape;
}

function renderToppings() {
  const query = state.query.trim().toLocaleLowerCase("nb");
  const visible = toppings.filter((topping) => {
    const matchesFilter = state.filter === "Alle" || topping.category === state.filter;
    const matchesQuery = !query || topping.name.toLocaleLowerCase("nb").includes(query);
    return matchesFilter && matchesQuery;
  });

  toppingGrid.replaceChildren(...visible.map((topping) => {
    const selected = state.selectedToppings.has(topping.name);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `topping-option${selected ? " selected" : ""}`;
    button.setAttribute("aria-pressed", String(selected));
    button.disabled = !selected && (state.selectedToppings.size >= 6 || !toppingAllowedByFilter(topping));

    const name = document.createElement("span");
    name.className = "topping-name";
    name.textContent = topping.name;

    const note = document.createElement("span");
    note.className = "topping-note";
    note.textContent = topping.paid ? "+ 9 kr" : "Inkludert";
    const allergens = document.createElement("span");
    allergens.className = "product-allergens";
    allergens.textContent = !topping.allergens
      ? "Allergener ikke oppgitt"
      : topping.allergens.length ? `Inneholder: ${topping.allergens.join(", ")}` : "Ingen allergener";
    const blockedByFilter = !selected && !toppingAllowedByFilter(topping);
    button.classList.toggle("blocked-by-filter", blockedByFilter);
    if (blockedByFilter) allergens.textContent += " · skjult av filteret";

    button.append(createToppingShape(topping), name, allergens, note);
    button.addEventListener("click", () => toggleTopping(topping.name));
    return button;
  }));
  $("#topping-results").textContent = query
    ? visible.length ? `${visible.length} treff. Trykk på en topping for å velge den.` : "Ingen treff. Prøv et annet søkeord eller velg Alle."
    : "";
  updateSelection();
}

function toggleTopping(name) {
  if (state.selectedToppings.has(name)) {
    state.selectedToppings.delete(name);
  } else if (state.selectedToppings.size < 6) {
    state.selectedToppings.add(name);
    state.previewBack = true;
  } else {
    showToast("Du kan velge opptil 6 typer topping.");
    return;
  }
  renderToppings();
  updatePreview();
}

function updateSelection() {
  const selected = [...state.selectedToppings];
  $("#selection-count").textContent = `${selected.length} av 6 valgt${selected.length ? ` · ${selected.join(", ")}` : ""}`;
}

function getAllergens() {
  const selected = toppings.filter((topping) => state.selectedToppings.has(topping.name));
  const allergens = new Set(["Melk", "Soya"]);
  selected.forEach((topping) => (topping.allergens || []).forEach((allergen) => allergens.add(allergen)));
  return [...allergens].sort((a, b) => a.localeCompare(b, "nb"));
}

function toppingAllowedByFilter(topping) {
  if (state.allergenFilter.severe) return false;
  if (!state.allergenFilter.excluded.length) return true;
  if (!topping.allergens) return false;
  return !state.allergenFilter.excluded.some((allergenId) => {
    const allergen = allergenOptions.find((option) => option.id === allergenId);
    return allergen?.matches.some((name) => (topping.allergens || []).includes(name));
  });
}

function renderAllergenOptions() {
  $("#allergen-options").replaceChildren(...allergenOptions.map((allergen) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = allergen.id;
    input.checked = state.allergenFilter.excluded.includes(allergen.id);
    input.addEventListener("change", readAllergenFilter);
    const text = document.createElement("span");
    text.textContent = allergen.name;
    label.append(input, text);
    return label;
  }));
  $("#severe-allergy").checked = state.allergenFilter.severe;
  const blocked = orderBlockedReason();
  const status = $("#allergen-filter-status");
  status.textContent = blocked || (state.allergenFilter.excluded.length
    ? "Filteret er på. Toppinger med disse allergenene kan ikke velges."
    : "Ingen allergener er valgt. Alle sjokoladene inneholder melk og soya.");
  status.classList.toggle("allergen-status--warning", Boolean(blocked));
}

/* Alle sjokoladene i prototypen inneholder melk og soya (eksempeldata).
   Hvis kunden må unngå dem, eller har alvorlig allergi, må kunden snakke med fabrikken før bestilling. */
const BASE_ALLERGEN_IDS = ["milk", "soy"];
function orderBlockedReason() {
  if (state.allergenFilter.severe) {
    return "Ved alvorlig allergi kan vi ikke garantere innholdet. Kontakt Sjokoladefabrikken før du bestiller.";
  }
  const base = allergenOptions.filter((option) => BASE_ALLERGEN_IDS.includes(option.id)
    && state.allergenFilter.excluded.includes(option.id)).map((option) => option.name.toLocaleLowerCase("nb"));
  return base.length
    ? `Alle sjokoladene inneholder ${new Intl.ListFormat("nb").format(base)}. Kontakt Sjokoladefabrikken før du bestiller.`
    : "";
}

function readAllergenFilter() {
  state.allergenFilter = {
    excluded: [...document.querySelectorAll("#allergen-options input:checked")].map((input) => input.value),
    severe: $("#severe-allergy").checked,
  };
  // Valgte toppinger som ikke passer med filteret, fjernes fra platen med en gang
  const removed = toppings.filter((topping) => state.selectedToppings.has(topping.name) && !toppingAllowedByFilter(topping));
  removed.forEach((topping) => state.selectedToppings.delete(topping.name));
  if (removed.length) {
    showToast(`Fjernet fra platen på grunn av allergenfilteret: ${removed.map((topping) => topping.name).join(", ")}.`);
  }
  renderAllergenOptions();
  renderToppings();
  updatePreview();
}

function updatePackagingPreview() {
  const labels = {
    standard: "Standardemballasje",
    gave: "Gaveinnpakning",
    premium: "Premium gaveeske",
  };
  const preview = $("#selected-packaging");
  preview.dataset.packaging = state.packaging;
  $("#selected-packaging-text").textContent = labels[state.packaging];
  document.querySelectorAll(".packaging-option").forEach((option) => {
    option.classList.toggle("selected", option.dataset.packaging === state.packaging);
  });
}

function updatePreview() {
  const chocolate = chocolates[state.chocolate];
  const [light, dark, piece] = chocolate.colors;
  const bar = $("#chocolate-bar");
  const hasDesign = Boolean(state.imageUrl) || (state.decoration === "text" && state.text.trim());
  const hasToppings = state.selectedToppings.size > 0;
  const hasPlateArtwork = Boolean(state.imageUrl && state.imageMode === "plate");
  bar.dataset.shape = state.shape;
  bar.dataset.artwork = String(hasPlateArtwork);
  bar.style.setProperty("--bar-light", light);
  bar.style.setProperty("--bar-dark", dark);
  bar.style.setProperty("--piece-light", light);
  bar.style.setProperty("--piece-dark", piece);
  bar.classList.toggle("is-flipped", state.previewBack);
  bar.setAttribute("aria-label", `${chocolate.name}plate i ${state.shape}form, ${state.previewBack ? "bakside" : "forside"}`);
  $(".chocolate-face--front").setAttribute("aria-hidden", String(state.previewBack));
  $(".chocolate-face--back").setAttribute("aria-hidden", String(!state.previewBack));
  $("#flip-hint").textContent = `${chocolate.name} · ${state.previewBack ? "Bakside" : "Forside"}`;
  $("#flip-chocolate").hidden = !(hasDesign || hasToppings);
  $("#flip-chocolate").textContent = state.previewBack ? "↻ Vis forsiden" : "↻ Vis baksiden";
  const showGreeting = state.decoration === "text" && Boolean(state.text.trim()) && !state.previewBack;
  bar.dataset.textDecoration = String(showGreeting);
  const barName = $("#bar-name");
  const showBarName = Boolean(state.plateName) && !state.previewBack;
  barName.hidden = !showBarName;
  barName.textContent = state.plateName;
  const backImage = state.imageMode === "back" ? state.imageUrl : null;
  bar.dataset.backArtwork = String(Boolean(backImage));
  $("#bar-image").hidden = !backImage;
  if (backImage) {
    if ($("#bar-image").src !== backImage) $("#bar-image").src = backImage;
  } else if (state.imageMode !== "plate") {
    if (typeof $("#bar-image").removeAttribute === "function") $("#bar-image").removeAttribute("src");
  }
  $("#bar-image").alt = backImage ? `${state.demoImageName} på baksiden av ${chocolate.name.toLocaleLowerCase("nb")}` : "";
  $("#preview-chocolate").textContent = chocolate.name;
  const selected = toppings.filter((topping) => state.selectedToppings.has(topping.name));
  $("#preview-toppings").textContent = selected.length
    ? `${selected.length} ${selected.length === 1 ? "type" : "typer"} topping · ${selected.map((topping) => topping.name).join(", ")}`
    : "Uten topping";
  $("#topping-quantity-note").hidden = !selected.length;

  const pieces = selected.length ? toppingLayout(selected.length).map((spot, index) => {
    const piece = createToppingShape(selected[spot.toppingIndex], true);
    piece.style.left = `${spot.x * 100}%`;
    piece.style.top = `${spot.y * 100}%`;
    piece.style.setProperty("--piece-rotation", `${index * 37 % 360}deg`);
    piece.style.setProperty("--preview-piece-scale", String(spot.scale));
    return piece;
  }) : [];
  $("#bar-toppings").replaceChildren(...pieces);
  const relief = $("#bar-relief");
  try {
    renderRelief();
  } catch {
    relief.hidden = true;
  }
  const artwork = $("#bar-artwork");
  artwork.hidden = !(hasPlateArtwork && !state.previewBack && !state.imageProcessing && relief.hidden);
  if (!artwork.hidden) {
    artwork.src = state.imageUrl;
    artwork.alt = state.demoImageName;
  } else {
    artwork.removeAttribute?.("src");
  }

  const paidToppings = selected.filter((topping) => topping.paid).length;
  const imageFee = state.imageUrl ? 29 : 0;
  const shapeFee = state.shape === "rektangel" ? 0 : 19;
  const packagingFee = state.packaging === "gave" ? 39 : state.packaging === "premium" ? 79 : 0;
  const total = 179 + paidToppings * 9 + imageFee + shapeFee + packagingFee;
  $("#stage-price").textContent = `${total} kr`;
  if (lastTotal !== null && total !== lastTotal) showPriceChange(total - lastTotal);
  lastTotal = total;
  $("#price-breakdown").textContent = ["Plate 179 kr", paidToppings && `topping +${paidToppings * 9} kr`,
    imageFee && `bilde +${imageFee} kr`, shapeFee && `form +${shapeFee} kr`,
    packagingFee && `emballasje +${packagingFee} kr`].filter(Boolean).join(" · ");
  $("#preview-allergens").textContent = `Allergener i hele platen: ${getAllergens().join(", ")}`;
  $("#stage-allergens").textContent = `Inneholder: ${getAllergens().join(", ")}`;
  const unverified = selected.filter((topping) => !topping.allergens).map((topping) => topping.name);
  $("#preview-allergen-note").textContent = unverified.length
    ? `Allergenopplysninger mangler for ${unverified.join(", ")}. Avklar ingredienser og spor med leverandøren.`
    : "Foreløpige opplysninger. Avklar ingredienser og spor med leverandøren.";
  $("#order-button").classList.toggle("is-blocked", Boolean(orderBlockedReason()));
  updatePackagingPreview();
}

let lastTotal = null;
let priceChangeTimeout;
function showPriceChange(difference) {
  const badge = $("#stage-price-change");
  badge.textContent = `${difference > 0 ? "+" : "−"}${Math.abs(difference)} kr`;
  badge.classList.remove("is-visible");
  void badge.offsetWidth;
  badge.classList.add("is-visible");
  window.clearTimeout(priceChangeTimeout);
  priceChangeTimeout = window.setTimeout(() => badge.classList.remove("is-visible"), 1400);
}

function releaseUploadedImage() {
  if (state.ownsImageUrl && state.imageUrl) URL.revokeObjectURL(state.imageUrl);
}

let previewDatabase;

async function accessSavedPreview(mode, file) {
  if (!globalThis.indexedDB) return;
  previewDatabase ??= new Promise((resolve, reject) => {
    const request = indexedDB.open("sjokoladefabrikken-preview", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("preview");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    const database = await previewDatabase;
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction("preview", mode);
      const store = transaction.objectStore("preview");
      const request = mode === "readonly" ? store.get("image")
        : file ? store.put(file, "image") : store.delete("image");
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } catch {
    // The live preview still works when browser storage is unavailable.
  }
}

function buildTextRelief(pixels, w, h) {
  const height=3.5*1.94/160;
  const tones=new Float32Array(w*h);
  const mask=new Float32Array(w*h);
  const distance=new Float32Array(w*h);
  for(let i=0;i<w*h;i++) {
    mask[i]=pixels[i*4+3]/255;
    distance[i]=mask[i]>0.05 ? w+h : 0;
    tones[i]=1;
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const i=y*w+x;
    if(x>0) distance[i]=Math.min(distance[i],distance[i-1]+1);
    if(y>0) distance[i]=Math.min(distance[i],distance[i-w]+1);
  }
  for(let y=h-1;y>=0;y--) for(let x=w-1;x>=0;x--) {
    const i=y*w+x;
    if(x<w-1) distance[i]=Math.min(distance[i],distance[i+1]+1);
    if(y<h-1) distance[i]=Math.min(distance[i],distance[i+w]+1);
  }
  const heights=new Float32Array(w*h);
  for(let i=0;i<w*h;i++) {
    const edge=Math.min(1,distance[i]/2);
    const bevel=edge*edge*(3-2*edge);
    heights[i]=height*mask[i]*bevel;
  }
  return {heights,tones};
}

function buildImageRelief(pixels, w, h, settings) {
  const tones=new Float32Array(w*h);
  const alpha=new Float32Array(w*h);
  const histogram=new Uint32Array(256);
  for(let i=0;i<w*h;i++) {
    alpha[i]=pixels[i*4+3]/255;
    tones[i]=(pixels[i*4]*0.2126+pixels[i*4+1]*0.7152+pixels[i*4+2]*0.0722)/255;
    if(alpha[i]>0.5) histogram[Math.round(tones[i]*255)]++;
  }
  const count=histogram.reduce((a,b)=>a+b,0);
  const percentile=(fraction)=>{
    let sum=0;
    for(let i=0;i<256;i++) {
      sum+=histogram[i];
      if(sum>count*fraction) return i/255;
    }
    return 1;
  };
  const low=percentile(0.02), range=Math.max(0.15,percentile(0.98)-low);
  let softened=tones.slice();
  {
    const stride=w+1;
    const sums=new Float64Array((w+1)*(h+1));
    const weights=new Float64Array(sums.length);
    for(let y=0;y<h;y++) {
      let rowSum=0,rowWeight=0;
      for(let x=0;x<w;x++) {
        const i=y*w+x,p=(y+1)*stride+x+1;
        rowSum+=tones[i]*alpha[i];rowWeight+=alpha[i];
        sums[p]=sums[p-stride]+rowSum;
        weights[p]=weights[p-stride]+rowWeight;
      }
    }
    const average=(x,y,radius)=>{
      const x0=Math.max(0,x-radius),x1=Math.min(w,x+radius+1);
      const y0=Math.max(0,y-radius),y1=Math.min(h,y+radius+1);
      const a=y0*stride+x0,b=y0*stride+x1,c=y1*stride+x0,d=y1*stride+x1;
      const weight=weights[d]-weights[b]-weights[c]+weights[a];
      return weight>0?(sums[d]-sums[b]-sums[c]+sums[a])/weight:0;
    };
    for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
      const dx=(x/w-settings.focusX)/0.3,dy=(y/h-settings.focusY)/0.4;
      const focus=Math.exp(-(dx*dx+dy*dy)*1.5);
      const blend=settings.backgroundSoftness*(1-focus);
      softened[y*w+x]=average(x,y,1)*(1-blend)+average(x,y,8)*blend;
    }
  }
  const distance=new Float32Array(w*h);
  for(let i=0;i<w*h;i++) distance[i]=alpha[i]>0.12?w+h:0;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const i=y*w+x;
    if(x>0) distance[i]=Math.min(distance[i],distance[i-1]+1);
    if(y>0) distance[i]=Math.min(distance[i],distance[i-w]+1);
  }
  for(let y=h-1;y>=0;y--) for(let x=w-1;x>=0;x--) {
    const i=y*w+x;
    if(x<w-1) distance[i]=Math.min(distance[i],distance[i+1]+1);
    if(y<h-1) distance[i]=Math.min(distance[i],distance[i+w]+1);
  }
  const mmToPreview=1.94/160;
  const ramp=(value,start,end)=>{
    const t=Math.max(0,Math.min(1,(value-start)/(end-start)));
    return t*t*(3-2*t);
  };
  const blendWidthPx=Math.max(8,Math.min(w,h)*0.10);
  let heights=new Float32Array(w*h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const i=y*w+x;
    const tone=Math.max(0,Math.min(1,(softened[i]-low)/range));
    tones[i]=tone;
    const toBoundary=Math.min(x,y,w-1-x,h-1-y);
    const edge=Math.min(1,Math.min(distance[i],toBoundary)/blendWidthPx);
    const roundedEdge=edge*edge*edge*(edge*(edge*6-15)+10);
    const buildup=(ramp(tone,0.02,0.42)+ramp(tone,0.28,0.72)+ramp(tone,0.58,0.98))/3;
    heights[i]=alpha[i]>0.12?alpha[i]*roundedEdge*(0.5+buildup*9)*mmToPreview:0;
  }
  const horizontal=new Float32Array(w*h);
  const rounded=new Float32Array(w*h);
  const kernel=[0,1,6,1,0];
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    let sum=0;
    for(let k=-2;k<=2;k++) sum+=heights[y*w+Math.max(0,Math.min(w-1,x+k))]*kernel[k+2];
    horizontal[y*w+x]=sum/8;
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    let sum=0;
    for(let k=-2;k<=2;k++) sum+=horizontal[Math.max(0,Math.min(h-1,y+k))*w+x]*kernel[k+2];
    rounded[y*w+x]=(x===0||y===0||x===w-1||y===h-1)?0:sum/8;
  }
  return {heights:rounded,tones};
}

function renderRelief(previewBack = state.previewBack) {
  const canvas=$("#bar-relief");
  const image=$("#bar-image");
  const isText=state.decoration==="text"&&state.text.trim();
  const isImage=state.decoration==="image"&&state.imageUrl&&!state.imageProcessing&&image.complete&&image.naturalWidth;
  canvas.hidden=previewBack||(!isText&&!isImage);
  if(canvas.hidden)return;
  const gl=canvas.getContext("webgl",{alpha:true,antialias:true});
  if(!gl){canvas.hidden=true;return;}
  if(!canvas.reliefProgram){
    const compile=(type,source)=>{
      const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    };
    const program=gl.createProgram();
    const shaders=[
      compile(gl.VERTEX_SHADER,`attribute vec3 position;attribute vec3 normal;attribute vec2 detail;varying vec3 n;varying vec2 surface;void main(){n=normal;surface=detail;gl_Position=vec4(position.x+position.z*.10,position.y+position.z*.55,-position.z,1.0);}`),
      compile(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 n;varying vec2 surface;uniform vec3 chocolate;void main(){vec3 N=normalize(n);vec3 L=normalize(vec3(-.55,.8,1.4));float diffuse=max(dot(N,L),0.0);float sheen=pow(max(dot(N,normalize(L+vec3(0.0,0.0,1.0))),0.0),24.0);float crest=1.0+clamp(surface.y,0.0,.12);float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 material=chocolate*(.40+.60*diffuse)*crest*(.994+grain*.012);gl_FragColor=vec4(material+vec3(.085,.071,.055)*sheen,1.0);}`)
    ];
    shaders.forEach(shader=>gl.attachShader(program,shader));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    shaders.forEach(shader=>gl.deleteShader(shader));
    canvas.reliefProgram=program;
    canvas.reliefBuffer=gl.createBuffer();
  }
  const reliefKey=isText?`text:${state.font}:${state.text}`:`${state.imageUrl}:${state.focusX}:${state.focusY}:${state.backgroundSoftness}`;
  if(canvas.reliefKey!==reliefKey){
    const w=640,h=360,source=document.createElement("canvas");
    source.width=w;source.height=h;
    const ctx=source.getContext("2d",{willReadFrequently:true});
    let imageWidth=w-8,imageHeight=h-8;
    if(isImage){
      const scale=Math.min(imageWidth/image.naturalWidth,imageHeight/image.naturalHeight);
      imageWidth=image.naturalWidth*scale;imageHeight=image.naturalHeight*scale;
      ctx.drawImage(image,(w-imageWidth)/2,(h-imageHeight)/2,imageWidth,imageHeight);
    }else{
      const font = greetingFonts[state.font] || greetingFonts.classic;
      ctx.fillStyle="white";ctx.textAlign="center";ctx.textBaseline="middle";
      let size=100;
      do{ctx.font=font.replace("100px",`${size--}px`)}while(ctx.measureText(state.text).width>w-18&&size>5);
      ctx.fillText(state.text,w/2,h/2);
    }
    const pixels=ctx.getImageData(0,0,w,h).data;
    const {heights,tones}=isText?buildTextRelief(pixels,w,h):buildImageRelief(pixels,w,h,state);
    const vertices=new Float32Array((w-1)*(h-1)*6*8);
    let vertexOffset=0;
    const emit=(x,y)=>{
      const z=heights[y*w+x];
      const dx=(heights[y*w+Math.min(w-1,x+2)]-heights[y*w+Math.max(0,x-2)])*w/8;
      const dy=(heights[Math.min(h-1,y+2)*w+x]-heights[Math.max(0,y-2)*w+x])*h/8;
      const neighbor=(heights[y*w+Math.max(0,x-2)]+heights[y*w+Math.min(w-1,x+2)]+heights[Math.max(0,y-2)*w+x]+heights[Math.min(h-1,y+2)*w+x])/4;
      const cavity=(z-neighbor)*24;
      vertices.set([x/(w-1)*1.94-.97,.94-y/(h-1)*1.88,z,-dx,dy,1,tones[y*w+x],cavity],vertexOffset);vertexOffset+=8;
    };
    for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){
      if(!heights[y*w+x]&&!heights[y*w+x+1]&&!heights[(y+1)*w+x]&&!heights[(y+1)*w+x+1])continue;
      emit(x,y);emit(x+1,y);emit(x,y+1);emit(x+1,y);emit(x+1,y+1);emit(x,y+1);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,canvas.reliefBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,vertices.subarray(0,vertexOffset),gl.STATIC_DRAW);
    canvas.reliefVertexCount=vertexOffset/8;canvas.reliefKey=reliefKey;
  }
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.useProgram(canvas.reliefProgram);
  gl.bindBuffer(gl.ARRAY_BUFFER,canvas.reliefBuffer);
  for(const [name,offset] of [["position",0],["normal",12],["detail",24]]){
    const location=gl.getAttribLocation(canvas.reliefProgram,name);
    gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,name==="detail"?2:3,gl.FLOAT,false,32,offset);
  }
  const color=chocolates[state.chocolate].colors[0];
  gl.uniform3f(gl.getUniformLocation(canvas.reliefProgram,"chocolate"),...[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255));
  gl.drawArrays(gl.TRIANGLES,0,canvas.reliefVertexCount);
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => { toast.hidden = true; }, 5000);
}

function drawRoundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  if (typeof context.roundRect === "function") {
    context.roundRect(x, y, width, height, radius);
    return;
  }
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function drawChocolateShape(context, x, y, width, height, shape) {
  if (shape === "rektangel") {
    drawRoundedRect(context, x, y, width, height, 30);
    return;
  }

  context.beginPath();
  if (shape === "hjerte") {
    context.moveTo(x + width * 0.5, y + height * 0.94);
    context.bezierCurveTo(x + width * 0.39, y + height * 0.83, x + width * 0.05, y + height * 0.59, x + width * 0.04, y + height * 0.31);
    context.bezierCurveTo(x + width * 0.03, y + height * 0.1, x + width * 0.22, y + height * 0.02, x + width * 0.38, y + height * 0.08);
    context.bezierCurveTo(x + width * 0.44, y + height * 0.1, x + width * 0.48, y + height * 0.15, x + width * 0.5, y + height * 0.21);
    context.bezierCurveTo(x + width * 0.55, y + height * 0.08, x + width * 0.7, y + height * 0.02, x + width * 0.84, y + height * 0.07);
    context.bezierCurveTo(x + width, y + height * 0.13, x + width * 0.98, y + height * 0.35, x + width * 0.92, y + height * 0.5);
    context.bezierCurveTo(x + width * 0.84, y + height * 0.69, x + width * 0.63, y + height * 0.86, x + width * 0.5, y + height * 0.94);
  } else {
    context.moveTo(x + width * 0.5, y + height * 0.96);
    context.bezierCurveTo(x + width * 0.31, y + height * 0.96, x + width * 0.16, y + height * 0.82, x + width * 0.14, y + height * 0.64);
    context.bezierCurveTo(x + width * 0.02, y + height * 0.57, x + width * 0.03, y + height * 0.4, x + width * 0.13, y + height * 0.34);
    context.bezierCurveTo(x + width * 0.07, y + height * 0.22, x + width * 0.14, y + height * 0.07, x + width * 0.27, y + height * 0.07);
    context.bezierCurveTo(x + width * 0.37, y + height * 0.07, x + width * 0.44, y + height * 0.14, x + width * 0.46, y + height * 0.24);
    context.bezierCurveTo(x + width * 0.49, y + height * 0.22, x + width * 0.52, y + height * 0.22, x + width * 0.55, y + height * 0.24);
    context.bezierCurveTo(x + width * 0.58, y + height * 0.14, x + width * 0.66, y + height * 0.07, x + width * 0.76, y + height * 0.07);
    context.bezierCurveTo(x + width * 0.89, y + height * 0.07, x + width * 0.96, y + height * 0.22, x + width * 0.88, y + height * 0.34);
    context.bezierCurveTo(x + width * 0.98, y + height * 0.4, x + width * 0.98, y + height * 0.57, x + width * 0.86, y + height * 0.64);
    context.bezierCurveTo(x + width * 0.84, y + height * 0.82, x + width * 0.69, y + height * 0.96, x + width * 0.5, y + height * 0.96);
  }
  context.closePath();
}

function drawBearFace(context, x, y, width, height) {
  const darkBrown = "#46291f";
  context.fillStyle = "#8b4e27";
  [0.245, 0.755].forEach((position) => {
    context.beginPath();
    context.arc(x + width * position, y + height * 0.225, width * 0.115, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = darkBrown;
    context.beginPath();
    context.arc(x + width * position, y + height * 0.225, width * 0.077, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#8b4e27";
  });

  context.fillStyle = "#090909";
  [0.315, 0.685].forEach((position) => {
    context.beginPath();
    context.arc(x + width * position, y + height * 0.455, width * 0.045, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#fff";
    context.beginPath();
    context.arc(x + width * (position - 0.012), y + height * 0.44, width * 0.012, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#090909";
  });

  context.fillStyle = "#3a251d";
  context.beginPath();
  context.ellipse(x + width * 0.5, y + height * 0.55, width * 0.052, height * 0.047, 0, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.moveTo(x + width * 0.5, y + height * 0.58);
  context.lineTo(x + width * 0.5, y + height * 0.62);
  context.moveTo(x + width * 0.5, y + height * 0.62);
  context.bezierCurveTo(x + width * 0.47, y + height * 0.67, x + width * 0.435, y + height * 0.67, x + width * 0.415, y + height * 0.64);
  context.moveTo(x + width * 0.5, y + height * 0.62);
  context.bezierCurveTo(x + width * 0.53, y + height * 0.67, x + width * 0.565, y + height * 0.67, x + width * 0.585, y + height * 0.64);
  context.lineWidth = Math.max(4, width * 0.009);
  context.lineCap = "round";
  context.stroke();
}

// Bitene fordeles i et rutenett (8 x 4) med litt tilfeldig plassering i hver rute.
// Hver topping får like mange biter, og rekkefølgen stokkes så like biter ikke havner ved siden av hverandre.
// Brukes både i forhåndsvisningen og i delingsbildet. x og y er andeler (0–1) av platen.
function toppingLayout(toppingCount) {
  const columns = 8;
  const rows = 4;
  const order = Array.from({ length: columns * rows }, (_, index) => index % Math.max(toppingCount, 1));
  let seed = 7;
  for (let index = order.length - 1; index > 0; index -= 1) {
    seed = (seed * 9301 + 49297) % 233280;
    const swap = Math.floor((seed / 233280) * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  return order.map((toppingIndex, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const jitterX = ((index * 37) % 11) / 10 - 0.5;
    const jitterY = ((index * 53) % 13) / 12 - 0.5;
    return {
      toppingIndex,
      x: (6 + (column + 0.5 + jitterX * 0.6) * (88 / columns)) / 100,
      y: (8 + (row + 0.5 + jitterY * 0.6) * (84 / rows)) / 100,
      scale: 0.76 + (index * 7 % 11) * 0.035,
    };
  });
}

/* Tegner en topping på canvas i samme form og farge som i forhåndsvisningen (CSS-formene i styles.css).
   Målene er i CSS-piksler for en plate på 440 px, og skaleres med k. */
function drawToppingPiece(context, topping, x, y, k, rotation, scale) {
  const shape = topping.shape;
  const color = topping.color;
  const polygon = (points, width, height) => {
    context.beginPath();
    points.forEach(([px, py], index) => {
      const pointX = (px / 100 - 0.5) * width;
      const pointY = (py / 100 - 0.5) * height;
      if (index) context.lineTo(pointX, pointY); else context.moveTo(pointX, pointY);
    });
    context.closePath();
  };
  const ellipse = (width, height, offsetX = 0, offsetY = 0) => {
    context.beginPath();
    context.ellipse(offsetX, offsetY, width / 2, height / 2, 0, 0, Math.PI * 2);
  };
  const roundRect = (width, height, radius) => {
    context.beginPath();
    context.roundRect(-width / 2, -height / 2, width, height, radius);
  };
  const gradient = (from, to, width, height) => {
    const fill = context.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
    fill.addColorStop(0, from);
    fill.addColorStop(1, to);
    return fill;
  };
  const dot = (dx, dy, radius, fill) => {
    context.beginPath();
    context.arc(dx, dy, radius, 0, Math.PI * 2);
    context.fillStyle = fill;
    context.fill();
  };
  const leaf = (dx, dy, angle) => {
    context.save();
    context.translate(dx, dy);
    context.rotate(angle * Math.PI / 180);
    context.beginPath();
    context.ellipse(0, 0, 4.5, 2.2, 0, 0, Math.PI * 2);
    context.fillStyle = "#547b3b";
    context.fill();
    context.restore();
  };
  const turn = (degrees) => context.rotate(degrees * Math.PI / 180);

  context.save();
  context.translate(x, y);
  context.rotate(rotation * Math.PI / 180);
  context.scale(k * scale, k * scale);
  context.shadowColor = "rgba(60, 24, 13, .35)";
  context.shadowOffsetX = k;
  context.shadowOffsetY = 2 * k;
  context.shadowBlur = k;
  context.strokeStyle = "rgba(67, 39, 29, .22)";
  context.lineWidth = 1;

  switch (shape) {
    case "candy":
      ellipse(20, 20); context.fillStyle = color; context.fill();
      context.shadowColor = "transparent"; dot(-3.5, -4.5, 2.6, "rgba(255,255,255,.55)");
      break;
    case "gummy":
      polygon([[20, 5], [37, 0], [50, 12], [63, 0], [80, 5], [83, 27], [100, 37], [91, 52], [84, 47], [91, 93], [69, 100], [51, 76], [31, 100], [9, 93], [16, 48], [8, 52], [0, 37], [17, 27]], 20, 22);
      context.fillStyle = color; context.fill();
      context.shadowColor = "transparent"; dot(-2.5, -5.5, 1.5, "#522b2b"); dot(3.5, -5.5, 1.5, "#522b2b");
      break;
    case "licorice":
    case "pretzel":
      turn(-35);
      ellipse(shape === "licorice" ? 17 : 16, shape === "licorice" ? 12 : 14);
      context.strokeStyle = color; context.lineWidth = shape === "licorice" ? 5 : 4; context.stroke();
      if (shape === "licorice") {
        context.shadowColor = "transparent";
        context.beginPath(); context.arc(0, 0, 3, Math.PI * 0.2, Math.PI * 1.5);
        context.strokeStyle = "#d1a384"; context.lineWidth = 2; context.stroke();
      }
      break;
    case "caramel":
    case "fudge":
    case "salted-caramel":
      polygon([[12, 2], [88, 0], [100, 16], [96, 87], [82, 100], [7, 94], [0, 79], [4, 18]], 23, 21);
      context.fillStyle = shape === "salted-caramel" ? gradient("#e1b273", color, 23, 21) : color; context.fill();
      if (shape === "salted-caramel") { context.strokeStyle = "#a86e43"; context.stroke(); }
      break;
    case "raspberry":
      [[-5, -3, "#f398a5"], [1.6, -4.8, "#e88294"], [6, -1, "#e88294"], [-1.8, 2, "#d95473"], [4, 4.4, "#c84165"], [-7.6, 3.6, "#c84165"]]
        .forEach(([dx, dy, fill]) => dot(dx, dy, 3.4, fill));
      break;
    case "salt":
      turn(20);
      polygon([[50, 0], [100, 23], [81, 100], [20, 85], [0, 29]], 15, 18);
      context.fillStyle = gradient("#fffdf1", "#d6d0bb", 15, 18); context.fill();
      break;
    case "marshmallow":
      turn(-12);
      roundRect(19, 17, 5);
      context.fillStyle = gradient("#fff7f5", color, 19, 17); context.fill();
      context.strokeStyle = "#d7aeb6"; context.stroke();
      break;
    case "cookie":
    case "marzipan":
      polygon([[12, 0], [91, 7], [100, 83], [76, 100], [3, 88], [0, 18]], 20, 19);
      context.fillStyle = color; context.fill();
      if (shape === "cookie") {
        context.shadowColor = "transparent";
        [[0, 0], [5, 5], [-5, 3], [1, -5]].forEach(([dx, dy]) => dot(dx, dy, 1.5, "#593723"));
      }
      break;
    case "brittle":
      polygon([[0, 8], [61, 0], [100, 31], [79, 100], [25, 85]], 20, 19);
      context.fillStyle = color; context.fill();
      break;
    case "apple":
    case "lemon":
      polygon([[0, 0], [100, 0], [78, 100], [19, 78]], 21, 19);
      if (shape === "apple") {
        context.fillStyle = gradient("#c8d77f", color, 21, 19);
      } else {
        const fill = context.createLinearGradient(-10.5, 0, 10.5, 0);
        fill.addColorStop(0, "#fff2a1"); fill.addColorStop(0.18, "#fff2a1"); fill.addColorStop(0.2, color); fill.addColorStop(1, color);
        context.fillStyle = fill;
      }
      context.fill();
      if (shape === "apple") { context.shadowColor = "transparent"; leaf(3.5, -10, -25); }
      break;
    case "orange":
      turn(-16);
      context.lineWidth = 3;
      context.beginPath(); context.ellipse(0, 0, 9, 7, 0, Math.PI, Math.PI * 2); context.strokeStyle = "#f6b366"; context.stroke();
      context.beginPath(); context.ellipse(0, 0, 9, 7, 0, 0, Math.PI * 0.6); context.strokeStyle = color; context.stroke();
      break;
    case "strawberry":
      turn(8);
      ellipse(19, 22);
      context.fillStyle = gradient("#f17b79", color, 19, 22); context.fill();
      context.strokeStyle = "#a93c4d"; context.stroke();
      context.shadowColor = "transparent";
      [[-3.4, -2.6], [3.6, -0.4], [-1.1, 4.2]].forEach(([dx, dy]) => dot(dx, dy, 1, "#ffd294"));
      leaf(2, -11, -25);
      break;
    case "strawberry-piece":
      turn(-10);
      polygon([[12, 0], [100, 19], [75, 100], [0, 72]], 20, 18);
      context.fillStyle = gradient("#f17b79", color, 20, 18); context.fill();
      context.strokeStyle = "#a93c4d"; context.stroke();
      context.shadowColor = "transparent";
      [[-2.6, -2.7], [3.6, 2.3]].forEach(([dx, dy]) => dot(dx, dy, 1, "#ffd294"));
      break;
    case "hazelnut":
      turn(24);
      ellipse(19, 16);
      context.fillStyle = gradient("#a46c40", color, 19, 16); context.fill();
      context.shadowColor = "transparent"; dot(-3.6, -4, 2.4, "rgba(211,162,116,.8)");
      break;
    case "cola":
      ellipse(20, 18);
      context.fillStyle = color; context.fill();
      context.shadowColor = "transparent"; dot(-3, -3.6, 2, "#a7777b");
      break;
    case "chili":
      turn(-28);
      ellipse(24, 12);
      context.fillStyle = gradient("#ed7860", color, 24, 12); context.fill();
      context.shadowColor = "transparent";
      context.beginPath(); context.ellipse(10, -1, 3, 1.5, -0.6, 0, Math.PI * 2); context.fillStyle = "#527443"; context.fill();
      break;
    default:
      roundRect(23, 21, 5);
      context.fillStyle = color; context.fill();
  }
  context.restore();
}

async function createDesignImage() {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 820;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Kunne ikke lage et bilde av designet.");

  context.fillStyle = "#faefe2";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#361c1b";
  context.font = "700 48px Georgia, serif";
  context.fillText(state.plateName ? `Min sjokoladeplate: «${state.plateName}»` : "Min sjokoladeplate", 80, 90, 1040);
  context.fillStyle = "#6e5d58";
  context.font = "24px Arial, sans-serif";

  const organicShape = state.shape !== "rektangel";
  // Delingsbildet viser forsiden når kunden har lagt til bilde eller hilsen, ellers baksiden med toppingene
  const previewBack = !((state.imageMode === "plate" && state.imageUrl) || (state.decoration === "text" && state.text.trim()));
  const hasFrontImage = state.imageMode === "plate" && state.imageUrl && !previewBack;
  const hasFrontText = state.decoration === "text" && state.text.trim() && !previewBack;
  const barHeight = organicShape ? 560 : 470;
  const barWidth = organicShape ? 570 : barHeight * 1.8; // samme format som platen i forhåndsvisningen
  const barX = (canvas.width - barWidth) / 2;
  const barY = organicShape ? 155 : 190;
  const [light, dark, piece] = chocolates[state.chocolate].colors;
  drawChocolateShape(context, barX, barY, barWidth, barHeight, state.shape);
  const barGradient = context.createLinearGradient(barX, barY, barX + barWidth, barY + barHeight);
  barGradient.addColorStop(0, light);
  barGradient.addColorStop(1, dark);
  context.fillStyle = barGradient;
  context.fill();
  context.strokeStyle = "rgba(76, 43, 32, .48)";
  context.lineWidth = 7;
  context.stroke();

  context.save();
  drawChocolateShape(context, barX, barY, barWidth, barHeight, state.shape);
  context.clip();
  if (hasFrontImage || hasFrontText) {
    const relief = $("#bar-relief");
    // Copy the WebGL canvas in the same frame as the render, before its buffer is cleared.
    try {
      renderRelief(previewBack);
    } catch {
      relief.hidden = true;
    }
    if (!relief.hidden) {
      context.drawImage(relief, barX + barWidth * 0.03, barY + barHeight * 0.03, barWidth * 0.94, barHeight * 0.94);
    } else if (hasFrontImage) {
      const image = $("#bar-image");
      await image.decode();
      const scale = Math.min(barWidth * 0.94 / image.naturalWidth, barHeight * 0.94 / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      context.drawImage(image, barX + (barWidth - width) / 2, barY + (barHeight - height) / 2, width, height);
    }
    if (state.previewBack) relief.hidden = true;
  } else if (previewBack && state.imageUrl && state.imageMode === "back") {
    const image = new Image();
    image.src = state.imageUrl;
    await image.decode();
    context.drawImage(image, barX, barY, barWidth, barHeight);
  } else {
    if (previewBack) {
      const selectedToppings = toppings.filter((topping) => state.selectedToppings.has(topping.name));
      if (selectedToppings.length) toppingLayout(selectedToppings.length).forEach((spot, index) => {
        drawToppingPiece(context, selectedToppings[spot.toppingIndex], barX + spot.x * barWidth, barY + spot.y * barHeight,
          barWidth / 440, index * 37 % 360, spot.scale);
      });
    }

    if (state.shape === "bamse") {
      drawBearFace(context, barX, barY, barWidth, barHeight);
    }

  }
  if (!previewBack && state.plateName) {
    // Navnet står på en lys etikett nederst på platen, som i forhåndsvisningen
    context.font = "700 32px Georgia, serif";
    const labelWidth = Math.min(context.measureText(state.plateName).width + 44, barWidth * 0.84);
    const labelHeight = 50;
    const labelX = barX + (barWidth - labelWidth) / 2;
    const labelY = barY + barHeight * 0.92 - labelHeight;
    context.shadowColor = "rgba(53, 22, 15, .3)";
    context.shadowOffsetY = 3;
    context.shadowBlur = 6;
    context.beginPath();
    context.roundRect(labelX, labelY, labelWidth, labelHeight, labelHeight / 2);
    context.fillStyle = "rgba(255, 248, 238, .92)";
    context.fill();
    context.shadowColor = "transparent";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#5a2a1d";
    context.fillText(state.plateName, barX + barWidth / 2, labelY + labelHeight / 2 + 1, labelWidth - 30);
    context.textAlign = "left";
    context.textBaseline = "alphabetic";
  }
  context.restore();

  context.strokeStyle = "rgba(76, 43, 32, .48)";
  context.lineWidth = 7;
  drawChocolateShape(context, barX, barY, barWidth, barHeight, state.shape);
  context.stroke();

  const selectedToppings = toppings.filter((topping) => state.selectedToppings.has(topping.name));
  const sideDescription = previewBack
    ? state.imageUrl && state.imageMode === "back" ? `Bakside · ${state.demoImageName || "bilde"}`
      : selectedToppings.length ? `Bakside · ${selectedToppings.map((topping) => topping.name).join(", ")}` : "Uten topping"
    : state.decoration === "text" ? `Forside · hilsen «${state.text.trim()}»` : `Forside · ${state.demoImageName || "eget bilde"}`;
  const packagingLabels = {
    standard: "Standardemballasje",
    gave: "Gaveinnpakning",
    premium: "Premium gaveeske",
  };
  context.fillStyle = "#361c1b";
  context.font = "600 22px Arial, sans-serif";
  context.fillText(`${sideDescription} · ${packagingLabels[state.packaging]} · Allergener: ${getAllergens().join(", ")}`, 82, 715, 1035);
  context.font = "700 25px Arial, sans-serif";
  context.textAlign = "right";
  context.fillText(`Totalpris (demo) ${$("#stage-price").textContent}`, 1118, 765);
  context.textAlign = "left";

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error("Kunne ikke eksportere bildet."));
    }, "image/png");
  });
  return new File([blob], "min-sjokoladeplate.png", { type: "image/png" });
}

function downloadDesignImage(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getDesignDescription() {
  const chocolate = chocolates[state.chocolate].name;
  const selected = [...state.selectedToppings];
  const name = state.plateName ? ` Navn: ${state.plateName}.` : "";
  return `Min sjokoladeplate: ${chocolate}${selected.length ? ` med ${selected.join(", ")}` : ""}.${name} Totalpris (demo) ${$("#stage-price").textContent}.`;
}

async function openShareDialog() {
  const dialog = $("#share-dialog");
  const preview = $("#share-image-preview");
  const controls = [...dialog.querySelectorAll("button[data-share-target], #share-more, #download-design")];
  if (shareImageUrl) URL.revokeObjectURL(shareImageUrl);
  shareImageFile = null;
  preview.hidden = true;
  $("#share-image-loading").hidden = false;
  controls.forEach((button) => { button.disabled = true; });
  dialog.showModal();

  try {
    const file = await createDesignImage();
    if (!dialog.open) return;
    shareImageFile = file;
    shareImageUrl = URL.createObjectURL(shareImageFile);
    preview.src = shareImageUrl;
    preview.hidden = false;
    $("#share-image-loading").hidden = true;
    controls.forEach((button) => { button.disabled = false; });
  } catch (error) {
    $("#share-image-loading").textContent = error instanceof Error
      ? error.message
      : "Kunne ikke lage bildet av designet.";
  }
}

function closeShareDialog() {
  $("#share-dialog").close();
  if (shareImageUrl) URL.revokeObjectURL(shareImageUrl);
  shareImageUrl = null;
  shareImageFile = null;
  $("#share-image-preview").removeAttribute("src");
}

async function shareWithOtherApps() {
  if (!shareImageFile) return;
  if (navigator.share && navigator.canShare?.({ files: [shareImageFile] })) {
    try {
      await navigator.share({
        files: [shareImageFile],
        title: "Min sjokoladeplate",
        text: getDesignDescription(),
      });
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) {
        showToast("Kunne ikke dele bildet akkurat nå.");
      }
    }
    return;
  }

  downloadDesignImage(shareImageFile);
  showToast("Bildet er lastet ned, klart til å deles i en annen app.");
}

function shareWithPlatform(platform) {
  if (!shareImageFile) return;
  const platformUrls = {
    Instagram: "https://www.instagram.com/",
    Facebook: "https://www.facebook.com/",
    WhatsApp: "https://web.whatsapp.com/",
  };
  downloadDesignImage(shareImageFile);
  window.open(platformUrls[platform], "_blank", "noopener,noreferrer");
  showToast(`Bildet er lastet ned. Velg bildet fra enheten din når du deler på ${platform}.`);
}

function appendChatMessage(text, sender, action) {
  const message = document.createElement("div");
  message.className = `chat-message chat-message--${sender}`;
  const label = document.createElement("strong");
  label.textContent = sender === "user" ? "Du" : "Smaksprofessoren";
  const body = document.createElement("p");
  body.textContent = text;
  message.append(label, body);
  if (action) message.append(action);
  const log = $("#chat-log");
  log.hidden = false;
  log.append(message);
  log.scrollTop = log.scrollHeight;
}

const toppingAliases = {
  "Nonstop": ["non stop", "sjokoladelinser"],
  "Seigmenn": ["seigmann", "vingummi"],
  "Salt lakris": ["lakris"],
  "Myk karamell": ["karamell", "karameller"],
  "Bringebærbiter": ["bringebær", "bringebærbiter"],
  "Havsalt": ["flaksalt", "havsaltflak"],
  "Mini-marshmallows": ["marshmallow", "marshmallows", "mini marshmallow"],
  "Kjeksbiter": ["kjeks", "kjeksknas"],
  "Salte kringler": ["kringler", "kringle", "pretzel", "pretzels"],
  "Surt eple": ["sure epler", "eple", "eplebiter"],
  "Sure jordbær": ["surt jordbær"],
  "Sitronbiter": ["sitron", "sitronbiter"],
  "Jordbærbiter": ["jordbær"],
  "Appelsinskall": ["appelsin", "appelsinbiter"],
  "Krokankrønsj": ["krokan", "krokanknas"],
  "Hasselnøtter": ["hasselnøtt"],
  "Marsipanbiter": ["marsipan"],
  "Vaniljefudge": ["fudge", "vanilje fudge"],
  "Surt colagodteri": ["sur cola", "cola", "colagodteri"],
  "Chiliflak": ["chili"],
  "Salt karamell": ["saltet karamell", "saltkaramell"],
};

function normalizeTasteRequest(text) {
  return text.toLocaleLowerCase("nb").normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const toppingTerms = new Map(toppings.flatMap(({ name }) =>
  [name, ...(toppingAliases[name] || [])].map((term) => [normalizeTasteRequest(term), name])));
const toppingPattern = new RegExp(`(?<!\\S)(?:${[...toppingTerms.keys()]
  .sort((a, b) => b.length - a.length).join("|")})(?!\\S)`, "gu");

function suggestCombination(prompt) {
  const ideas = [
    { match: /søt|sott|godteri/u, chocolate: "milk", topping: "Myk karamell", category: "Søtt" },
    { match: /syrlig|sur[et]?\b|sitrus/u, chocolate: "white", topping: "Sitronbiter", category: "Syrlig" },
    { match: /\bsalt(?:e|aktig)?\b/u, chocolate: "dark", topping: "Havsalt", category: "Salt" },
    { match: /frukt|frisk|(?:^| )bær(?: |$)/u, chocolate: "pink", topping: "Bringebærbiter", category: "Fruktig" },
    { match: /sprø|knas|krønsj|crunch/u, chocolate: "milk", topping: "Krokankrønsj", category: "Sprøtt" },
    { match: /sterk|sting|krydret/u, chocolate: "dark", topping: "Chiliflak", category: "Sterkt" },
    { match: /nøtt/u, chocolate: "milk", topping: "Hasselnøtter", category: "Nøtter" },
  ];
  if (state.allergenFilter.severe) {
    appendChatMessage("Ved alvorlig allergi kan jeg ikke garantere innholdet. Kontakt Sjokoladefabrikken, så hjelper de deg.", "professor");
    return;
  }
  // Allergener kunden skriver om («uten nøtter», «glutenfri»), brukes sammen med allergenfilteret
  const { ids: mentionedAllergens, rest } = readAllergenWishes(normalizeTasteRequest(prompt));
  const avoid = [...new Set([...state.allergenFilter.excluded, ...mentionedAllergens])];
  if (avoid.some((id) => BASE_ALLERGEN_IDS.includes(id))) {
    appendChatMessage("Alle sjokoladene våre inneholder melk og soya. Kontakt Sjokoladefabrikken, så finner de en løsning.", "professor");
    return;
  }
  const allowed = (name) => {
    const topping = toppings.find((candidate) => candidate.name === name);
    return Boolean(topping?.allergens) && !avoid.some((id) =>
      allergenOptions.find((option) => option.id === id).matches.some((match) => topping.allergens.includes(match)));
  };
  if (!rest && mentionedAllergens.length) {
    prompt = "forslag";
  }
  const special = specialSuggestion(normalizeTasteRequest(prompt), allowed);
  if (special) {
    offerSuggestion(special.chocolate, new Set(special.toppings), { avoid, notAllowed: [], mentionedAllergens, intro: special.intro });
    return;
  }
  const [request, excluded = ""] = (rest || normalizeTasteRequest(prompt)).split(/\b(?:uten|ikke|dropp)\s+/, 2);
  const choices = [["dark", /mørk/u], ["white", /hvit/u], ["pink", /rosa/u], ["milk", /melk/u]];
  const bases = choices.filter(([, pattern]) => pattern.test(request));
  if (bases.length > 1) {
    appendChatMessage("Du kan velge én sjokoladetype per plate. Hvilken vil du bruke?", "professor");
    return;
  }
  const chocolate = bases[0]?.[0];
  const omissions = new Set([...excluded.matchAll(toppingPattern)].map(([term]) => toppingTerms.get(term)));
  if (excluded && !omissions.size && !/topping|pynt/u.test(excluded)) {
    appendChatMessage("Hvilken topping vil du utelate? Skriv gjerne navnet slik det står i listen.", "professor");
    return;
  }
  const named = [...request.matchAll(toppingPattern)].map(([term]) => toppingTerms.get(term));
  const tasteText = request.replace(toppingPattern, " ");
  const matches = ideas.filter(({ match }) => match.test(tasteText));
  const ingredientList = tasteText.match(/\bmed\s+(.*)$/u)?.[1];
  if (ingredientList && !recognizesIngredientList(ingredientList, ideas)) {
    appendChatMessage("Jeg kjenner ikke igjen alle ønskene etter «med». Sjekk toppinglisten, eller beskriv smaken du vil ha.", "professor");
    return;
  }
  const notAllowed = named.filter((name) => !allowed(name));
  const picks = new Set(named.filter((name) => !omissions.has(name) && allowed(name)));
  const plain = /^(topping|pynt)(?: |$)/u.test(excluded);
  for (const idea of matches) {
    if (plain || toppings.some(({ name, category }) => picks.has(name) && category === idea.category)) continue;
    const option = [idea.topping, ...toppings.filter(({ category }) => category === idea.category).map(({ name }) => name)]
      .find((name) => !omissions.has(name) && allowed(name));
    if (option) picks.add(option);
  }
  if (plain) picks.clear();
  // Bare én smak ønsket: legg til en topping til fra samme kategori, så forslaget blir en kombinasjon
  if (picks.size === 1 && matches.length === 1 && !named.length) {
    const extra = toppings.find(({ name, category }) => category === matches[0].category
      && !picks.has(name) && !omissions.has(name) && allowed(name));
    if (extra) picks.add(extra.name);
  }
  if (picks.size > 6) {
    appendChatMessage("Platen har plass til seks typer topping. Hvilke vil du helst ha med?", "professor");
    return;
  }
  if (!picks.size && !plain && !chocolate && !/gave|nytt|anbefal|forslag|overrask/i.test(prompt)) {
    appendChatMessage("Beskriv gjerne smakene eller toppingene du vil kombinere, for eksempel «syrlig og søtt med hvit sjokolade».", "professor");
    return;
  }
  if (!picks.size && !plain) {
    const defaults = chocolate === "white" ? ["Bringebærbiter", "Sitronbiter"]
      : chocolate === "pink" ? ["Jordbærbiter", "Mini-marshmallows"] : ["Myk karamell", "Havsalt"];
    defaults.filter((name) => !omissions.has(name) && allowed(name)).forEach((name) => picks.add(name));
  }
  const recommendation = chocolate || matches[0]?.chocolate || state.chocolate;
  offerSuggestion(recommendation, picks, { avoid, notAllowed, mentionedAllergens });
}

/* Forklaringer: hvorfor smakene passer sammen */
const chocolateReasons = {
  milk: "Melkesjokolade er mild og søt, så den passer med det meste.",
  dark: "Mørk sjokolade har en fyldig, litt bitter smak som tåler salt og sterke smaker.",
  white: "Hvit sjokolade er søt og kremet, og blir friskere med noe syrlig eller fruktig.",
  pink: "Rosa sjokolade har en mild bærsmak som passer med frukt og søtt.",
};
const categoryReasons = {
  "Søtt": "gir en myk og søt smak",
  "Salt": "får frem sødmen i sjokoladen",
  "Syrlig": "gir en frisk kontrast til det søte",
  "Fruktig": "gir friskhet og farge",
  "Sprøtt": "gir en god knas",
  "Sterkt": "gir en varm ettersmak",
  "Nøtter": "gir en rund og nøtteaktig smak",
  "Sjokolade": "gir ekstra sjokoladesmak og farge",
};
function explainCombination(chocolate, picks) {
  // Toppinger i samme kategori får én felles forklaring
  const groups = new Map();
  [...picks].forEach((name) => {
    const category = toppings.find((candidate) => candidate.name === name).category;
    groups.set(category, [...(groups.get(category) || []), name.toLocaleLowerCase("nb")]);
  });
  const parts = [...groups].map(([category, names]) => `${new Intl.ListFormat("nb").format(names)} ${categoryReasons[category]}`);
  const sentence = parts.length > 1 ? `${parts.slice(0, -1).join(", ")}, og ${parts.at(-1)}` : parts.join("");
  const toppingText = parts.length ? ` ${sentence.charAt(0).toLocaleUpperCase("nb")}${sentence.slice(1)}.` : "";
  return `${chocolateReasons[chocolate]}${toppingText}`;
}

const surpriseCombinations = [
  { chocolate: "dark", toppings: ["Havsalt", "Myk karamell"] },
  { chocolate: "white", toppings: ["Bringebærbiter", "Sitronbiter"] },
  { chocolate: "milk", toppings: ["Kjeksbiter", "Salt karamell"] },
  { chocolate: "pink", toppings: ["Jordbærbiter", "Mini-marshmallows"] },
  { chocolate: "dark", toppings: ["Appelsinskall", "Chiliflak"] },
  { chocolate: "milk", toppings: ["Krokankrønsj", "Vaniljefudge"] },
  { chocolate: "white", toppings: ["Surt eple", "Salte kringler"] },
];
let surpriseIndex = 0;
function specialSuggestion(text, allowed) {
  if (/\b(?:barn|barnebursdag|bursdag|unger|kids)\b/u.test(text)) {
    const kids = ["Nonstop", "Seigmenn", "Mini-marshmallows", "Jordbærbiter"].filter(allowed).slice(0, 3);
    return { chocolate: "milk", toppings: kids, intro: "Til barn passer fargerike og søte toppinger." };
  }
  if (/\b(?:overrask|tilfeldig|hva som helst)/u.test(text)) {
    for (let tries = 0; tries < surpriseCombinations.length; tries += 1) {
      const combination = surpriseCombinations[surpriseIndex % surpriseCombinations.length];
      surpriseIndex += 1;
      const allowedToppings = combination.toppings.filter(allowed);
      if (allowedToppings.length === combination.toppings.length) {
        return { chocolate: combination.chocolate, toppings: allowedToppings, intro: "Her er en kombinasjon du kanskje ikke hadde tenkt på." };
      }
    }
  }
  return null;
}

function offerSuggestion(recommendation, picks, { avoid = [], notAllowed = [], mentionedAllergens = [], intro = "" } = {}) {
  const toppingList = new Intl.ListFormat("nb").format([...picks].map((name) => name.toLocaleLowerCase("nb")));

  const apply = document.createElement("button");
  apply.type = "button";
  apply.className = "apply-suggestion";
  apply.textContent = "Legg på platen";
  apply.addEventListener("click", () => {
    // Allergener kunden skrev om i chatten, krysses også av i allergenfilteret
    mentionedAllergens.forEach((id) => {
      const box = document.querySelector(`#allergen-options input[value="${id}"]`);
      if (box) box.checked = true;
    });
    if (mentionedAllergens.length) readAllergenFilter();
    document.querySelector(`[data-chocolate="${recommendation}"]`).click();
    state.selectedToppings = new Set(picks);
    state.previewBack = picks.size > 0;
    renderToppings();
    updatePreview();
    apply.disabled = true;
    apply.textContent = "Lagt på platen";
    showToast("Smaksprofessorens forslag er lagt på platen.");
  });
  const avoidNames = avoid.map((id) => allergenOptions.find((option) => option.id === id).name.toLocaleLowerCase("nb"));
  const allergyNote = avoid.length ? ` Forslaget er uten ${new Intl.ListFormat("nb", { type: "disjunction" }).format(avoidNames)}.` : "";
  const skippedNote = notAllowed.length ? ` ${new Intl.ListFormat("nb").format(notAllowed)} passer ikke med allergenene du vil unngå.` : "";
  const suggestion = `${intro ? `${intro} ` : ""}Prøv ${chocolates[recommendation].name.toLocaleLowerCase("nb")} ${picks.size ? `med ${toppingList}` : "uten topping"}.`;
  appendChatMessage(`${suggestion} ${explainCombination(recommendation, picks)}${allergyNote}${skippedNote}`, "professor", apply);
}

const allergenWords = [
  ["tree-nuts", /\b(?:uten|ikke|tåler ikke)\s+(?:nøtter|nøtt|mandler)\b|\bnøttefri\w*|\bnøtteallergi\w*/u],
  ["peanuts", /\b(?:uten|ikke|tåler ikke)\s+peanøtt\w*|\bpeanøttallergi\w*/u],
  ["gluten", /\b(?:uten|ikke|tåler ikke)\s+(?:gluten|hvete)\b|\bglutenfri\w*|\bcøliaki\b/u],
  ["milk", /\b(?:uten|ikke|tåler ikke)\s+(?:melk|laktose)\b|\bmelkefri\w*|\blaktosefri\w*|\bmelkeallergi\w*|\bvegan\w*/u],
  ["soy", /\b(?:uten|ikke|tåler ikke)\s+soya\b|\bsoyafri\w*/u],
  ["eggs", /\b(?:uten|ikke|tåler ikke)\s+egg\b|\beggfri\w*/u],
  ["sesame", /\b(?:uten|ikke|tåler ikke)\s+sesam\b|\bsesamfri\w*/u],
];
function readAllergenWishes(text) {
  const ids = [];
  let rest = text;
  for (const [id, pattern] of allergenWords) {
    if (pattern.test(rest)) {
      ids.push(id);
      rest = rest.replace(new RegExp(pattern.source, "gu"), " ");
    }
  }
  rest = rest.replace(/\b(?:og|med|men)\s*$/u, "").replace(/\s+/gu, " ").trim();
  return { ids, rest };
}

function recognizesIngredientList(text, ideas) {
  const parts = text.split(/\b(?:og|samt)\b/u);
  return parts.every((part) => {
    const words = part.replace(/\b(?:litt|mye|masse|noe|gjerne|takk|men|bare|en|et|av)\b/gu, " ").trim();
    return !words || /mørk|hvit|rosa|melkesjokolade/u.test(words) || ideas.some(({ match }) => match.test(words));
  });
}

document.querySelectorAll("[data-chocolate]").forEach((button) => {
  button.addEventListener("click", () => {
    state.chocolate = button.dataset.chocolate;
    document.querySelectorAll("[data-chocolate]").forEach((option) => {
      const selected = option === button;
      option.classList.toggle("selected", selected);
      option.setAttribute("aria-pressed", String(selected));
    });
    updatePreview();
  });
});

$("#plate-name").addEventListener("input", (event) => {
  state.plateName = event.target.value.trim();
  // Navnet står på forsiden, så forhåndsvisningen snur seg dit mens kunden skriver
  if (state.plateName) state.previewBack = false;
  updatePreview();
});

document.querySelectorAll('input[name="packaging"]').forEach((input) => {
  input.addEventListener("change", (event) => {
    state.packaging = event.target.value;
    updatePreview();
  });
});

document.querySelectorAll("[data-decoration]").forEach((button) => {
  button.addEventListener("click", () => {
    state.decoration = button.dataset.decoration;
    state.previewBack = false;
    if (state.decoration !== "image") {
      state.imageJob++;
      state.imageProcessing = false;
      state.sourceFile = null;
      void accessSavedPreview("readwrite");
      releaseUploadedImage();
      state.imageUrl = null;
      state.imageMode = "";
      state.ownsImageUrl = false;
      state.demoImageName = "";
    }
    if (state.decoration !== "text") {
      state.text = "";
      $("#decoration-text").value = "";
    }
    document.querySelectorAll("[data-decoration]").forEach((option) => {
      const selected = option === button;
      option.classList.toggle("selected", selected);
      option.setAttribute("aria-pressed", String(selected));
    });
    $("#image-fields").hidden = state.decoration !== "image";
    $("#text-fields").hidden = state.decoration !== "text";
    updatePreview();
  });
});

$("#decoration-text").addEventListener("input", (event) => {
  state.text = event.target.value;
  updatePreview();
});

$("#decoration-font").addEventListener("change", (event) => {
  state.font = event.target.value;
  $("#decoration-text").style.font = greetingFonts[state.font].replace("100px", "1em");
  updatePreview();
});

$("#bar-image").addEventListener("load", updatePreview);

$("#topping-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  state.filter = button.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach((filter) => {
    const selected = filter === button;
    filter.classList.toggle("selected", selected);
    filter.setAttribute("aria-pressed", String(selected));
  });
  renderToppings();
});

$("#topping-search").addEventListener("input", (event) => {
  state.query = event.target.value;
  renderToppings();
});

async function prepareImage(file) {
  const job=++state.imageJob;
  state.sourceFile=file;
  state.imageProcessing=true;
  state.focusX=0.5;
  state.focusY=0.5;
  if(state.imageUrl&&state.ownsImageUrl)URL.revokeObjectURL(state.imageUrl);
  state.imageUrl=null;
  state.imageMode="plate";
  state.ownsImageUrl=false;
  state.previewBack=false;
  $("#remove-image").hidden=false;
  updatePreview();
  try{
    const url=URL.createObjectURL(file);
    state.imageUrl=url;
    state.ownsImageUrl=true;
    const image=$("#bar-image");
    image.src=url;
    await image.decode();
    if(job!==state.imageJob)return;
  }catch(error){
    if(job!==state.imageJob)return;
    if(state.imageUrl&&state.ownsImageUrl)URL.revokeObjectURL(state.imageUrl);
    state.imageUrl=null;
    state.imageMode="";
    state.ownsImageUrl=false;
    $("#bar-image").removeAttribute("src");
    showToast("Bildet kunne ikke leses. Velg et annet bilde.");
  }finally{
    if(job===state.imageJob){
      state.imageProcessing=false;
      $("#remove-image").hidden=!state.imageUrl;
      updatePreview();
    }
  }
}

function handleImageFile(file, save = true) {
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    showToast("Velg et JPG-, PNG- eller WebP-bilde.");
    return;
  }
  state.decoration = "image";
  state.text = "";
  state.demoImageName = file.name;
  $("#decoration-text").value = "";
  if (save) void accessSavedPreview("readwrite");
  const preparation = prepareImage(file);
  const job = state.imageJob;
  if (save) {
    void preparation.then(() => {
      if (state.imageJob === job && state.imageUrl) void accessSavedPreview("readwrite", file);
    });
  }
  document.querySelectorAll("[data-decoration]").forEach((option) => {
    const selected = option.dataset.decoration === "image";
    option.classList.toggle("selected", selected);
    option.setAttribute("aria-pressed", String(selected));
  });
  $("#image-fields").hidden = false;
  $("#text-fields").hidden = true;
}

$("#image-upload").addEventListener("change", (event) => {
  const [file] = event.target.files;
  handleImageFile(file);
  event.target.value = "";
});

const imageDropZone = $("#image-drop-zone");
imageDropZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  imageDropZone.classList.add("dragging");
});
imageDropZone.addEventListener("dragleave", () => {
  imageDropZone.classList.remove("dragging");
});
imageDropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  imageDropZone.classList.remove("dragging");
  handleImageFile(event.dataTransfer.files[0]);
});
imageDropZone.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    $("#image-upload").click();
  }
});

$("#remove-image").addEventListener("click", () => {
  state.imageJob++;
  state.imageProcessing=false;
  state.sourceFile = null;
  void accessSavedPreview("readwrite");
  releaseUploadedImage();
  state.imageUrl = null;
  state.imageMode = "";
  state.ownsImageUrl = false;
  state.demoImageName = "";
  state.previewBack = false;
  state.decoration = "none";
  state.text = "";
  $("#decoration-text").value = "";
  document.querySelectorAll("[data-decoration]").forEach((option) => {
    const selected = option.dataset.decoration === "none";
    option.classList.toggle("selected", selected);
    option.setAttribute("aria-pressed", String(selected));
  });
  $("#image-fields").hidden = true;
  $("#text-fields").hidden = true;
  $("#bar-image").removeAttribute("src");
  $("#bar-image").alt = "";
  $("#bar-image").hidden = true;
  $("#remove-image").hidden = true;
  updatePreview();
});

$("#flip-chocolate").addEventListener("click", () => {
  state.previewBack = !state.previewBack;
  updatePreview();
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    appendChatMessage(button.dataset.prompt, "user");
    suggestCombination(button.dataset.prompt);
  });
});

$("#chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#chat-input");
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }
  appendChatMessage(text, "user");
  input.value = "";
  suggestCombination(text);
});

/* Bestillingssiden viser siden(e) av platen som er designet:
   forsiden når kunden har bilde, hilsen eller navn, baksiden når det er topping eller bilde på baksiden. */
function captureOrderPlate() {
  const originalSide = state.previewBack;
  const hasFront = Boolean(state.imageUrl && state.imageMode === "plate")
    || (state.decoration === "text" && Boolean(state.text.trim())) || Boolean(state.plateName);
  const hasBack = state.selectedToppings.size > 0 || Boolean(state.imageUrl && state.imageMode === "back");
  const sides = hasFront && hasBack ? [false, true] : hasBack ? [true] : [false];
  const captured = sides.map((back) => {
    state.previewBack = back;
    updatePreview();
    return capturePlateSide();
  });
  state.previewBack = originalSide;
  updatePreview();
  return { sides: captured };
}

function capturePlateSide() {
  const bar = $("#chocolate-bar");
  const face = $(state.previewBack ? ".chocolate-face--back" : ".chocolate-face--front");
  const relief = $("#bar-relief");
  if (!state.previewBack && !relief.hidden) renderRelief();

  function capture(node, includeChildren = true) {
    if (node.hidden) return null;
    let image;
    if (node instanceof HTMLCanvasElement) {
      // Copy the WebGL buffer synchronously, before the browser clears it.
      image = node.toDataURL("image/png");
    } else if (node instanceof HTMLImageElement) {
      if (!node.complete || !node.naturalWidth) return null;
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1280 / Math.max(node.naturalWidth, node.naturalHeight));
      canvas.width = Math.max(1, Math.round(node.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(node.naturalHeight * scale));
      canvas.getContext("2d").drawImage(node, 0, 0, canvas.width, canvas.height);
      image = canvas.toDataURL("image/png");
    }
    return {
      className: node.className,
      inline: node.tagName === "SPAN",
      style: node.style.cssText,
      image,
      text: node.children.length || image ? "" : node.textContent,
      children: includeChildren ? [...node.children].map((child) => capture(child)).filter(Boolean) : [],
    };
  }

  const plate = capture(bar, false);
  plate.children = [{ className: "chocolate-bar__inner", children: [capture(face)] }];
  return { plate, appearance: { ...bar.dataset }, label: $("#flip-hint").textContent };
}

$("#order-button").addEventListener("click", (event) => {
  event.preventDefault();
  const blocked = orderBlockedReason();
  if (blocked) {
    showToast(blocked);
    return;
  }
  const params = new URLSearchParams({
    chocolate: chocolates[state.chocolate].name,
    toppings: [...state.selectedToppings].join(", "),
    image: state.imageUrl ? (state.demoImageName || "eget bilde") : "",
    imagePosition: state.imageMode === "plate" ? "på forsiden" : "på baksiden",
    price: $("#stage-price").textContent,
    breakdown: $("#price-breakdown").textContent,
    name: state.plateName,
    packaging: state.packaging,
    allergens: getAllergens().join(", "),
    greeting: state.decoration === "text" ? state.text.trim() : "",
    allergenNote: $("#preview-allergen-note").textContent,
  });
  const query = params.toString();
  try {
    sessionStorage.removeItem("chocolate-order-preview");
    sessionStorage.setItem("chocolate-order-preview", JSON.stringify({ query, ...captureOrderPlate() }));
  } catch {
    // The order form can still open if the preview cannot be exported or stored.
  }
  window.location.href = `bestilling.html?${query}`;
});

$("#share-design").addEventListener("click", openShareDialog);
$("#close-share").addEventListener("click", closeShareDialog);
$("#share-dialog").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeShareDialog();
});
$("#download-design").addEventListener("click", () => {
  if (!shareImageFile) return;
  downloadDesignImage(shareImageFile);
  showToast("Bildet av sjokoladeplaten er lastet ned.");
});
document.querySelectorAll("[data-share-target]").forEach((button) => {
  button.addEventListener("click", () => shareWithPlatform(button.dataset.shareTarget));
});
$("#share-more").addEventListener("click", shareWithOtherApps);

$("#severe-allergy").addEventListener("change", readAllergenFilter);
renderAllergenOptions();
renderToppings();
updatePreview();
void accessSavedPreview("readonly").then((file) => {
  if (file && state.imageJob === 0 && state.decoration === "none") handleImageFile(file, false);
});
