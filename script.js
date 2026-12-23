// Função inteligente para detectar a cor em Hex a partir do nome ou seleção
function inferColorHex(name = "", hexVal = "") {
  if (hexVal && hexVal !== "auto") {
    let clean = hexVal.trim();
    if (clean.startsWith("#") || clean.startsWith("rgb")) return clean;
    if (clean.length === 6 && /^[0-9a-fA-F]{6}$/.test(clean)) return "#" + clean;
    if (clean.length === 3 && /^[0-9a-fA-F]{3}$/.test(clean)) return "#" + clean;
  }
  const n = (name || "").toLowerCase();
  const mapping = [
    ["ciano", "#00d2ff"],
    ["cyan", "#00d2ff"],
    ["turquesa", "#06b6d4"],
    ["branco", "#ffffff"],
    ["polar", "#ffffff"],
    ["white", "#ffffff"],
    ["preto", "#111827"],
    ["black", "#111827"],
    ["onix", "#111827"],
    ["ônix", "#111827"],
    ["grafite", "#374151"],
    ["roxo", "#a855f7"],
    ["púrpura", "#a855f7"],
    ["purpura", "#a855f7"],
    ["purple", "#a855f7"],
    ["violeta", "#8b5cf6"],
    ["amarelo", "#fbbf24"],
    ["yellow", "#fbbf24"],
    ["vermelho", "#ef4444"],
    ["red", "#ef4444"],
    ["verde", "#22c55e"],
    ["green", "#22c55e"],
    ["laranja", "#ff6a00"],
    ["orange", "#ff6a00"],
    ["dourado", "#eab308"],
    ["ouro", "#eab308"],
    ["gold", "#eab308"],
    ["prata", "#94a3b8"],
    ["cinza", "#94a3b8"],
    ["silver", "#94a3b8"],
    ["gray", "#94a3b8"],
    ["grey", "#94a3b8"],
    ["rosa", "#ec4899"],
    ["pink", "#ec4899"],
    ["azul", "#2563eb"],
    ["blue", "#2563eb"],
    ["cobre", "#b45309"],
    ["bronze", "#b45309"],
    ["marrom", "#854d0e"],
    ["brown", "#854d0e"]
  ];
  for (let i = 0; i < mapping.length; i++) {
    if (n.includes(mapping[i][0])) {
      return mapping[i][1];
    }
  }
  return "#00d2ff";
}


// ============================================================================
// SISTEMA DE SELEÇÃO DE CORES + GALERIA MULTIMÍDIA (FOTOS, GIFS & VÍDEOS)
// ============================================================================
window.__cardSelectedColor = window.__cardSelectedColor || {};
window.__cardMediaIndex = window.__cardMediaIndex || {};
window.__modalCurrentColor = null;
window.__modalCurrentProductId = null;
window.__modalMediaList = [];
window.__modalMediaIndex = 0;

function normalizeMediaPath(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const url = rawUrl.trim();
  if (!url) return "";
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("blob:") ||
    url.startsWith("data:") ||
    url.startsWith("./")
  ) {
    return url;
  }
  if (url.startsWith("/")) {
    return "." + url;
  }
  return "./" + url;
}

function getMediaType(url) {
  if (!url || typeof url !== "string") return "image";
  const clean = url.split("?")[0].split("#")[0].toLowerCase().trim();
  if (/\.(mp4|webm|mov|m4v|ogv|ogg)$/i.test(clean)) return "video";
  if (/\.gif$/i.test(clean)) return "gif";
  return "image";
}

function isVideoMedia(url) {
  return getMediaType(url) === "video";
}

function renderCardMediaElement(url, altText, className = "") {
  const safeUrl = normalizeMediaPath(url);
  if (!safeUrl) return "";
  const clsAttr = className ? ` class="${className}"` : "";
  if (isVideoMedia(safeUrl)) {
    return `<video${clsAttr} src="${safeUrl}" autoplay loop muted playsinline preload="metadata" aria-label="${altText}"></video>`;
  }
  return `<img${clsAttr} src="${safeUrl}" alt="${altText}" loading="lazy" decoding="async">`;
}

function renderModalMediaElement(url, altText) {
  const safeUrl = normalizeMediaPath(url);
  if (!safeUrl) return "";
  if (isVideoMedia(safeUrl)) {
    return `<video id="modal-product-video" src="${safeUrl}" controls autoplay loop muted playsinline preload="metadata" aria-label="${altText}"></video>`;
  }
  return `<img id="modal-product-img" src="${safeUrl}" alt="${altText}">`;
}

function buildProductMediaList(item, activeColor = null) {
  const list = [];
  const pushUnique = (u) => {
    const clean = normalizeMediaPath(u);
    if (clean && !list.includes(clean)) {
      list.push(clean);
    }
  };
  if (activeColor && activeColor.imagem) {
    pushUnique(activeColor.imagem);
  } else if (item && item.image) {
    pushUnique(item.image);
  }
  if (item && Array.isArray(item.midias)) {
    item.midias.forEach(pushUnique);
  }
  if (list.length === 0 && item && item.image) {
    pushUnique(item.image);
  }
  return list;
}

function formatMediaPillData(list, activeIdx = 0) {
  const safeList = Array.isArray(list) ? list : [];
  const currentUrl = safeList[activeIdx] || safeList[0] || "";
  const currentType = getMediaType(currentUrl);
  const total = safeList.length;
  const hasAnyVideo = safeList.some(u => getMediaType(u) === "video");
  const hasAnyGif = safeList.some(u => getMediaType(u) === "gif");

  let pillClass = "card-media-type-pill";
  if (currentType === "video" || hasAnyVideo) pillClass += " has-video";
  else if (currentType === "gif" || hasAnyGif) pillClass += " has-gif";

  let icon = '<i class="fa-solid fa-images"></i>';
  let label = "";
  if (total > 1) {
    if (currentType === "video") {
      icon = '<i class="fa-solid fa-play"></i>';
      label = `${activeIdx + 1}/${total} • Vídeo`;
    } else if (currentType === "gif") {
      icon = '<i class="fa-solid fa-film"></i>';
      label = `${activeIdx + 1}/${total} • GIF`;
    } else if (hasAnyVideo) {
      icon = '<i class="fa-solid fa-play"></i>';
      label = `${activeIdx + 1}/${total} • Vídeo`;
    } else if (hasAnyGif) {
      icon = '<i class="fa-solid fa-film"></i>';
      label = `${activeIdx + 1}/${total} • GIF`;
    } else {
      label = `${activeIdx + 1}/${total}`;
    }
  } else {
    if (currentType === "video") {
      icon = '<i class="fa-solid fa-play"></i>';
      label = "Vídeo";
    } else if (currentType === "gif") {
      icon = '<i class="fa-solid fa-film"></i>';
      label = "GIF";
    }
  }

  return { pillClass, html: label ? `${icon} <span>${label}</span>` : "" };
}

function getModalCounterHtml(list, idx) {
  const safeList = Array.isArray(list) ? list : [];
  if (safeList.length === 0) return "";
  const url = safeList[idx] || safeList[0];
  const mType = getMediaType(url);
  if (safeList.length === 1) {
    if (mType === "video") return `<i class="fa-solid fa-play"></i> Vídeo`;
    if (mType === "gif") return `<i class="fa-solid fa-film"></i> GIF Animado`;
    return "";
  }
  const typeLabel = mType === "video" ? "Vídeo" : (mType === "gif" ? "GIF" : "Foto");
  const iconHtml = mType === "video"
    ? `<i class="fa-solid fa-play"></i>`
    : (mType === "gif" ? `<i class="fa-solid fa-film"></i>` : `<i class="fa-solid fa-images"></i>`);
  return `${iconHtml} <span>${idx + 1} / ${safeList.length} • ${typeLabel}</span>`;
}

function pauseVideosInElement(rootEl) {
  if (!rootEl) return;
  rootEl.querySelectorAll("video").forEach(v => {
    try {
      v.pause();
    } catch (_) {}
  });
}

function triggerStageEnterAnim(stage) {
  if (!stage) return;
  stage.classList.remove("media-entering");
  void stage.offsetWidth;
  stage.classList.add("media-entering");
  if (stage._animTimer) clearTimeout(stage._animTimer);
  stage._animTimer = setTimeout(() => {
    stage.classList.remove("media-entering");
    stage._animTimer = null;
  }, 260);
}

window.cycleCardMedia = function(productId, delta, btnEl, event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  const item = (CATALOG_ITEMS && CATALOG_ITEMS.find(p => p.id === productId)) || (ALL_PRODUCTS && ALL_PRODUCTS.find(p => p.id === productId));
  if (!item) return;

  const activeColor = window.__cardSelectedColor ? window.__cardSelectedColor[productId] : null;
  const mediaList = buildProductMediaList(item, activeColor);
  if (mediaList.length <= 1) return;

  const currentIdx = window.__cardMediaIndex[productId] || 0;
  const nextIdx = (currentIdx + delta + mediaList.length) % mediaList.length;
  window.__cardMediaIndex[productId] = nextIdx;

  const nextUrl = mediaList[nextIdx];
  const stage = document.getElementById(`card-media-stage-${productId}`);
  if (stage && nextUrl) {
    pauseVideosInElement(stage);
    stage.innerHTML = renderCardMediaElement(nextUrl, item.title);
    triggerStageEnterAnim(stage);
  }

  const pillEl = document.getElementById(`card-media-pill-${productId}`);
  if (pillEl) {
    const pillData = formatMediaPillData(mediaList, nextIdx);
    pillEl.className = pillData.pillClass;
    pillEl.innerHTML = pillData.html;
  }
};

window.changeProductCardColor = function(productId, colorIdx, dotBtn, event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  const item = (CATALOG_ITEMS && CATALOG_ITEMS.find(p => p.id === productId)) || (ALL_PRODUCTS && ALL_PRODUCTS.find(p => p.id === productId));
  if (!item || !Array.isArray(item.cores) || !item.cores[colorIdx]) return;

  const color = item.cores[colorIdx];
  window.__cardSelectedColor[productId] = color;
  window.__cardMediaIndex[productId] = 0;

  const card = dotBtn ? dotBtn.closest(".product-card") : document.querySelector(`.product-card[data-id="${productId}"]`);
  if (card) {
    const dots = card.querySelectorAll(".card-color-dot");
    dots.forEach((d, i) => {
      d.classList.toggle("active", i === colorIdx);
    });
    const stage = card.querySelector(".product-card-media-stage");
    if (stage && color.imagem) {
      pauseVideosInElement(stage);
      stage.innerHTML = renderCardMediaElement(color.imagem, item.title);
      triggerStageEnterAnim(stage);
    }
    const priceEl = card.querySelector(".product-price-badge, .card-price-pill");
    if (priceEl) priceEl.textContent = color.preco || item.price;
    const pillEl = document.getElementById(`card-media-pill-${productId}`);
    if (pillEl) {
      const mediaList = buildProductMediaList(item, color);
      const pillData = formatMediaPillData(mediaList, 0);
      pillEl.className = pillData.pillClass;
      pillEl.innerHTML = pillData.html;
    }
  }
};

window.goToModalMedia = function(targetIdx) {
  const list = window.__modalMediaList;
  if (!Array.isArray(list) || list.length === 0) return;

  const len = list.length;
  const nextIdx = ((targetIdx % len) + len) % len;
  window.__modalMediaIndex = nextIdx;

  const item = (CATALOG_ITEMS && CATALOG_ITEMS.find(p => p.id === window.__modalCurrentProductId)) ||
               (ALL_PRODUCTS && ALL_PRODUCTS.find(p => p.id === window.__modalCurrentProductId));
  const titleText = item ? item.title : "Produto Cube Forge";
  const nextUrl = list[nextIdx];

  const stage = document.getElementById("modal-media-stage");
  if (stage && nextUrl) {
    pauseVideosInElement(stage);
    stage.innerHTML = renderModalMediaElement(nextUrl, titleText);
    triggerStageEnterAnim(stage);
  }

  const counterEl = document.getElementById("modal-media-counter");
  if (counterEl) {
    const counterHtml = getModalCounterHtml(list, nextIdx);
    if (counterHtml) {
      counterEl.innerHTML = counterHtml;
      counterEl.style.display = "inline-flex";
    } else {
      counterEl.style.display = "none";
    }
  }

  const thumbsBar = document.getElementById("modal-media-thumbs-bar");
  if (thumbsBar) {
    const thumbs = thumbsBar.querySelectorAll(".modal-thumb-btn");
    thumbs.forEach((btn, idx) => {
      btn.classList.toggle("active", idx === nextIdx);
      if (idx === nextIdx && typeof btn.scrollIntoView === "function") {
        try {
          btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
        } catch (_) {}
      }
    });
  }
};

window.prevModalMedia = function(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  goToModalMedia((window.__modalMediaIndex || 0) - 1);
};

window.nextModalMedia = function(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  goToModalMedia((window.__modalMediaIndex || 0) + 1);
};

window.selectModalColor = function(productId, colorIdx) {
  const item = (CATALOG_ITEMS && CATALOG_ITEMS.find(p => p.id === productId)) || (ALL_PRODUCTS && ALL_PRODUCTS.find(p => p.id === productId));
  if (!item || !Array.isArray(item.cores) || !item.cores[colorIdx]) return;

  const color = item.cores[colorIdx];
  window.__modalCurrentColor = color;
  window.__modalCurrentProductId = productId;
  window.__cardSelectedColor[productId] = color;

  const nameLabel = document.getElementById("modal-active-color-name");
  if (nameLabel) nameLabel.textContent = color.nome;

  const modal = document.getElementById("product-modal");
  if (modal) {
    const swatches = modal.querySelectorAll(".modal-color-dot-btn");
    swatches.forEach((btn, idx) => {
      const isActive = idx === colorIdx;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-checked", isActive ? "true" : "false");
    });

    // Atualiza lista de mídias mantendo as fotos/vídeos extras após a foto da cor escolhida
    window.__modalMediaList = buildProductMediaList(item, color);
    const firstThumbImg = modal.querySelector("#modal-media-thumbs-bar .modal-thumb-btn[data-media-index='0'] img, #modal-media-thumbs-bar .modal-thumb-btn[data-media-index='0'] video");
    if (firstThumbImg && color.imagem) {
      firstThumbImg.src = normalizeMediaPath(color.imagem);
    }
    goToModalMedia(0);

    const modalPriceEl = modal.querySelector(".modal-price-tag");
    if (modalPriceEl) modalPriceEl.textContent = color.preco || item.price;
    // Atualiza botão de pedido direto no WhatsApp com a cor selecionada
    const zapBtn = modal.querySelector(".modal-direct-btn");
    if (zapBtn) {
      const isOrderOnly = Boolean(item.somente_encomenda);
      const quoteMsg = isOrderOnly
        ? `Olá! Vi o produto sob encomenda "${item.title} (${color.nome})" (${color.preco || item.price}) no site da Cube Forge e gostaria de encomendar! Poderia me passar prazos e detalhes?`
        : `Olá! Gostaria de pedir "${item.title} (${color.nome})" (${color.preco || item.price}) que vi no site da Cube Forge!`;
      zapBtn.href = createWhatsappUrl(SITE_CONFIG.whatsappNumber, quoteMsg);
    }
  }
};

window.updateCartQuantityByIndex = function(index, delta) {
  if (!Array.isArray(cart) || !cart[index]) return;
  if (cart[index].quantity + delta <= 0) {
    const itemTitle = cart[index].title;
    cart.splice(index, 1);
    saveCart();
    showCartToast(itemTitle, "remove", "Item removido do carrinho");
    return;
  }
  cart[index].quantity += delta;
  saveCart();
};

window.removeFromCartByIndex = function(index) {
  if (!Array.isArray(cart) || !cart[index]) return;
  const itemTitle = cart[index].title;
  cart.splice(index, 1);
  saveCart();
  showCartToast(itemTitle, "remove", "Item removido do carrinho");
};
/**
 * ============================================================================
 * CONFIGURAÇÃO DA SUA LOJA DE IMPRESSÃO 3D
 * Edite apenas os dados abaixo com o seu WhatsApp e Instagram!
 * ============================================================================
 */
const SITE_CONFIG = {
  // Número oficial do WhatsApp da empresa com DDI (55) + DDD (27) + Número (apenas dígitos)
  whatsappNumber: "5527936183114",

  // Formato legível para exibição e acessibilidade
  whatsappDisplay: "+55 27 93618-3114",

  // Link oficial direto do WhatsApp Business da empresa
  whatsappBusinessLink: "https://wa.me/message/RTGDS4KCBUCHL1",

  // Link oficial da Loja Online no Jim / InfinitePay (Pix e Cartão em até 12x)
  jimStoreUrl: "https://jim.com/a/cubeforge",

  // InfiniteTag / Handle oficial da sua loja na InfinitePay (sem @ ou $)
  infinitePayHandle: "cubeforge",

  // CEP de Origem da Cube Forge para cálculo de frete no Melhor Envio (apenas dígitos)
  cepOrigem: "29101010",

  // Token Bearer da API do Melhor Envio (opcional, gerenciável no Pages CMS)
  melhorEnvioToken: "",

  // Ambiente de teste Sandbox do Melhor Envio
  melhorEnvioSandbox: false,

  // Nome da sua Marca / Negócio
  brandName: "Cube Forge",

  // Seu @ do Instagram (sem o @)
  instagramUser: "cubeforge3d",

  // Mensagem padrão ao clicar no WhatsApp principal (Fazer Pedido)
  defaultWhatsappMsg: "Olá! Vim pelo site da Cube Forge e gostaria de fazer um pedido de impressão 3D.",

  // Mensagem para peça do catálogo (nome e preço são inseridos automaticamente)
  catalogWhatsappMsg: "Olá! Gostei do modelo \"{item}\" ({price}) no site da Cube Forge e gostaria de encomendar.",

  // Mensagem quando o cliente viu uma ideia em outro lugar (Instagram/Pinterest/TikTok)
  customIdeaWhatsappMsg: "Olá! Vi um modelo na internet e gostaria de saber se vocês conseguem imprimir para mim (vou te mandar a foto)."
};

/**
 * ============================================================================
 * CATÁLOGO DE PRODUTOS / PREÇOS
 * Extraído para produtos.json (gerenciável visualmente via Pages CMS)
 * ============================================================================
 */
const FALLBACK_CATALOG_ITEMS = [
  {
    id: 1,
    nome: "Varinha Cinética Creeper (Minecraft)",
    preco: "R$ 24,99",
    categoria: "fidgets",
    categoriaNome: "Fidgets",
    descricao: "Fidget toy cinético do Minecraft: a cabeça do Creeper gira suavemente descendo pela haste espiral. Divertido e antiestresse!",
    imagem: "./assets/img/produtos/item12.jpg",
    icon: "fa-solid fa-cube",
    disponivel: true,
    destaque: true,
    estoque: 2,
    somente_encomenda: false
  },
  {
    id: 2,
    nome: "Casinha de Gengibre 3D com Vela LED",
    preco: "R$ 24,99",
    categoria: "decoracao",
    categoriaNome: "Decoração",
    descricao: "Luminária natalina 3D que abre para colocar vela de LED (inclusa). Sem fogo, sem sujeira e 100% segura para encantar sua decoração.",
    imagem: "./assets/img/produtos/item13.jpg",
    icon: "fa-solid fa-house-chimney",
    disponivel: true,
    destaque: true,
    estoque: 1,
    somente_encomenda: false
  },
  {
    id: 3,
    nome: "Enfeite 3D Papai Noel & Rena com Vela LED",
    preco: "R$ 44,99",
    categoria: "decoracao",
    categoriaNome: "Decoração",
    descricao: "Cenário natalino com Papai Noel e rena se aquecendo na lareira. Acompanha vela de LED segura sem fogo. Pronto para usar!",
    imagem: "./assets/img/produtos/item14.jpg",
    icon: "fa-solid fa-gift",
    disponivel: true,
    destaque: true,
    estoque: 1,
    somente_encomenda: false
  },
  {
    id: 4,
    nome: "Sabre de Luz Retrátil Star Wars",
    preco: "R$ 49,99",
    categoria: "geek",
    categoriaNome: "Geek & Games",
    descricao: "Sabre de luz retrátil impresso em 3D com lâmina expansível suave e empunhadura ultra detalhada com detalhes mecânicos.",
    imagem: "./assets/img/produtos/item15.jpg",
    icon: "fa-solid fa-khanda",
    disponivel: true,
    destaque: true,
    estoque: 1,
    somente_encomenda: false
  },
  {
    id: 5,
    nome: "Porta Latas Térmico Monster com Canudo",
    preco: "R$ 119,99",
    categoria: "setup",
    categoriaNome: "Setup & Suportes",
    descricao: "Mini cooler porta-latas estilizado Monster Energy. Acompanha canudo de metal e chaveiro abridor de latas exclusivo.",
    imagem: "./assets/img/produtos/item16.jpg",
    icon: "fa-solid fa-bolt",
    disponivel: true,
    destaque: true,
    estoque: 2,
    somente_encomenda: false,
    cores: [
      {
        nome: "Azul Ciano e Amarelo",
        hex: "#00d2ff",
        imagem: "./assets/img/produtos/IMG-20261116-WA0032.jpg"
      },
      {
        nome: "Branco e Roxo",
        hex: "#ffffff",
        imagem: "./assets/img/produtos/1794847551516.jpg"
      }
    ]
  },
  {
    id: 6,
    nome: "Action Figure Ghostface (Pânico)",
    preco: "R$ 59,99",
    categoria: "colecionaveis",
    categoriaNome: "Colecionáveis",
    descricao: "Colecionável detalhado do vilão Ghostface em pose icônica com faca empunhada e manto esculpido com drapeado realista.",
    imagem: "./assets/img/produtos/item17.jpg",
    icon: "fa-solid fa-skull",
    disponivel: true,
    destaque: true,
    estoque: 2,
    somente_encomenda: false
  },
  {
    id: 7,
    nome: "Action Figure Gojo (Jujutsu Kaisen)",
    preco: "R$ 50,00",
    categoria: "colecionaveis",
    categoriaNome: "Colecionáveis",
    descricao: "Satoru Gojo impresso em 3D com a venda nos olhos, cabelo espetado e pose icônica. O feiticeiro mais forte direto pra sua prateleira!",
    imagem: "./assets/img/produtos/gojo.jpg",
    icon: "fa-solid fa-eye",
    disponivel: true,
    destaque: true,
    estoque: 1,
    somente_encomenda: false
  },
  {
    id: 8,
    nome: "Tartaruga Articulada",
    preco: "R$ 25,00",
    categoria: "colecionaveis",
    categoriaNome: "Colecionáveis",
    descricao: "Tartaruga verdinha impressa em 3D com patinhas e cabecinha articuladas. Fofura que mexe de verdade!",
    imagem: "./assets/img/produtos/tartaruga.jpg",
    icon: "fa-solid fa-frog",
    disponivel: true,
    destaque: true,
    estoque: 1,
    somente_encomenda: false
  },
  {
    id: 9,
    nome: "Tag NFC Personalizada",
    preco: "R$ 25,00",
    categoria: "geek",
    categoriaNome: "Geek & Games",
    descricao: "Chaveiro com NFC personalizado com a sua arte e o seu @. É só encostar o celular que abre direto o seu Instagram!",
    imagem: "./assets/img/produtos/tag-nfc-personalizada.jpg",
    icon: "fa-solid fa-wifi",
    disponivel: true,
    destaque: true,
    estoque: 1,
    somente_encomenda: true
  },
  {
    id: 10,
    nome: "Luffy (One Piece) Textura Crochê",
    preco: "R$ 200,00",
    categoria: "colecionaveis",
    categoriaNome: "Colecionáveis",
    descricao: "Luffy impresso em 3D com textura de crochê, chapéu de palha e roupinha vermelha. Gomu Gomu no... Pistol!",
    imagem: "./assets/img/produtos/luffy.jpg",
    icon: "fa-solid fa-hat-cowboy",
    disponivel: true,
    destaque: true,
    estoque: 1,
    somente_encomenda: false
  }
];

let ALL_PRODUCTS = [];
let CATALOG_ITEMS = [];

/**
 * ============================================================================
 * SISTEMA DINÂMICO DE CATEGORIAS E SINCRONIZAÇÃO COM PAGES CMS
 * ============================================================================
 */
const DEFAULT_CATEGORY_METADATA = {
  colecionaveis: { name: "Colecionáveis", emoji: "🐉", icon: "fa-solid fa-dragon" },
  decoracao: { name: "Decoração", emoji: "🌿", icon: "fa-solid fa-seedling" },
  setup: { name: "Setup & Suportes", emoji: "🎧", icon: "fa-solid fa-headphones" },
  personalizados: { name: "Presentes", emoji: "🎁", icon: "fa-solid fa-gift" },
  geek: { name: "Geek & Games", emoji: "🎮", icon: "fa-solid fa-gamepad" },
  iluminacao: { name: "Iluminação & Litofanias", emoji: "💡", icon: "fa-solid fa-lightbulb" },
  utilidades: { name: "Utilidades & Casa", emoji: "🛠️", icon: "fa-solid fa-wrench" },
  cosplay: { name: "Cosplay & Acessórios", emoji: "🎭", icon: "fa-solid fa-mask" },
  miniaturas: { name: "Miniaturas & RPG", emoji: "🎲", icon: "fa-solid fa-dice-d20" }
};

/**
 * Converte qualquer texto de categoria em um identificador slug seguro
 */
function slugifyCategory(str) {
  if (!str) return "outros";
  return str
    .toString()
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Determina o nome legível de exibição da categoria
 */
function getCategoryLabel(category) {
  if (DEFAULT_CATEGORY_METADATA[category]?.name) {
    return DEFAULT_CATEGORY_METADATA[category].name;
  }
  const clean = category.replace(/-/g, " ");
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

/**
 * Determina o emoji adequado para a categoria (seja pré-definida ou nova criada no CMS)
 */
function getCategoryEmoji(category, categoryName = "") {
  if (DEFAULT_CATEGORY_METADATA[category]?.emoji) {
    return DEFAULT_CATEGORY_METADATA[category].emoji;
  }
  const text = (category + " " + categoryName).toLowerCase();
  if (text.includes("drag") || text.includes("figure") || text.includes("colecion")) return "🐉";
  if (text.includes("decor") || text.includes("vaso") || text.includes("plant")) return "🌿";
  if (text.includes("setup") || text.includes("headset") || text.includes("suporte") || text.includes("fone")) return "🎧";
  if (text.includes("present") || text.includes("chaveir") || text.includes("brinde")) return "🎁";
  if (text.includes("game") || text.includes("geek") || text.includes("jog") || text.includes("nerd") || text.includes("control")) return "🎮";
  if (text.includes("luz") || text.includes("litofan") || text.includes("lamp") || text.includes("ilumin")) return "💡";
  if (text.includes("util") || text.includes("ferrament") || text.includes("casa")) return "🛠️";
  if (text.includes("cosplay") || text.includes("mascar") || text.includes("fantasia")) return "🎭";
  if (text.includes("miniat") || text.includes("rpg") || text.includes("dnd")) return "🎲";
  if (text.includes("trofeu") || text.includes("premio") || text.includes("medal")) return "🏆";
  if (text.includes("caneca") || text.includes("copo") || text.includes("cafe")) return "☕";
  if (text.includes("joia") || text.includes("anel") || text.includes("brinco")) return "💎";
  if (text.includes("carro") || text.includes("auto") || text.includes("moto")) return "🚗";
  if (text.includes("pet") || text.includes("cachorro") || text.includes("gato")) return "🐾";
  return "✨";
}

/**
 * Determina o ícone FontAwesome correspondente à categoria
 */
function getCategoryIcon(category, categoryName = "") {
  if (DEFAULT_CATEGORY_METADATA[category]?.icon) {
    return DEFAULT_CATEGORY_METADATA[category].icon;
  }
  const text = (category + " " + categoryName).toLowerCase();
  if (text.includes("drag") || text.includes("figure") || text.includes("colecion")) return "fa-solid fa-dragon";
  if (text.includes("decor") || text.includes("vaso") || text.includes("plant")) return "fa-solid fa-seedling";
  if (text.includes("setup") || text.includes("headset") || text.includes("suporte") || text.includes("fone")) return "fa-solid fa-headphones";
  if (text.includes("present") || text.includes("chaveir") || text.includes("brinde")) return "fa-solid fa-gift";
  if (text.includes("game") || text.includes("geek") || text.includes("jog") || text.includes("nerd") || text.includes("control")) return "fa-solid fa-gamepad";
  if (text.includes("luz") || text.includes("litofan") || text.includes("lamp") || text.includes("ilumin")) return "fa-solid fa-lightbulb";
  if (text.includes("util") || text.includes("ferrament") || text.includes("casa")) return "fa-solid fa-wrench";
  if (text.includes("cosplay") || text.includes("mascar") || text.includes("fantasia")) return "fa-solid fa-mask";
  if (text.includes("miniat") || text.includes("rpg") || text.includes("dnd")) return "fa-solid fa-dice-d20";
  return "fa-solid fa-cube";
}

/**
 * Formata qualquer entrada de preço (ex: 50, "50", "15,50", "15.5", 15.50, "R$ 50,00")
 * garantindo saída padrão visual "R$ 50,00" ou "R$ 15,50".
 */
function parseItemPrice(priceStr) {
  if (typeof priceStr === "number") return priceStr;
  if (!priceStr) return 0;
  let clean = String(priceStr).trim();
  clean = clean.replace(/R\$\s*/gi, "").trim();
  if (clean.includes(",") && clean.includes(".")) {
    clean = clean.replace(/\./g, "").replace(",", ".");
  } else if (clean.includes(",")) {
    clean = clean.replace(",", ".");
  }
  const val = parseFloat(clean);
  return isNaN(val) ? 0 : val;
}

window.formatProductPrice = formatProductPrice;
window.parseItemPrice = parseItemPrice;
window.normalizeProduct = normalizeProduct;
window.renderCatalog = renderCatalog;

function formatProductPrice(val) {
  if (val === undefined || val === null || val === "") return "Consulte";
  if (typeof val === "string" && val.trim().toLowerCase() === "consulte") return "Consulte";
  const num = parseItemPrice(val);
  if (isNaN(num) || (num <= 0 && typeof val === "string" && !val.match(/\d/))) {
    return val;
  }
  return formatBRL(num);
}

/**
 * Categorias sincronizadas com a aba exclusiva do Pages CMS (categorias.json)
 */
let STORE_CATEGORIES = [];

async function loadStoreCategories() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);
    const res = await fetch("./categorias.json?v=" + Date.now(), { cache: "no-store", signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        STORE_CATEGORIES = data.filter(c => c && (c.id || c.nome) && c.ativo !== false);
        window.STORE_CATEGORIES = STORE_CATEGORIES;
      }
    }
  } catch (err) {
    console.warn("Aviso: fetch de categorias.json não completou, usando padrão:", err);
  }
}

window.openDirectWhatsappQuote = function(catName) {
  const msg = `Olá! Estava navegando na vitrine da Cube Forge na categoria "${catName}" e gostaria de encomendar uma peça personalizada. Como funciona?`;
  const url = createWhatsappUrl(SITE_CONFIG.whatsappNumber, msg);
  window.open(url, "_blank");
};

/**
 * Normaliza os dados vindos de produtos.json ou Pages CMS garantindo
 * compatibilidade total com seleção no dropdown E criação de novas categorias.
 */
function normalizeProduct(raw, index) {
  const customCat = (raw.nova_categoria || raw.categoria_personalizada || "").toString().trim();
  let rawCat = "";
  if (typeof raw.categoria === "object" && raw.categoria !== null) {
    rawCat = (raw.categoria.id || raw.categoria.nome || raw.categoria.name || "").toString().trim();
  } else {
    rawCat = (raw.categoria || raw.category || "").toString().trim();
  }

  let categorySlug = "outros";
  let categoryLabel = "";

  // Prioriza nova categoria se tiver sido digitada no CMS
  if (customCat && (rawCat === "nova" || rawCat === "outros" || !rawCat)) {
    categorySlug = slugifyCategory(customCat);
    categoryLabel = customCat;
  } else if (rawCat && rawCat !== "nova") {
    categorySlug = slugifyCategory(rawCat);
    categoryLabel = raw.categoriaNome || raw.categoryName || getCategoryLabel(categorySlug);
  } else if (customCat) {
    categorySlug = slugifyCategory(customCat);
    categoryLabel = customCat;
  } else {
    categorySlug = "outros";
    categoryLabel = raw.categoriaNome || raw.categoryName || "Geral";
  }

  const title = raw.nome || raw.title || "Peça 3D";
  const rawPrice = raw.preco !== undefined ? raw.preco : (raw.price !== undefined ? raw.price : "Consulte");
  const formattedPrice = formatProductPrice(rawPrice);
  const numericPrice = parseItemPrice(rawPrice);
  const desc = raw.descricao || raw.desc || "";

  // Ícone/Emoji customizado ou inteligente (declarado no início para evitar Temporal Dead Zone / ReferenceError)
  let icon = raw.categoria_icone || raw.icon || "";

  // Sincroniza com STORE_CATEGORIES (definidas na aba exclusiva do Pages CMS)
  if (Array.isArray(STORE_CATEGORIES) && STORE_CATEGORIES.length > 0) {
    const matched = STORE_CATEGORIES.find(c => {
      const cid = slugifyCategory(c.id);
      const cname = slugifyCategory(c.nome);
      return cid === categorySlug || cname === categorySlug;
    });
    if (matched) {
      categorySlug = slugifyCategory(matched.id || matched.nome);
      categoryLabel = matched.nome || categoryLabel;
      if (matched.icone) {
        icon = matched.icone.includes("fa-") ? matched.icone : getCategoryIcon(categorySlug, categoryLabel);
      }
    }
  }

  if (!icon) {
    icon = getCategoryIcon(categorySlug, categoryLabel);
  }

  let image = normalizeMediaPath(raw.imagem || raw.image || raw.foto || "");

  // Extrai vídeos, GIFs e fotos extras do Pages CMS (raw.midias, raw.galeria, raw.videos, etc.)
  const extraRaw = raw.midias ?? raw.galeria ?? raw.midias_extras ?? raw.videos ?? raw.video ?? raw.gifs ?? raw.gif ?? [];
  const rawExtraArray = Array.isArray(extraRaw) ? extraRaw : (extraRaw ? [extraRaw] : []);
  const midias = [];
  rawExtraArray.forEach(entry => {
    const val = typeof entry === "string"
      ? entry
      : (entry && typeof entry === "object" ? (entry.url || entry.src || entry.arquivo || entry.imagem || entry.video || "") : "");
    const normalized = normalizeMediaPath(val);
    if (normalized && normalized !== image && !midias.includes(normalized)) {
      midias.push(normalized);
    }
  });

  // Se não houver foto principal, usa a primeira foto/GIF extra ou o primeiro vídeo da galeria
  if (!image && midias.length > 0) {
    const firstNonVideo = midias.find(m => !isVideoMedia(m));
    image = firstNonVideo || midias[0];
  }

  const gallery = [];
  if (image) gallery.push(image);
  midias.forEach(m => {
    if (!gallery.includes(m)) gallery.push(m);
  });

  const coresNormalized = (function() {
    if (Array.isArray(raw.cores) && raw.cores.length > 0) {
      return raw.cores.map(c => {
        if (typeof c === "string") return { nome: c.trim(), hex: inferColorHex(c.trim()), imagem: image };
        const nome = (c.nome || c.name || "Cor").trim();
        const rawHex = (c.hex_personalizado || c.hex || c.cor || "").toString().trim();
        const hex = inferColorHex(nome, rawHex);
        const img = normalizeMediaPath(c.imagem || c.image || c.midia || "") || image;
        const rawPreco = c.preco !== undefined ? c.preco : (c.price !== undefined ? c.price : null);
        return { nome, hex, imagem: img, preco: rawPreco !== null ? formatProductPrice(rawPreco) : null, numericPrice: rawPreco !== null ? parseItemPrice(rawPreco) : null };
      });
    }
    return [];
  })();

  const hasVideo = gallery.some(u => getMediaType(u) === "video") || coresNormalized.some(c => isVideoMedia(c.imagem));
  const hasGif = gallery.some(u => getMediaType(u) === "gif") || coresNormalized.some(c => getMediaType(c.imagem) === "gif");

  const id = raw.id !== undefined && raw.id !== null ? Number(raw.id) : (index + 1);
  const isAvailable = raw.disponivel !== undefined ? Boolean(raw.disponivel) : (raw.available !== undefined ? Boolean(raw.available) : true);
  const isDestaque = raw.destaque !== undefined 
    ? Boolean(raw.destaque) 
    : (raw.em_destaque !== undefined 
       ? Boolean(raw.em_destaque) 
       : (raw.showroom !== undefined 
          ? Boolean(raw.showroom) 
          : true));
  const stock = Math.max(0, parseInt(raw.estoque ?? raw.stock ?? raw.estoque_pronta_entrega ?? 0, 10) || 0);
  const isOrderOnly = raw.somente_encomenda !== undefined 
    ? Boolean(raw.somente_encomenda) 
    : (raw.sob_encomenda !== undefined 
       ? Boolean(raw.sob_encomenda) 
       : false);

  return {
    id,
    nome: title,
    title,
    preco: formattedPrice,
    price: formattedPrice,
    numericPrice: numericPrice,
    categoria: categorySlug,
    category: categorySlug,
    categoriaNome: categoryLabel,
    categoryName: categoryLabel,
    descricao: desc,
    desc,
    imagem: image,
    image,
    midias,
    gallery,
    hasVideo,
    hasGif,
    icon: icon,
    categoria_icone: raw.categoria_icone || "",
    nova_categoria: raw.nova_categoria || "",
    disponivel: isAvailable,
    destaque: isDestaque,
    somente_encomenda: isOrderOnly,
    sob_encomenda: isOrderOnly,
    estoque: stock,
    prontaEntrega: !isOrderOnly && stock > 0,
    cores: coresNormalized
  };
}

// Inicializa previamente com fallback para evitar qualquer tela vazia antes do fetch
ALL_PRODUCTS = FALLBACK_CATALOG_ITEMS.map((item, idx) => normalizeProduct(item, idx));
CATALOG_ITEMS = ALL_PRODUCTS.filter(item => item.disponivel);

/**
 * Renderiza dinamicamente as abas de filtro a partir das categorias reais dos produtos
 * Mantém tudo rigorosamente em 1 linha. No PC, se houver muitas categorias, exibe botão "Mais ⌄" estilo AliExpress.
 */
function renderFilterTabs(preferredCategory = null) {
  const container = document.getElementById("filter-tabs-container");
  if (!container) return;

  // Categoria ativa atual
  let activeCategory = preferredCategory;
  if (!activeCategory) {
    const currentActiveBtn = container.querySelector(".filter-btn.active") || container.querySelector(".filter-dropdown-item.active");
    activeCategory = currentActiveBtn ? currentActiveBtn.getAttribute("data-category") : "all";
  }

  // Agrupa categorias únicas a partir de STORE_CATEGORIES (Pages CMS) e produtos disponíveis
  const categoryMap = new Map();
  const hasReadyStock = CATALOG_ITEMS.some(item => item.estoque > 0);

  // 1. Prioriza as categorias gerenciadas na aba exclusiva do Pages CMS (categorias.json)
  if (Array.isArray(STORE_CATEGORIES) && STORE_CATEGORIES.length > 0) {
    const sortedCats = [...STORE_CATEGORIES].sort((a, b) => (Number(a.ordem) || 99) - (Number(b.ordem) || 99));
    sortedCats.forEach(cat => {
      if (cat.ativo === false) return;
      const slug = slugifyCategory(cat.id || cat.nome);
      let emoji = "";
      if (cat.icone && cat.icone.length <= 4 && !cat.icone.includes("fa-")) {
        emoji = cat.icone;
      } else {
        emoji = getCategoryEmoji(slug, cat.nome);
      }
      categoryMap.set(slug, {
        slug: slug,
        name: cat.nome || getCategoryLabel(slug),
        emoji: emoji,
        icon: (cat.icone && cat.icone.includes("fa-")) ? cat.icone : getCategoryIcon(slug, cat.nome)
      });
    });
  }

  // 2. Inclui categorias presentes nos produtos se ainda não estiverem no map
  CATALOG_ITEMS.forEach(item => {
    const slug = item.categoria || item.category;
    if (!slug) return;
    if (!categoryMap.has(slug)) {
      const meta = DEFAULT_CATEGORY_METADATA[slug] || {};
      let emoji = "";
      if (item.categoria_icone && item.categoria_icone.length <= 4 && !item.categoria_icone.includes("fa-")) {
        emoji = item.categoria_icone;
      } else {
        emoji = meta.emoji || getCategoryEmoji(slug, item.categoryName);
      }

      categoryMap.set(slug, {
        slug: slug,
        name: item.categoriaNome || item.categoryName || meta.name || slug,
        emoji: emoji,
        icon: item.icon || meta.icon || "fa-solid fa-cube"
      });
    }
  });

  // Se a categoria selecionada não existir mais, volta para "all"
  if (activeCategory !== "all" && activeCategory !== "pronta-entrega" && !categoryMap.has(activeCategory)) {
    activeCategory = "all";
  }
  if (activeCategory === "pronta-entrega" && !hasReadyStock) {
    activeCategory = "all";
  }

  // Monta lista de abas ordenada
  const allTabs = [
    { slug: "all", name: "Todos", emoji: "✨", isReady: false }
  ];

  if (hasReadyStock) {
    allTabs.push({ slug: "pronta-entrega", name: "Pronta Entrega", emoji: "⚡", isReady: true });
  }

  categoryMap.forEach(cat => {
    allTabs.push({ slug: cat.slug, name: cat.name, emoji: cat.emoji, isReady: false });
  });

  const isMobile = window.innerWidth < 768;
  let html = "";

  if (isMobile) {
    // No celular: todos os botões em linha única com design JellyRadio e deslizamento horizontal nativo
    allTabs.forEach((tab, i) => {
      const isActive = activeCategory === tab.slug;
      if (tab.isReady) {
        html += `
          <button class="filter-btn filter-btn-ready jelly-radio__chip ${isActive ? 'active' : ''}" 
            data-category="pronta-entrega" 
            role="radio" 
            aria-checked="${isActive ? 'true' : 'false'}" 
            tabindex="${isActive ? '0' : '-1'}"
            data-on="${isActive ? 'true' : 'false'}" 
            title="Filtrar apenas peças com envio imediato">
            <span class="jelly-radio__skin">
              <span class="jelly-radio__icon"><span class="stock-pulse-dot"></span> ⚡</span>
              <span class="jelly-radio__label">Pronta Entrega</span>
            </span>
          </button>
        `;
      } else {
        html += `
          <button class="filter-btn jelly-radio__chip ${isActive ? 'active' : ''}" 
            data-category="${tab.slug}" 
            role="radio" 
            aria-checked="${isActive ? 'true' : 'false'}" 
            tabindex="${isActive ? '0' : '-1'}"
            data-on="${isActive ? 'true' : 'false'}">
            <span class="jelly-radio__skin">
              <span class="jelly-radio__icon">${tab.emoji}</span>
              <span class="jelly-radio__label">${tab.name}</span>
            </span>
          </button>
        `;
      }
    });
  } else {
    // No PC / Desktop: linha única com limite visível e menu dropdown "Mais ⌄" no final (Estilo AliExpress)
    let maxVisible = 5;
    if (window.innerWidth < 992) {
      maxVisible = 3;
    } else if (window.innerWidth < 1200) {
      maxVisible = 4;
    }

    const visibleTabs = allTabs.length > maxVisible ? allTabs.slice(0, maxVisible) : allTabs;
    const overflowTabs = allTabs.length > maxVisible ? allTabs.slice(maxVisible) : [];

    // Renderiza botões visíveis JellyRadio
    visibleTabs.forEach((tab, i) => {
      const isActive = activeCategory === tab.slug;
      if (tab.isReady) {
        html += `
          <button class="filter-btn filter-btn-ready jelly-radio__chip ${isActive ? 'active' : ''}" 
            data-category="pronta-entrega" 
            role="radio" 
            aria-checked="${isActive ? 'true' : 'false'}" 
            tabindex="${isActive ? '0' : '-1'}"
            data-on="${isActive ? 'true' : 'false'}" 
            title="Filtrar apenas peças com envio imediato">
            <span class="jelly-radio__skin">
              <span class="jelly-radio__icon"><span class="stock-pulse-dot"></span> ⚡</span>
              <span class="jelly-radio__label">Pronta Entrega</span>
            </span>
          </button>
        `;
      } else {
        html += `
          <button class="filter-btn jelly-radio__chip ${isActive ? 'active' : ''}" 
            data-category="${tab.slug}" 
            role="radio" 
            aria-checked="${isActive ? 'true' : 'false'}" 
            tabindex="${isActive ? '0' : '-1'}"
            data-on="${isActive ? 'true' : 'false'}">
            <span class="jelly-radio__skin">
              <span class="jelly-radio__icon">${tab.emoji}</span>
              <span class="jelly-radio__label">${tab.name}</span>
            </span>
          </button>
        `;
      }
    });

    // Se houver itens excedentes, renderiza o botão "Mais ⌄" com menu popover estilo AliExpress
    if (overflowTabs.length > 0) {
      const activeOverflowItem = overflowTabs.find(t => t.slug === activeCategory);
      const isMoreActive = !!activeOverflowItem;
      const moreBtnLabel = isMoreActive ? `Mais: ${activeOverflowItem.emoji} ${activeOverflowItem.name}` : "Mais";

      html += `
        <div class="filter-more-wrapper" id="filter-more-wrapper">
          <button class="filter-btn filter-btn-more jelly-radio__chip ${isMoreActive ? 'active' : ''}" 
            id="filter-btn-more" 
            type="button" 
            role="button"
            aria-expanded="false" 
            data-on="${isMoreActive ? 'true' : 'false'}"
            title="Ver mais categorias">
            <span class="jelly-radio__skin">
              <span class="jelly-radio__label more-label">${moreBtnLabel}</span>
              <i class="fa-solid fa-chevron-down more-chevron"></i>
            </span>
          </button>
          <div class="filter-more-dropdown" id="filter-more-dropdown" role="menu">
            ${overflowTabs.map(t => {
              const isActive = activeCategory === t.slug;
              return `
                <button class="filter-dropdown-item ${isActive ? 'active' : ''}" data-category="${t.slug}" role="menuitem">
                  <span>${t.emoji} ${t.name}</span>
                  <i class="fa-solid fa-check dropdown-item-check"></i>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }
  }

  container.innerHTML = html;

  // Reconecta os eventos de clique, dropdown e scroll
  setupFilterButtons();
}

/**
 * Busca produtos.json dinamicamente via fetch e atualiza a interface
 */
/**
 * ============================================================================
 * CONFIGURAÇÕES GERAIS E MODO DE MANUTENÇÃO (Pages CMS)
 * ============================================================================
 */
let SITE_SETTINGS = {
  habilitar_compra_online: true,
  modo_manutencao: false,
  titulo_manutencao: "Estamos em Manutenção",
  subtitulo_manutencao: "Voltamos em breve com novidades!",
  mensagem_manutencao: "Estamos realizando ajustes em nossos equipamentos, estoque e catálogo para trazer peças exclusivas com a máxima qualidade. Nossas compras online voltam em breve!\n\nEnquanto isso, você pode encomendar, orçar ou tirar dúvidas diretamente pelo nosso WhatsApp ou Instagram.",
  previsao_retorno: "Voltamos em breve!"
};

function isOnlineCheckoutEnabled() {
  return SITE_SETTINGS.habilitar_compra_online !== false;
}

function applyOnlineCheckoutMode(isEnabled) {
  document.body.classList.toggle("online-checkout-disabled", !isEnabled);
  document.body.classList.toggle("online-checkout-enabled", isEnabled);

  // Ajusta pílula 3 e label da pílula 2 no carrinho
  const pill2 = document.getElementById("cart-step-pill-2");
  const pill3 = document.getElementById("cart-step-pill-3");
  if (pill2) {
    const label = pill2.querySelector(".step-label");
    if (label) label.textContent = isEnabled ? "Pagamento" : "Finalizar";
    pill2.title = isEnabled ? "Escolher forma de pagamento" : "Finalizar pedido no WhatsApp";
  }
  if (pill3) {
    pill3.style.display = isEnabled ? "inline-flex" : "none";
  }

  // Ajusta notas da etapa 1
  const installmentsNote = document.querySelector(".summary-installments-note");
  if (installmentsNote) {
    if (!isEnabled) {
      installmentsNote.innerHTML = '<i class="fa-brands fa-whatsapp"></i> Finalização rápida e sem burocracia via WhatsApp';
    } else {
      installmentsNote.innerHTML = '<i class="fa-solid fa-credit-card"></i> Em até 12x no cartão ou Pix na próxima etapa';
    }
  }

  const shippingLabel = document.getElementById("step1-shipping-label");
  if (shippingLabel) {
    if (!isEnabled) {
      shippingLabel.textContent = "A combinar no WhatsApp ›";
    } else {
      shippingLabel.textContent = "A calcular na etapa de entrega ›";
    }
  }

  // Se os produtos já estiverem carregados, atualiza catálogo e showroom
  if (typeof renderCatalogProducts === "function" && Array.isArray(ALL_PRODUCTS) && ALL_PRODUCTS.length > 0) {
    const activeFilter = (typeof currentFilter !== "undefined" && currentFilter) ? currentFilter : "todos";
    if (typeof filterCatalogProducts === "function") {
      filterCatalogProducts(activeFilter);
    }
  }

  if (typeof initShowroomCarousel === "function" && Array.isArray(ALL_PRODUCTS) && ALL_PRODUCTS.length > 0) {
    initShowroomCarousel();
  }

  // Se o carrinho estiver aberto na etapa 3 e compra online foi desativada, recua para a etapa 2
  if (!isEnabled && currentCartStep === 3) {
    setCartStep(2);
  }
}

async function loadSiteSettings() {
  const urlParams = new URLSearchParams(window.location.search);
  const paramManutencao = urlParams.get("manutencao") || urlParams.get("maintenance");
  const paramCompraOnline = urlParams.get("compra_online") || urlParams.get("online_checkout");

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);
    const res = await fetch("./configuracoes.json?v=" + Date.now(), { cache: "no-store", signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === "object") {
        SITE_SETTINGS = { ...SITE_SETTINGS, ...data };
        if (typeof data.habilitar_compra_online === "boolean") {
          SITE_SETTINGS.habilitar_compra_online = data.habilitar_compra_online;
        } else if (typeof data.compra_online_ativa === "boolean") {
          SITE_SETTINGS.habilitar_compra_online = data.compra_online_ativa;
        }
        if (data.cep_origem) SITE_CONFIG.cepOrigem = data.cep_origem.replace(/\D/g, "");
        if (data.melhorenvio_token) SITE_CONFIG.melhorEnvioToken = data.melhorenvio_token.trim();
        if (typeof data.melhorenvio_sandbox === "boolean") SITE_CONFIG.melhorEnvioSandbox = data.melhorenvio_sandbox;
      }
    }
  } catch (err) {
    console.warn("Aviso: fetch de configuracoes.json não completou, usando padrão:", err);
  }

  // Permite testar e pré-visualizar via URL (?manutencao=1 para forçar ativo, ?manutencao=0 para desativar)
  if (paramManutencao === "1" || paramManutencao === "true") {
    SITE_SETTINGS.modo_manutencao = true;
  } else if (paramManutencao === "0" || paramManutencao === "false") {
    SITE_SETTINGS.modo_manutencao = false;
  }

  // Permite testar compra online via URL (?compra_online=1 ou ?compra_online=0)
  if (paramCompraOnline === "0" || paramCompraOnline === "false") {
    SITE_SETTINGS.habilitar_compra_online = false;
  } else if (paramCompraOnline === "1" || paramCompraOnline === "true") {
    SITE_SETTINGS.habilitar_compra_online = true;
  }

  applyOnlineCheckoutMode(Boolean(SITE_SETTINGS.habilitar_compra_online));
  applyMaintenanceMode(Boolean(SITE_SETTINGS.modo_manutencao));
}

/**
 * BLINDAGEM MÁXIMA DO MODO DE MANUTENÇÃO (À prova de Inspecionar Elemento e DevTools)
 * - Desanexa fisicamente todo o site do DOM (navbar, hero, catálogo, showroom, carrinho, etc.)
 *   deixando no document.body EXCLUSIVAMENTE o painel de manutenção.
 * - Ativa MutationObserver contra adulteração ou exclusão de nós via console/elementos.
 * - Bloqueia teclas de desenvolvedor (F12, Ctrl+Shift+I, Ctrl+U) e botão direito durante manutenção.
 * - Ao desativar, restaura os elementos intactos ao DOM.
 */
let __maintenanceObserver = null;
let __detachedAppNodes = [];

function applyMaintenanceMode(isActive) {
  const overlay = document.getElementById("maintenance-overlay");

  if (isActive) {
    document.body.classList.add("body-maintenance");

    // Fecha modais e carrinhos
    if (typeof window.closeCart === "function") window.closeCart();
    if (typeof window.closeDirectBuyModal === "function") window.closeDirectBuyModal();
    if (typeof window.closeProductModal === "function") window.closeProductModal();

    // Atualiza os textos dinâmicos do Pages CMS
    const titleEl = document.getElementById("maintenance-title");
    if (titleEl && SITE_SETTINGS.titulo_manutencao) titleEl.textContent = SITE_SETTINGS.titulo_manutencao;

    const subtitleEl = document.getElementById("maintenance-subtitle");
    if (subtitleEl && SITE_SETTINGS.subtitulo_manutencao) subtitleEl.textContent = SITE_SETTINGS.subtitulo_manutencao;

    const messageEl = document.getElementById("maintenance-message");
    if (messageEl && SITE_SETTINGS.mensagem_manutencao) messageEl.textContent = SITE_SETTINGS.mensagem_manutencao;

    const returnTextEl = document.getElementById("maintenance-return-text");
    if (returnTextEl && SITE_SETTINGS.previsao_retorno) returnTextEl.textContent = SITE_SETTINGS.previsao_retorno;

    // Configura o link do WhatsApp na tela de manutenção
    const zapBtn = document.getElementById("maintenance-whatsapp-btn");
    if (zapBtn) {
      const zapMsg = "Olá! Vi que o site da Cube Forge está em manutenção e gostaria de tirar uma dúvida / fazer um pedido direto por aqui.";
      zapBtn.href = createWhatsappUrl(SITE_CONFIG.whatsappNumber, zapMsg);
    }

    if (overlay) {
      overlay.classList.add("active");
      overlay.setAttribute("aria-hidden", "false");
    }

    // Se o intro loader ainda estiver no DOM, oculta-o imediatamente para exibir a manutenção
    const introLoader = document.getElementById("site-intro-loader");
    if (introLoader) {
      introLoader.style.display = "none";
      introLoader.classList.add("intro-hidden");
    }

    // 1. DESMONTAGEM FÍSICA DO DOM:
    // Remove do body todos os elementos da loja exceto o overlay de manutenção e os scripts.
    // Assim, mesmo inspecionando o elemento, NADA do site existe na árvore DOM!
    if (__detachedAppNodes.length === 0) {
      const children = Array.from(document.body.childNodes);
      children.forEach(node => {
        if (node.id === "maintenance-overlay" || node.tagName === "SCRIPT") {
          return;
        }
        __detachedAppNodes.push(node);
        document.body.removeChild(node);
      });
    }

    // 2. ATIVA MUTATION OBSERVER PARA ANTI-TAMPERING:
    if (!__maintenanceObserver && window.MutationObserver) {
      __maintenanceObserver = new MutationObserver(() => {
        if (!document.body.classList.contains("body-maintenance")) {
          document.body.classList.add("body-maintenance");
        }
        const ov = document.getElementById("maintenance-overlay");
        if (!ov || !document.body.contains(ov)) {
          location.reload();
        } else if (!ov.classList.contains("active")) {
          ov.classList.add("active");
        }
      });
      __maintenanceObserver.observe(document.body, { attributes: true, childList: true, subtree: true });
    }

    // 3. BLOQUEIO DE ATALHOS DE INSPEÇÃO E MENU DE CONTEXTO
    if (!window.__maintenanceKeyHandler) {
      window.__maintenanceKeyHandler = function(e) {
        if (
          e.key === "F12" ||
          (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "i" || e.key === "J" || e.key === "j" || e.key === "C" || e.key === "c")) ||
          (e.ctrlKey && (e.key === "U" || e.key === "u"))
        ) {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }
      };
      window.__maintenanceContextHandler = function(e) {
        e.preventDefault();
        return false;
      };
      window.addEventListener("keydown", window.__maintenanceKeyHandler, true);
      window.addEventListener("contextmenu", window.__maintenanceContextHandler, true);
    }

  } else {
    // DESATIVAÇÃO E RESTAURAÇÃO:
    if (__maintenanceObserver) {
      __maintenanceObserver.disconnect();
      __maintenanceObserver = null;
    }
    if (window.__maintenanceKeyHandler) {
      window.removeEventListener("keydown", window.__maintenanceKeyHandler, true);
      window.removeEventListener("contextmenu", window.__maintenanceContextHandler, true);
      window.__maintenanceKeyHandler = null;
      window.__maintenanceContextHandler = null;
    }

    // Restaura os elementos desmontados de volta ao DOM na ordem original
    if (__detachedAppNodes.length > 0) {
      const refNode = document.getElementById("maintenance-overlay") || document.body.firstChild;
      __detachedAppNodes.forEach(node => {
        document.body.insertBefore(node, refNode);
      });
      __detachedAppNodes = [];
    }

    document.body.classList.remove("body-maintenance");
    if (overlay) {
      overlay.classList.remove("active");
      overlay.setAttribute("aria-hidden", "true");
    }
  }
}

async function loadProductsData() {
  // Carrega categorias gerenciadas na aba exclusiva do Pages CMS
  await loadStoreCategories();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const response = await fetch('./produtos.json?v=' + Date.now(), { cache: 'no-store', headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate' }, signal: controller.signal });
    clearTimeout(timeoutId);
    if (!response.ok) {
      throw new Error(`Status ${response.status}`);
    }
    const data = await response.json();
    if (Array.isArray(data) && data.length > 0) {
      ALL_PRODUCTS = data.map((item, idx) => {
        try {
          return normalizeProduct(item, idx);
        } catch (normErr) {
          console.error("Erro ao normalizar produto " + idx + ":", normErr);
          return null;
        }
      }).filter(Boolean);
      CATALOG_ITEMS = ALL_PRODUCTS.filter(item => item.disponivel);
      console.log(`[Cube Forge] ${CATALOG_ITEMS.length} produtos carregados com sucesso do produtos.json!`);
    }
  } catch (err) {
    console.warn("Aviso: fetch de produtos.json não completou, usando catálogo fallback local:", err);
    if (!CATALOG_ITEMS || CATALOG_ITEMS.length === 0) {
      ALL_PRODUCTS = FALLBACK_CATALOG_ITEMS.map((item, idx) => normalizeProduct(item, idx));
      CATALOG_ITEMS = ALL_PRODUCTS.filter(item => item.disponivel);
    }
  }

  // Sincroniza abas de filtro dinâmicas com as categorias presentes nos produtos
  const currentActiveBtn = document.querySelector(".filter-btn.active");
  const currentCategory = currentActiveBtn ? currentActiveBtn.getAttribute("data-category") : "all";

  renderFilterTabs(currentCategory);
  renderCatalog(currentCategory || "all");
  setupHeroSlider();
  syncCartWithCatalog();
  updateCartUI();
}

// ============================================================================
// INICIALIZAÇÃO DA PÁGINA
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  setupSiteIntroLoader();
  loadSiteSettings();
  setupBrandInfo();
  renderFilterTabs("all");
  renderCatalog("all");
  setupModal();
  setupSmoothScroll();
  setupHeroSlider();
  setupFaqAccordion();
  loadCart();
  setupCartListeners();
  initInteractiveMotion();
  loadProductsData();
  setupGradientTextComponent();
  setupMobileFloatingActionsVisibility();
});
/**
 * Componente GradientText (Inspirado no React Bits)
 * Preenche o texto com gradiente dinâmico com variantes 'flow', 'linear' ou 'conic',
 * bloom glow suave e seguimento elástico do cursor via springs
 */
function initGradientText(el, options = {}) {
  if (!el) return null;

  const VARIANTS = ['linear', 'flow', 'conic'];
  const ANGLES = { horizontal: 90, vertical: 180, diagonal: 135 };
  const TAU = Math.PI * 2;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  const colors = options.colors || ['#ff8533', '#ff5500', '#ffffff', '#00d2ff', '#00f5a0'];
  const palette = colors.length > 1 ? colors : [colors[0] || '#ffffff', colors[0] || '#ffffff'];
  const speed = Math.max(0.2, options.animationSpeed || 7);
  const variant = VARIANTS.includes(options.variant) ? options.variant : 'flow';
  const angle = options.direction ? (ANGLES[options.direction] || 135) : (options.angle || 135);
  const scale = clamp(options.scale || 2.8, 1, 6);
  const yoyo = options.yoyo ?? true;
  const initialGlow = clamp(options.glow ?? 0.45, 0, 1);
  const followPointer = options.followPointer ?? true;
  const pauseOnHover = options.pauseOnHover ?? false;

  // Destrói instância anterior no elemento se houver
  if (el._gtInstance && typeof el._gtInstance.destroy === 'function') {
    try { el._gtInstance.destroy(); } catch (e) {}
  }

  // Garante que a estrutura interna contenha __inner, __content e __glow
  let contentSpan = el.querySelector('.gradient-text__content');
  let glowSpan = el.querySelector('.gradient-text__glow');

  if (!contentSpan) {
    const rawText = el.dataset.gtText || (contentSpan ? contentSpan.textContent.trim() : el.textContent.trim());
    el.dataset.gtText = rawText;
    el.innerHTML = `
      <span class="gradient-text__inner">
        <span class="gradient-text__content">${rawText}</span>
        <span class="gradient-text__glow" aria-hidden="true">${rawText}</span>
      </span>
    `;
    contentSpan = el.querySelector('.gradient-text__content');
    glowSpan = el.querySelector('.gradient-text__glow');
  }

  el.classList.add('gradient-text');
  el.style.setProperty('--gt-border', `${options.borderWidth || 1.5}px`);
  el.style.setProperty('--gt-glow', initialGlow);

  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const state = { time: 0, inside: false, visible: true, x: 0.5, y: 0.5, px: 0.5, py: 0.5, vx: 0, vy: 0, pull: 0 };
  let raf = 0;
  let last = 0;
  let alive = true;

  const paint = () => {
    const list = palette;
    const cycle = state.time / speed;
    let image;

    if (variant === 'flow') {
      const blobs = list.map((color, i) => {
        const spin = cycle * TAU;
        const rate = 0.55 + ((i * 0.618) % 1) * 0.5;
        let x = 50 + 44 * Math.sin(spin * rate + i * 2.1);
        let y = 50 + 40 * Math.sin(spin * (rate * 0.83 + 0.21) + i * 1.3);
        if (i === 0) {
          x += (state.px * 100 - x) * state.pull;
          y += (state.py * 100 - y) * state.pull;
        }
        return `radial-gradient(ellipse ${(22 + 12 * scale).toFixed(1)}% ${(60 + 30 * scale).toFixed(1)}% at ${x.toFixed(2)}% ${y.toFixed(2)}%, ${color} 0%, transparent 100%)`;
      });
      image = `${blobs.join(', ')}, linear-gradient(${angle}deg, ${list.join(', ')})`;
    } else if (variant === 'conic') {
      const sway = yoyo ? Math.sin(cycle * Math.PI) * 50 : cycle * 360;
      const cx = 50 + (state.px * 100 - 50) * state.pull;
      const cy = 260 + (state.py * 100 - 260) * state.pull;
      image = `repeating-conic-gradient(from ${(sway - 30).toFixed(2)}deg at ${cx.toFixed(2)}% ${cy.toFixed(2)}%, ${[...list, list[0]].map((color, i) => `${color} ${((i / list.length) * 60 * (3 / scale)).toFixed(2)}deg`).join(', ')})`;
    } else {
      const loop = [...list, list[0]];
      const period = 100 * scale;
      let offset;
      if (yoyo) {
        const swing = cycle % 2;
        const t = swing < 1 ? swing : 2 - swing;
        offset = (0.5 - Math.cos(Math.PI * t) / 2) * (period - 100);
      } else {
        offset = (cycle % 1) * period;
      }
      offset += (state.px - 0.5) * period * 0.5 * state.pull;
      const stops = loop.map((color, i) => `${color} ${((i / (loop.length - 1)) * period - offset).toFixed(2)}%`);
      image = `repeating-linear-gradient(${angle}deg, ${stops.join(', ')})`;
    }

    el.style.setProperty('--gt-gradient', image);
  };

  const tick = now => {
    raf = 0;
    if (!alive) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;

    const paused = reduce || (pauseOnHover && state.inside);
    if (!paused) state.time += dt;

    const target = followPointer && state.inside ? 1 : 0;
    state.pull += (target - state.pull) * (1 - Math.exp(-dt * 6));
    const stiffness = 160;
    state.vx += ((state.x - state.px) * stiffness - state.vx * 2 * Math.sqrt(stiffness)) * dt;
    state.vy += ((state.y - state.py) * stiffness - state.vy * 2 * Math.sqrt(stiffness)) * dt;
    state.px += state.vx * dt;
    state.py += state.vy * dt;

    paint();

    const settling = Math.abs(state.pull - target) > 0.001 || Math.abs(state.vx) + Math.abs(state.vy) > 0.001;
    if (!state.visible || (paused && !settling)) return;
    raf = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (raf || !alive) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const locate = event => {
    const rect = el.getBoundingClientRect();
    state.x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    state.y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
  };

  const onEnter = event => {
    locate(event);
    if (!state.inside) {
      state.px = state.x;
      state.py = state.y;
    }
    state.inside = true;
    el.style.setProperty('--gt-glow', '0.88');
    wake();
  };

  const onMove = event => {
    locate(event);
    wake();
  };

  const onLeave = () => {
    state.inside = false;
    el.style.setProperty('--gt-glow', initialGlow);
    wake();
  };

  const observer = new IntersectionObserver(entries => {
    state.visible = entries.some(entry => entry.isIntersecting);
    if (state.visible) wake();
  });
  observer.observe(el);

  const parentTitle = el.closest('.desktop-hero-title') || el;
  parentTitle.addEventListener('pointerenter', onEnter);
  parentTitle.addEventListener('pointermove', onMove);
  parentTitle.addEventListener('pointerleave', onLeave);

  paint();
  wake();

  const instance = {
    destroy: () => {
      alive = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      parentTitle.removeEventListener('pointerenter', onEnter);
      parentTitle.removeEventListener('pointermove', onMove);
      parentTitle.removeEventListener('pointerleave', onLeave);
    }
  };
  el._gtInstance = instance;
  return instance;
}

function setupGradientTextComponent() {
  const el = document.getElementById('hero-gradient-text') || document.querySelector('.desktop-hero-title .gradient-text');
  if (el) {
    initGradientText(el, {
      colors: ['#ff8533', '#ff5500', '#ffffff', '#00d2ff', '#00f5a0'],
      animationSpeed: 7,
      variant: 'flow',
      angle: 135,
      scale: 2.8,
      glow: 0.45,
      followPointer: true,
      pauseOnHover: false
    });
  }

  // Se houver brand-forge no mobile, aplica o gradiente dinâmico com cores quentes da marca
  const mobileBrandForge = document.querySelector('.brand-name .brand-forge');
  if (mobileBrandForge) {
    initGradientText(mobileBrandForge, {
      colors: ['#ff8533', '#ffaa00', '#ffffff', '#ff5500', '#ff3300'],
      animationSpeed: 5,
      variant: 'flow',
      angle: 135,
      scale: 2.2,
      glow: 0.48,
      followPointer: false,
      pauseOnHover: false
    });
  }
}

/**
 * Controla a visibilidade dos botões flutuantes no mobile para não sobrepor o Hero
 */
function setupMobileFloatingActionsVisibility() {
  const waContainer = document.querySelector('.floating-whatsapp-container');
  const cartContainer = document.getElementById('mobile-cart-container');
  if (!waContainer && !cartContainer) return;

  const update = () => {
    if (window.innerWidth >= 992) {
      if (waContainer) waContainer.classList.remove('floating-bottom-hidden');
      if (cartContainer) cartContainer.classList.remove('floating-bottom-hidden');
      return;
    }

    // Identificar o Hero e os botões de ação do Hero
    const heroBtn = document.getElementById('hero-whatsapp-btn');
    const heroActions = document.querySelector('.action-buttons-group');
    const heroSection = document.querySelector('.hero-mobile-content') || document.querySelector('.hero-section');

    let isHeroInView = false;
    if (heroBtn) {
      const rect = heroBtn.getBoundingClientRect();
      // O botão do WhatsApp do Hero ainda está no viewport ou visível antes do usuário rolar além dele
      isHeroInView = rect.bottom > 25;
    } else if (heroActions) {
      const rect = heroActions.getBoundingClientRect();
      isHeroInView = rect.bottom > 25;
    } else if (heroSection) {
      const rect = heroSection.getBoundingClientRect();
      isHeroInView = rect.bottom > 80;
    } else {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      isHeroInView = scrollY < 320;
    }

    // Enquanto o usuário estiver no Hero ou o botão principal estiver visível,
    // os botões flutuantes ficam 100% ocultos para nunca sobrepor o CTA "Fazer Pedido no WhatsApp".
    if (waContainer) {
      if (isHeroInView) {
        waContainer.classList.add('floating-bottom-hidden');
      } else {
        waContainer.classList.remove('floating-bottom-hidden');
      }
    }

    // Carrinho: no Hero fica sempre oculto para manter o visual limpo e sem sobreposição.
    if (cartContainer) {
      if (isHeroInView) {
        cartContainer.classList.add('floating-bottom-hidden');
      } else {
        cartContainer.classList.remove('floating-bottom-hidden');
      }
    }
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  
  // Atualizações imediatas e sincronizadas
  update();
  setTimeout(update, 50);
  setTimeout(update, 300);
  setTimeout(update, 900);
  setTimeout(update, 1500);
  setTimeout(update, 2500);
}


/**
 * Aplica os dados configurados (WhatsApp, Instagram, Nome) nos links da página
 */
function setupBrandInfo() {
  const { whatsappNumber, whatsappDisplay, whatsappBusinessLink, instagramUser, defaultWhatsappMsg, customIdeaWhatsappMsg } = SITE_CONFIG;

  // Atualizar Textos na Tela
  const brandDisplay = document.getElementById("brand-name-display");
  if (brandDisplay) brandDisplay.innerHTML = '<span class="brand-cube">CUBE</span> <span class="brand-forge">FORGE</span>';

  const footerBrand = document.getElementById("footer-brand-name");
  if (footerBrand) footerBrand.innerHTML = '<span class="brand-cube">Cube</span> <span class="brand-forge">Forge</span>';

  const instaDisplay = document.getElementById("instagram-handle-display");
  if (instaDisplay) instaDisplay.textContent = `@${instagramUser}`;

  const currentYear = document.getElementById("current-year");
  if (currentYear) currentYear.textContent = new Date().getFullYear();

  // Re-aplica o gradiente dinâmico no mobile se o título da marca foi renderizado
  setupGradientTextComponent();

  // Links do WhatsApp
  const defaultOrderWhatsAppUrl = createWhatsappUrl(whatsappNumber, defaultWhatsappMsg);
  const customIdeaWhatsAppUrl = createWhatsappUrl(whatsappNumber, customIdeaWhatsappMsg);

  // Botões de Fazer Pedido no WhatsApp (com mensagem pronta predefinida)
  const heroWhatsappBtn = document.getElementById("hero-whatsapp-btn");
  if (heroWhatsappBtn) {
    heroWhatsappBtn.href = defaultOrderWhatsAppUrl;
    heroWhatsappBtn.setAttribute("title", `Fazer Pedido no WhatsApp: ${whatsappDisplay}`);
  }

  const desktopWhatsappBtn = document.getElementById("desktop-whatsapp-btn");
  if (desktopWhatsappBtn) {
    desktopWhatsappBtn.href = defaultOrderWhatsAppUrl;
    desktopWhatsappBtn.setAttribute("title", `Fazer Pedido no WhatsApp: ${whatsappDisplay}`);
  }

  const floatingWhatsappBtn = document.getElementById("floating-whatsapp-btn");
  if (floatingWhatsappBtn) {
    floatingWhatsappBtn.href = defaultOrderWhatsAppUrl;
    floatingWhatsappBtn.setAttribute("title", `Fazer Pedido no WhatsApp: ${whatsappDisplay}`);
  }

  const footerWhatsappLink = document.getElementById("footer-whatsapp-link");
  if (footerWhatsappLink) {
    footerWhatsappLink.href = defaultOrderWhatsAppUrl;
    footerWhatsappLink.setAttribute("title", `Fazer Pedido no WhatsApp: ${whatsappDisplay}`);
    footerWhatsappLink.setAttribute("aria-label", `Fazer Pedido no WhatsApp: ${whatsappDisplay}`);
  }

  const finalCtaBtn = document.querySelector(".btn-whatsapp-large");
  if (finalCtaBtn) {
    finalCtaBtn.href = defaultOrderWhatsAppUrl;
    finalCtaBtn.setAttribute("title", `Fazer Pedido no WhatsApp: ${whatsappDisplay}`);
  }

  // Botão de Ideia Personalizada (Viu na internet? / Orçar no Zap)
  const customIdeaBtn = document.getElementById("custom-idea-whatsapp-btn");
  if (customIdeaBtn) {
    customIdeaBtn.href = customIdeaWhatsAppUrl;
    customIdeaBtn.setAttribute("title", `Orçar pelo WhatsApp: ${whatsappDisplay}`);
  }

  const desktopHeroCustomBtn = document.getElementById("desktop-hero-custom-btn");
  if (desktopHeroCustomBtn) {
    desktopHeroCustomBtn.href = customIdeaWhatsAppUrl;
    desktopHeroCustomBtn.setAttribute("title", `Orçar pelo WhatsApp: ${whatsappDisplay}`);
  }

  // Links do Instagram
  const instagramUrl = `https://instagram.com/${instagramUser}`;
  const heroInstagramBtn = document.getElementById("hero-instagram-btn");
  if (heroInstagramBtn) heroInstagramBtn.href = instagramUrl;

  const desktopInstagramBtn = document.getElementById("desktop-instagram-btn");
  if (desktopInstagramBtn) desktopInstagramBtn.href = instagramUrl;

  const navInstagramLink = document.getElementById("nav-instagram-link");
  if (navInstagramLink) navInstagramLink.href = instagramUrl;

  const footerInstagramLink = document.getElementById("footer-instagram-link");
  if (footerInstagramLink) footerInstagramLink.href = instagramUrl;

  const btnCheckoutJim = document.getElementById("btn-checkout-jim");
  if (btnCheckoutJim) {
    updateCartNotesValidation();
  }
}

/**
 * Gera URL segura do WhatsApp preservando 100% dos emojis (sem corromper no wa.me)
 */
function createWhatsappUrl(number, message) {
  const cleanNumber = (number || SITE_CONFIG.whatsappNumber || "5527936183114").replace(/\D/g, "");
  if (!message || !message.trim()) {
    return SITE_CONFIG.whatsappBusinessLink || `https://api.whatsapp.com/send?phone=${cleanNumber}`;
  }
  const encodedText = encodeURIComponent(message.trim());
  // Usa o endpoint oficial api.whatsapp.com/send para garantir que emojis como 🛒, ⚡, 💰, 📝
  // não sejam corrompidos em símbolos de interrogação () pelo redirecionador wa.me
  return `https://api.whatsapp.com/send?phone=${cleanNumber}&text=${encodedText}`;
}

/**
 * Renderiza os cards do catálogo na tela com animação dinâmica
 */
function renderCatalog(filterCategory = "all") {
  const grid = document.getElementById("portfolio-grid");
  if (!grid) return;

  let filteredItems = [];
  if (filterCategory === "all") {
    filteredItems = CATALOG_ITEMS;
  } else if (filterCategory === "pronta-entrega") {
    filteredItems = CATALOG_ITEMS.filter(item => item.estoque > 0 && !item.somente_encomenda);
  } else {
    filteredItems = CATALOG_ITEMS.filter(item => item.category === filterCategory);
  }

  grid.innerHTML = "";

  if (filteredItems.length === 0) {
    const catName = getCategoryLabel(filterCategory);
    grid.innerHTML = `
      <div class="catalog-empty-category" style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: rgba(255, 255, 255, 0.03); border: 1px dashed rgba(255, 255, 255, 0.15); border-radius: 16px; margin: 20px 0;">
        <div style="font-size: 2.2rem; margin-bottom: 12px;">✨</div>
        <h4 style="font-size: 1.15rem; color: #f1f5f9; margin-bottom: 8px;">Nenhuma peça pronta em "${catName}" no momento</h4>
        <p style="font-size: 0.88rem; color: #94a3b8; max-width: 420px; margin: 0 auto 18px;">Podemos imprimir qualquer modelo personalizado desta categoria sob encomenda para você!</p>
        <button type="button" class="btn-card-order-zap" onclick="openDirectWhatsappQuote('${catName}')" style="display: inline-flex; width: auto; padding: 10px 20px; font-size: 0.88rem; margin: 0 auto;">
          <i class="fa-brands fa-whatsapp"></i> <span>Pedir Peça Personalizada no WhatsApp</span>
        </button>
      </div>
    `;
    return;
  }

  filteredItems.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "product-card animate-card";
    card.setAttribute("data-id", item.id);
    card.style.animationDelay = `${index * 0.05}s`;

    window.__cardMediaIndex[item.id] = 0;
    const activeCardColor = window.__cardSelectedColor ? window.__cardSelectedColor[item.id] : null;
    const cardGallery = buildProductMediaList(item, activeCardColor);
    const initialCardMedia = cardGallery[0] || item.image;

    // Foto, GIF ou Vídeo ou ícone estilizado 3D
    const stageInner = initialCardMedia
      ? renderCardMediaElement(initialCardMedia, item.title)
      : `<div class="product-art-preview">
          <i class="${item.icon}"></i>
          <span>${item.categoryName}</span>
         </div>`;
    const imageContent = `<div class="product-card-media-stage" id="card-media-stage-${item.id}">${stageInner}</div>`;

    const cardMediaPillData = formatMediaPillData(cardGallery, 0);
    const cardMediaPillHtml = cardMediaPillData.html
      ? `<span class="${cardMediaPillData.pillClass}" id="card-media-pill-${item.id}">${cardMediaPillData.html}</span>`
      : "";
    const cardMediaArrowsHtml = cardGallery.length > 1 ? `
      <button type="button" class="card-media-nav card-media-prev" onclick="cycleCardMedia(${item.id}, -1, this, event)" aria-label="Mídia anterior de ${item.title}" title="Anterior">
        <i class="fa-solid fa-chevron-left"></i>
      </button>
      <button type="button" class="card-media-nav card-media-next" onclick="cycleCardMedia(${item.id}, 1, this, event)" aria-label="Próxima mídia de ${item.title}" title="Próxima">
        <i class="fa-solid fa-chevron-right"></i>
      </button>
    ` : "";

    // Selo de Pronta Entrega / Urgência / Somente sob Encomenda
    const isOrderOnly = Boolean(item.somente_encomenda);
    const isReady = !isOrderOnly && item.estoque > 0;

    let stockPill = "";
    if (isOrderOnly) {
      stockPill = `<span class="stock-pill order-only" title="Peça fabricada exclusivamente sob encomenda">
                     📦 Somente sob Encomenda
                   </span>`;
    } else if (isReady) {
      stockPill = `<span class="stock-pill in-stock" title="Temos ${item.estoque} unidade(s) pronta(s) para envio imediato!">
                     <span class="stock-pulse-dot"></span>
                     ⚡ ${item.estoque === 1 ? 'Última pronta!' : item.estoque + ' prontas'}
                   </span>`;
    } else {
      stockPill = `<span class="stock-pill on-demand" title="Feito sob encomenda na cor que você preferir">
                     🛠️ Sob Encomenda
                   </span>`;
    }

    let stockBar = "";
    if (isOrderOnly) {
      stockBar = `<div class="product-stock-bar order-only">
                    <i class="fa-solid fa-box-archive"></i>
                    <span><strong>Somente sob Encomenda:</strong> Feito sob pedido</span>
                  </div>`;
    } else if (isReady) {
      stockBar = `<div class="product-stock-bar in-stock">
                    <i class="fa-solid fa-bolt"></i>
                    <span><strong>Pronta Entrega:</strong> ${item.estoque === 1 ? 'Apenas 1 unidade' : item.estoque + ' unidades disponíveis'}</span>
                  </div>`;
    } else {
      stockBar = `<div class="product-stock-bar on-demand">
                    <i class="fa-solid fa-wand-magic-sparkles"></i>
                    <span><strong>Sob Encomenda:</strong> Feito na sua cor</span>
                  </div>`;
    }

    let actionsHtml = "";
    if (isOrderOnly) {
      actionsHtml = `
        <div class="product-actions-group">
          <button class="btn-card-cart" onclick="addToCart(${item.id}, 1, this)" aria-label="Adicionar ${item.title} ao carrinho">
            <i class="fa-solid fa-cart-plus"></i> + Carrinho
          </button>
          <button class="btn-card-direct" onclick="openProductModal(${item.id})" aria-label="Ver detalhes de ${item.title}">
            <i class="fa-solid fa-eye"></i> Detalhes
          </button>
          <button type="button" class="btn-card-order-zap" onclick="orderEncomendaFromCard(${item.id})" aria-label="Encomendar ${item.title} pelo WhatsApp" title="Conversar no WhatsApp para encomendar">
            <i class="fa-brands fa-whatsapp"></i> <span>Encomendar no WhatsApp</span>
          </button>
        </div>
      `;
    } else {
      const buyOnlineBtn = isOnlineCheckoutEnabled() ? `
          <button type="button" class="btn-card-buy-online" onclick="buySingleProductOnline(${item.id}, event)" aria-label="Comprar ${item.title} online no Pix ou Cartão em até 12x" title="Comprar no Cartão ou Pix • Até 12x">
            <i class="fa-solid fa-credit-card"></i> <span>Comprar Online • Até 12x no Cartão</span>
          </button>` : '';
      actionsHtml = `
        <div class="product-actions-group">
          <button class="btn-card-cart" onclick="addToCart(${item.id}, 1, this)" aria-label="Adicionar ${item.title} ao carrinho">
            <i class="fa-solid fa-cart-plus"></i> + Carrinho
          </button>
          <button class="btn-card-direct" onclick="openProductModal(${item.id})" aria-label="Pedir ${item.title} direto no WhatsApp">
            <i class="fa-brands fa-whatsapp"></i> Pedir Direto
          </button>
          ${buyOnlineBtn}
        </div>
      `;
    }

    let colorsBarHtml = "";
    if (Array.isArray(item.cores) && item.cores.length > 0) {
      const activeColor = window.__cardSelectedColor[item.id] || item.cores[0];
      colorsBarHtml = `
        <div class="card-colors-row" onclick="event.stopPropagation();">
          <span class="card-colors-label"><i class="fa-solid fa-palette"></i> ${item.cores.length} ${item.cores.some(c => c.preco) ? "opções" : "cores"}:</span>
          <div class="card-colors-dots" role="radiogroup" aria-label="Cores do produto ${item.title}">
            ${item.cores.map((c, cIdx) => `
              <button type="button" 
                class="card-color-dot ${c.nome === activeColor.nome ? 'active' : ''}" 
                style="background-color: ${c.hex};" 
                title="${c.nome}" 
                aria-label="${c.nome}"
                onclick="changeProductCardColor(${item.id}, ${cIdx}, this, event)">
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="product-img-box" onclick="openProductModal(${item.id}, null, window.__cardMediaIndex[${item.id}] || 0)" style="cursor: pointer;" title="Clique para ver detalhes de ${item.title}">
        <div class="card-media-badges">
          <span class="product-category-tag">${item.categoryName}</span>
          ${stockPill}
        </div>
        ${cardMediaArrowsHtml}
        ${cardMediaPillHtml}
        ${imageContent}
      </div>
      <div class="product-info">
        <div class="product-header-row">
          <h3 class="product-title" onclick="openProductModal(${item.id})" style="cursor: pointer;">${item.title}</h3>
          <span class="product-price-badge">${item.price}</span>
        </div>
        <p class="product-desc">${item.desc}</p>
        ${colorsBarHtml}
        ${stockBar}
        ${actionsHtml}
      </div>
    `;

    grid.appendChild(card);
  });
}

/**
 * Motor de Física Jelly Spring (Inspirado no JellyRadio do React Bits)
 * Simula molas elásticas com amortecimento, deformação jelly (wide-before-tall),
 * afastamento (barge) de vizinhos e expansão orgânica (swell)
 */
function createJellySpringSolver(k, m, bounce) {
  const w0 = Math.sqrt(k / m);
  const zeta = 1 - bounce;
  const wd = w0 * Math.sqrt(Math.max(0, 1 - zeta * zeta));
  return function(t, x0, v0, xt) {
    if (zeta >= 1 || wd === 0) {
      const e = Math.exp(-w0 * t);
      const pos = xt + e * ((x0 - xt) + (v0 + w0 * (x0 - xt)) * t);
      const vel = e * (v0 - w0 * ((x0 - xt) + (v0 + w0 * (x0 - xt)) * t));
      return { pos, vel };
    }
    const env = Math.exp(-zeta * w0 * t);
    const c = Math.cos(wd * t);
    const s = Math.sin(wd * t);
    const b = (v0 + zeta * w0 * (x0 - xt)) / wd;
    const pos = xt + env * ((x0 - xt) * c + b * s);
    const vel = env * (-zeta * w0 * ((x0 - xt) * c + b * s) + wd * (-(x0 - xt) * s + b * c));
    return { pos, vel };
  };
}

/**
 * Inicializa a dinâmica do JellyRadio no container de filtros
 */
function initJellyRadioEngine(container) {
  if (!container) return null;
  const chips = Array.from(container.querySelectorAll('.filter-btn.jelly-radio__chip'));
  if (!chips.length) return null;

  const cfg = {
    swell: 0.16,
    barge: 6,
    shrink: 0.05,
    jelly: 1,
    bounce: 0.25,
    stagger: 22,
    stiffness: 580
  };

  const measure = () => {
    const widths = chips.map(el => el.offsetWidth || 0);
    const chipH = chips[0]?.offsetHeight || 38;
    const maxW = Math.max(0, ...widths);
    container.style.setProperty('--jr-pad-x', `${Math.ceil((maxW * cfg.swell * 1.3) / 2 + cfg.barge) + 2}px`);
    container.style.setProperty('--jr-pad-y', `${Math.ceil((chipH * cfg.swell) / 2) + 2}px`);
    return widths;
  };

  const apply = (selIndex, instant = false) => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const widths = measure();
    const targetW = widths[selIndex] || 0;
    const push = (targetW * cfg.swell) / 2 + cfg.barge;
    const isRtl = getComputedStyle(container).direction === 'rtl';

    chips.forEach((chip, i) => {
      const on = i === selIndex;
      const far = Math.abs(i - selIndex);
      const dir = Math.sign(i - selIndex) * (isRtl ? -1 : 1);
      const targetX = dir * push;
      const targetS = on ? 1 + cfg.swell : 1 - cfg.shrink;

      chip.setAttribute('aria-checked', on ? 'true' : 'false');
      chip.setAttribute('tabindex', on ? '0' : '-1');
      chip.setAttribute('data-on', on ? 'true' : 'false');
      if (on) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }

      if (instant || reduce) {
        if (chip._jrRaf) {
          cancelAnimationFrame(chip._jrRaf);
          chip._jrRaf = null;
        }
        chip._jrX = targetX;
        chip._jrSx = targetS;
        chip._jrSy = targetS;
        chip._jrVx = 0;
        chip._jrVsx = 0;
        chip._jrVsy = 0;
        chip.style.transform = `translateX(${targetX.toFixed(2)}px) scale(${targetS.toFixed(3)}, ${targetS.toFixed(3)})`;
        return;
      }

      // Transição contínua sem saltos se já estiver em animação
      const startX = typeof chip._jrX === 'number' ? chip._jrX : 0;
      const startVx = typeof chip._jrVx === 'number' ? chip._jrVx : 0;
      const startSx = typeof chip._jrSx === 'number' ? chip._jrSx : 1;
      const startVsx = typeof chip._jrVsx === 'number' ? chip._jrVsx : 0;
      const startSy = typeof chip._jrSy === 'number' ? chip._jrSy : 1;
      const startVsy = typeof chip._jrVsy === 'number' ? chip._jrVsy : 0;

      if (chip._jrRaf) {
        cancelAnimationFrame(chip._jrRaf);
        chip._jrRaf = null;
      }

      const k = cfg.stiffness * (1 - 0.12 * Math.min(far, 3));
      const j = cfg.jelly;
      const delayX = (far * cfg.stagger) / 1000;
      const delaySy = delayX + 0.05 * j;

      const solverX = createJellySpringSolver(k, 0.9, cfg.bounce);
      const solverSx = createJellySpringSolver(k * (1 + 0.24 * j), 0.9 - 0.1 * j, Math.min(0.85, cfg.bounce + 0.3 * j));
      const solverSy = createJellySpringSolver(k * (1 - 0.14 * j), 0.9 + 0.05 * j, cfg.bounce);

      const startTime = performance.now();

      const step = (now) => {
        const elapsedSec = (now - startTime) / 1000;

        let curX = startX;
        let curVx = startVx;
        if (elapsedSec >= delayX) {
          const resX = solverX(elapsedSec - delayX, startX, startVx, targetX);
          curX = resX.pos;
          curVx = resX.vel;
        }

        let curSx = startSx;
        let curVsx = startVsx;
        if (elapsedSec >= delayX) {
          const resSx = solverSx(elapsedSec - delayX, startSx, startVsx, targetS);
          curSx = resSx.pos;
          curVsx = resSx.vel;
        }

        let curSy = startSy;
        let curVsy = startVsy;
        if (elapsedSec >= delaySy) {
          const resSy = solverSy(elapsedSec - delaySy, startSy, startVsy, targetS);
          curSy = resSy.pos;
          curVsy = resSy.vel;
        }

        chip._jrX = curX;
        chip._jrVx = curVx;
        chip._jrSx = curSx;
        chip._jrVsx = curVsx;
        chip._jrSy = curSy;
        chip._jrVsy = curVsy;

        chip.style.transform = `translateX(${curX.toFixed(2)}px) scale(${curSx.toFixed(3)}, ${curSy.toFixed(3)})`;

        const isSettledX = elapsedSec >= delayX && Math.abs(curX - targetX) < 0.05 && Math.abs(curVx) < 0.1;
        const isSettledSx = elapsedSec >= delayX && Math.abs(curSx - targetS) < 0.005 && Math.abs(curVsx) < 0.02;
        const isSettledSy = elapsedSec >= delaySy && Math.abs(curSy - targetS) < 0.005 && Math.abs(curVsy) < 0.02;

        if (isSettledX && isSettledSx && isSettledSy) {
          chip._jrX = targetX;
          chip._jrSx = targetS;
          chip._jrSy = targetS;
          chip._jrVx = 0;
          chip._jrVsx = 0;
          chip._jrVsy = 0;
          chip.style.transform = `translateX(${targetX.toFixed(2)}px) scale(${targetS.toFixed(3)}, ${targetS.toFixed(3)})`;
          chip._jrRaf = null;
        } else {
          chip._jrRaf = requestAnimationFrame(step);
        }
      };

      chip._jrRaf = requestAnimationFrame(step);
    });
  };

  container._applyJellyRadio = apply;

  // Aplica instantaneamente no item ativo atual
  let initialActive = chips.findIndex(c => c.classList.contains('active') || c.getAttribute('data-on') === 'true');
  if (initialActive < 0) initialActive = 0;
  apply(initialActive, true);

  return { measure, apply, chips };
}

/**
 * Configura as abas de filtro JellyRadio com suporte a física elástica,
 * linha única, dropdown "Mais ⌄" (AliExpress), rolagem dinâmica e acessibilidade
 */
function setupFilterButtons() {
  const container = document.getElementById("filter-tabs-container");
  if (!container) return;

  // Garante que o container tenha a classe do JellyRadio e atributos ARIA
  container.classList.add("jelly-radio");
  container.setAttribute("role", "radiogroup");
  if (!container.getAttribute("aria-label")) {
    container.setAttribute("aria-label", "Categorias da Vitrine");
  }

  const buttons = Array.from(container.querySelectorAll(".filter-btn:not(.filter-btn-more)"));
  const dropdownItems = container.querySelectorAll(".filter-dropdown-item");
  const moreWrapper = document.getElementById("filter-more-wrapper");
  const moreBtn = document.getElementById("filter-btn-more");
  const moreDropdown = document.getElementById("filter-more-dropdown");

  // Inicializa o motor de física JellyRadio
  const jellyEngine = initJellyRadioEngine(container);

  // Cliques nos botões visíveis da barra principal
  buttons.forEach((btn, index) => {
    btn.addEventListener("click", () => {
      // 1. Aplica a animação elástica JellyRadio no botão clicado
      if (container._applyJellyRadio) {
        container._applyJellyRadio(index, false);
      } else {
        container.querySelectorAll(".filter-btn, .filter-dropdown-item").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
      }

      // 2. Reseta rótulo e estado do botão "Mais" se existir
      if (moreBtn) {
        const labelEl = moreBtn.querySelector(".more-label");
        if (labelEl) labelEl.textContent = "Mais";
        moreBtn.classList.remove("active");
        moreBtn.setAttribute("data-on", "false");
      }
      if (moreWrapper) {
        moreWrapper.classList.remove("open");
        if (moreDropdown) moreDropdown.classList.remove("open");
        if (moreBtn) moreBtn.setAttribute("aria-expanded", "false");
      }

      // 3. Centraliza horizontalmente o botão dentro da barra no celular
      if (window.innerWidth < 768) {
        const btnLeft = btn.offsetLeft;
        const btnWidth = btn.offsetWidth;
        const containerWidth = container.offsetWidth;
        container.scrollTo({
          left: btnLeft - (containerWidth / 2) + (btnWidth / 2),
          behavior: "smooth"
        });
      }

      // 4. Renderiza os itens filtrados
      const category = btn.getAttribute("data-category");
      renderCatalog(category);

      // 5. Rola a página para que os produtos e a barra fiquem perfeitamente alinhados
      scrollToCatalogProducts();
    });

    // Navegação acessível por teclado (Setas, Home, End, Espaço e Enter)
    btn.addEventListener("keydown", (e) => {
      const chips = Array.from(container.querySelectorAll(".filter-btn.jelly-radio__chip"));
      const n = chips.length;
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % n;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + n) % n;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = n - 1;
      else if (e.key === " " || e.key === "Enter") next = index;

      if (next !== null) {
        e.preventDefault();
        chips[next]?.click();
        chips[next]?.focus();
      }
    });
  });

  // Toggle do Dropdown "Mais" estilo AliExpress no PC
  if (moreBtn && moreWrapper && moreDropdown) {
    moreBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = moreWrapper.classList.toggle("open");
      moreDropdown.classList.toggle("open", isOpen);
      moreBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  // Cliques nos itens do menu dropdown "Mais"
  dropdownItems.forEach(item => {
    item.addEventListener("click", (e) => {
      e.stopPropagation();
      container.querySelectorAll(".filter-btn, .filter-dropdown-item").forEach(b => {
        b.classList.remove("active");
        b.setAttribute("data-on", "false");
      });
      item.classList.add("active");

      if (moreBtn) {
        moreBtn.classList.add("active");
        moreBtn.setAttribute("data-on", "true");
        const labelEl = moreBtn.querySelector(".more-label");
        const itemText = item.querySelector("span") ? item.querySelector("span").textContent.trim() : item.textContent.trim();
        if (labelEl) labelEl.textContent = `Mais: ${itemText}`;

        // Se o botão Mais for um chip visível, aciona o efeito jelly nele
        const allVisibleChips = Array.from(container.querySelectorAll(".filter-btn.jelly-radio__chip"));
        const moreIndex = allVisibleChips.indexOf(moreBtn);
        if (moreIndex >= 0 && container._applyJellyRadio) {
          container._applyJellyRadio(moreIndex, false);
        }
      }

      if (moreWrapper) {
        moreWrapper.classList.remove("open");
        if (moreDropdown) moreDropdown.classList.remove("open");
        if (moreBtn) moreBtn.setAttribute("aria-expanded", "false");
      }

      const category = item.getAttribute("data-category");
      renderCatalog(category);
      scrollToCatalogProducts();
    });
  });

  // Fecha o dropdown ao clicar fora ou pressionar ESC (configurado uma única vez)
  if (!window._filterDropdownEventsInitialized) {
    window._filterDropdownEventsInitialized = true;
    document.addEventListener("click", (e) => {
      const activeMoreWrapper = document.getElementById("filter-more-wrapper");
      const activeMoreDropdown = document.getElementById("filter-more-dropdown");
      const activeMoreBtn = document.getElementById("filter-btn-more");
      if (activeMoreWrapper && !activeMoreWrapper.contains(e.target)) {
        activeMoreWrapper.classList.remove("open");
        if (activeMoreDropdown) activeMoreDropdown.classList.remove("open");
        if (activeMoreBtn) activeMoreBtn.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const activeMoreWrapper = document.getElementById("filter-more-wrapper");
        const activeMoreDropdown = document.getElementById("filter-more-dropdown");
        const activeMoreBtn = document.getElementById("filter-btn-more");
        if (activeMoreWrapper && activeMoreWrapper.classList.contains("open")) {
          activeMoreWrapper.classList.remove("open");
          if (activeMoreDropdown) activeMoreDropdown.classList.remove("open");
          if (activeMoreBtn) activeMoreBtn.setAttribute("aria-expanded", "false");
        }
      }
    });

    // Redimensionamento responsivo para recalcular abas visíveis vs dropdown "Mais"
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const currentActive = document.querySelector("#filter-tabs-container .filter-btn.active, #filter-tabs-container .filter-dropdown-item.active");
        const activeCategory = currentActive ? currentActive.getAttribute("data-category") : "all";
        renderFilterTabs(activeCategory);
      }, 150);
    });
  }
}

/**
 * Rola a janela perfeitamente para o topo dos produtos e da barra de filtros fixa
 */
function scrollToCatalogProducts() {
  const catalogSection = document.getElementById("catalogo");
  if (!catalogSection) return;

  const catalogRect = catalogSection.getBoundingClientRect();
  const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
  const sectionHeader = catalogSection.querySelector(".section-header");
  const headerHeight = sectionHeader ? sectionHeader.offsetHeight : 0;
  
  const isDesktopNavbar = window.innerWidth >= 992;
  const navOffset = isDesktopNavbar ? 82 : (window.innerWidth >= 768 ? 14 : 0);
  const targetY = currentScrollY + catalogRect.top + headerHeight - navOffset;

  window.scrollTo({
    top: Math.max(0, Math.round(targetY)),
    behavior: "smooth"
  });
}

/**
 * Modal interativo de detalhes e encomenda direta
 */
function setupModal() {
  const modal = document.getElementById("product-modal");
  const closeBtn = document.getElementById("modal-close-btn");

  if (!modal || !closeBtn) return;

  closeBtn.addEventListener("click", closeProductModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeProductModal();
    }
  });

  // Fecha com ESC e navega entre fotos/vídeos com setas do teclado
  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("active")) return;
    if (e.key === "Escape") {
      closeProductModal();
    } else if (e.key === "ArrowLeft" && Array.isArray(window.__modalMediaList) && window.__modalMediaList.length > 1) {
      e.preventDefault();
      prevModalMedia();
    } else if (e.key === "ArrowRight" && Array.isArray(window.__modalMediaList) && window.__modalMediaList.length > 1) {
      e.preventDefault();
      nextModalMedia();
    }
  });
}

window.closeProductModal = function() {
  const modal = document.getElementById("product-modal");
  if (modal) {
    pauseVideosInElement(modal);
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }
};

/**
 * Abre o modal preenchendo as informações da peça, galeria (fotos/GIFs/vídeos) e ações
 */
window.openProductModal = function(productId, defaultColorIndex = null, defaultMediaIndex = 0) {
  const item = (CATALOG_ITEMS && CATALOG_ITEMS.find(p => p.id === productId)) || (ALL_PRODUCTS && ALL_PRODUCTS.find(p => p.id === productId));
  if (!item) return;

  const modal = document.getElementById("product-modal");
  const modalBody = document.getElementById("modal-body-content");

  // Determina a cor inicial ativa (se o produto possuir variações)
  let initialColor = null;
  let hasColors = Array.isArray(item.cores) && item.cores.length > 0;
  if (hasColors) {
    if (defaultColorIndex !== null && item.cores[defaultColorIndex]) {
      initialColor = item.cores[defaultColorIndex];
    } else if (window.__cardSelectedColor && window.__cardSelectedColor[item.id]) {
      initialColor = window.__cardSelectedColor[item.id];
    } else {
      initialColor = item.cores[0];
    }
    window.__modalCurrentColor = initialColor;
    window.__modalCurrentProductId = item.id;
  } else {
    window.__modalCurrentColor = null;
    window.__modalCurrentProductId = item.id;
  }

  // Lista completa de mídias do produto (foto principal/cor + fotos extras, GIFs e vídeos)
  const mediaList = buildProductMediaList(item, initialColor);
  window.__modalMediaList = mediaList;
  const startMediaIdx = Math.max(0, Math.min(parseInt(defaultMediaIndex, 10) || 0, Math.max(0, mediaList.length - 1)));
  window.__modalMediaIndex = startMediaIdx;

  // Mensagem customizada para a peça com nome, cor e preço
  const colorText = initialColor ? ` (${initialColor.nome})` : "";
  const initialPrice = (initialColor && initialColor.preco) ? initialColor.preco : item.price;
  const quoteMsg = SITE_CONFIG.catalogWhatsappMsg
    .replace("{item}", item.title + colorText)
    .replace("{price}", initialPrice);
  const whatsappUrl = createWhatsappUrl(SITE_CONFIG.whatsappNumber, quoteMsg);

  // Mídia exibida no palco (foto, GIF ou vídeo)
  const displayMedia = mediaList[startMediaIdx] || item.image;
  const stageMediaContent = displayMedia
    ? renderModalMediaElement(displayMedia, item.title)
    : `<div class="product-art-preview">
        <i class="${item.icon}" style="font-size: 3.5rem;"></i>
        <span>${item.categoryName}</span>
       </div>`;

  const counterHtml = getModalCounterHtml(mediaList, startMediaIdx);
  const modalCounterHtml = counterHtml
    ? `<div class="modal-media-counter" id="modal-media-counter">${counterHtml}</div>`
    : `<div class="modal-media-counter" id="modal-media-counter" style="display: none;"></div>`;

  const modalArrowsHtml = mediaList.length > 1 ? `
    <button type="button" class="modal-media-nav modal-media-prev" onclick="prevModalMedia(event)" aria-label="Mídia anterior" title="Mídia anterior">
      <i class="fa-solid fa-chevron-left"></i>
    </button>
    <button type="button" class="modal-media-nav modal-media-next" onclick="nextModalMedia(event)" aria-label="Próxima mídia" title="Próxima mídia">
      <i class="fa-solid fa-chevron-right"></i>
    </button>
  ` : "";

  const modalThumbsHtml = mediaList.length > 1 ? `
    <div class="modal-media-thumbs-bar" id="modal-media-thumbs-bar" aria-label="Galeria de fotos e vídeos do produto">
      ${mediaList.map((mUrl, mIdx) => {
        const mType = getMediaType(mUrl);
        const isActive = mIdx === startMediaIdx;
        const thumbInner = mType === "video"
          ? `<video src="${mUrl}#t=0.1" muted playsinline preload="metadata"></video><span class="thumb-play-badge"><i class="fa-solid fa-play"></i></span>`
          : `<img src="${mUrl}" alt="${item.title} - mídia ${mIdx + 1}">${mType === "gif" ? '<span class="thumb-gif-badge">GIF</span>' : ''}`;
        return `
          <button type="button"
            class="modal-thumb-btn ${isActive ? 'active' : ''}"
            data-media-index="${mIdx}"
            onclick="goToModalMedia(${mIdx})"
            aria-label="Ver ${mType === 'video' ? 'vídeo' : (mType === 'gif' ? 'GIF' : 'foto')} ${mIdx + 1}">
            ${thumbInner}
          </button>
        `;
      }).join('')}
    </div>
  ` : "";

  const modalImageContent = `
    ${modalCounterHtml}
    ${modalArrowsHtml}
    <div class="modal-media-stage" id="modal-media-stage">
      ${stageMediaContent}
    </div>
  `;

  const isOrderOnly = Boolean(item.somente_encomenda);
  const isReady = !isOrderOnly && item.estoque > 0;

  let stockAlert = "";
  if (isOrderOnly) {
    stockAlert = `
      <div class="modal-stock-alert order-only">
        <div class="stock-alert-icon"><i class="fa-solid fa-box-archive"></i></div>
        <div>
          <strong>📦 Peça Somente sob Encomenda</strong>
          <div style="font-size: 0.78rem; opacity: 0.95; margin-top: 2px;">
            Esta peça é fabricada exclusivamente sob encomenda na cor e acabamento que você preferir. Prazos e detalhes são alinhados pelo WhatsApp!
          </div>
        </div>
      </div>
    `;
  } else if (isReady) {
    stockAlert = `
      <div class="modal-stock-alert in-stock">
        <div class="stock-alert-icon"><i class="fa-solid fa-bolt-lightning"></i></div>
        <div>
          <strong>⚡ Peça com Pronta Entrega!</strong>
          <div style="font-size: 0.78rem; opacity: 0.95; margin-top: 2px;">
            Temos <strong>${item.estoque} ${item.estoque === 1 ? 'peça já impressa' : 'peças já impressas'}</strong> pronta(s) para envio ou retirada rápida. Aproveite antes que acabe!
          </div>
        </div>
      </div>
    `;
  } else {
    stockAlert = `
      <div class="modal-stock-alert on-demand">
        <div class="stock-alert-icon"><i class="fa-solid fa-hammer"></i></div>
        <div>
          <strong>🛠️ Produção Sob Encomenda</strong>
          <div style="font-size: 0.78rem; opacity: 0.95; margin-top: 2px;">
            Impressão 3D de alta resolução fabricada especialmente para você na cor e tamanho que preferir.
          </div>
        </div>
      </div>
    `;
  }

  // Bloco interativo de Cores
  let colorSelectorHtml = "";
  if (hasColors) {
    colorSelectorHtml = `
      <div class="modal-color-picker-box">
        <div class="modal-color-picker-header">
          <span class="color-picker-title"><i class="fa-solid fa-palette"></i> ${item.cores.some(c => c.preco) ? "Escolha a Opção:" : "Escolha a Cor:"}</span>
          <span class="color-picker-name" id="modal-active-color-name">${initialColor.nome}</span>
        </div>
        <div class="modal-color-swatches" role="radiogroup" aria-label="Selecione a cor do produto">
          ${item.cores.map((c, idx) => {
            const isActive = c.nome === initialColor.nome;
            return `
              <button type="button" 
                class="modal-color-dot-btn ${isActive ? 'active' : ''}" 
                data-color-index="${idx}" 
                onclick="selectModalColor(${item.id}, ${idx})"
                title="${c.nome}"
                aria-label="${c.nome}"
                aria-checked="${isActive ? 'true' : 'false'}">
                <span class="color-dot-circle" style="background-color: ${c.hex};">
                  <i class="fa-solid fa-check dot-check-icon"></i>
                </span>
                <span class="color-dot-text">${c.nome}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  let modalActionsHtml = "";
  if (isOrderOnly) {
    const orderMsg = `Olá! Vi o produto sob encomenda "${item.title}${colorText}" (${initialPrice}) no site da Cube Forge e gostaria de encomendar! Poderia me passar prazos e opções de personalização?`;
    const orderZapUrl = createWhatsappUrl(SITE_CONFIG.whatsappNumber, orderMsg);
    modalActionsHtml = `
      <a href="${orderZapUrl}" class="modal-direct-btn modal-encomenda-main-btn" target="_blank" rel="noopener noreferrer">
        <i class="fa-brands fa-whatsapp"></i> Encomendar esta Peça no WhatsApp
      </a>
      <button class="modal-cart-btn" onclick="addToCart(${item.id}, 1, this, window.__modalCurrentColor); closeProductModal();">
        <i class="fa-solid fa-cart-plus"></i> Adicionar ao Carrinho
      </button>
    `;
  } else {
    const modalBuyOnlineBtn = isOnlineCheckoutEnabled() ? `
      <button type="button" class="modal-buy-online-btn" onclick="buySingleProductOnline(${item.id}, event, window.__modalCurrentColor)">
        <i class="fa-solid fa-credit-card"></i> Comprar Online • Até 12x no Cartão
      </button>` : '';
    modalActionsHtml = `
      ${modalBuyOnlineBtn}
      <button class="modal-cart-btn" onclick="addToCart(${item.id}, 1, this, window.__modalCurrentColor); closeProductModal();">
        <i class="fa-solid fa-cart-plus"></i> Adicionar ao Carrinho
      </button>
      <a href="${whatsappUrl}" class="modal-direct-btn" target="_blank" rel="noopener noreferrer">
        <i class="fa-brands fa-whatsapp"></i> Pedir Direto no WhatsApp
      </a>
    `;
  }

  modalBody.innerHTML = `
    <div class="modal-image-area" id="modal-image-area">
      ${modalImageContent}
    </div>
    ${modalThumbsHtml}
    <div class="modal-inner-content">
      <div class="modal-header-row">
        <h3 class="modal-title">${item.title}</h3>
        <span class="modal-price-tag">${initialPrice}</span>
      </div>
      <p class="modal-desc">${item.desc}</p>
      
      ${colorSelectorHtml}

      ${stockAlert}

      <div class="modal-note-box">
        <i class="fa-solid fa-palette"></i>
        <span>Peça fabricada com máxima precisão e acabamento impecável!</span>
      </div>

      <div class="modal-actions-container">
        ${modalActionsHtml}
      </div>
    </div>
  `;

  // Suporte a gesto swipe horizontal no mobile para passar fotos e vídeos
  const mediaArea = document.getElementById("modal-image-area");
  if (mediaArea && mediaList.length > 1) {
    let touchStartX = 0;
    let touchStartY = 0;
    mediaArea.addEventListener("touchstart", (ev) => {
      if (ev.touches && ev.touches.length === 1) {
        touchStartX = ev.touches[0].clientX;
        touchStartY = ev.touches[0].clientY;
      }
    }, { passive: true });
    mediaArea.addEventListener("touchend", (ev) => {
      if (!ev.changedTouches || ev.changedTouches.length !== 1) return;
      const dx = ev.changedTouches[0].clientX - touchStartX;
      const dy = ev.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) nextModalMedia();
        else prevModalMedia();
      }
    }, { passive: true });
  }

  modal.classList.add("active");
  document.body.style.overflow = "hidden";
};

/**
 * Rolagem suave ao clicar em botões internos
 */
function setupSmoothScroll() {
  const exploreBtn = document.getElementById("btn-explore");
  if (exploreBtn) {
    exploreBtn.addEventListener("click", (e) => {
      e.preventDefault();
      scrollToCatalogProducts();
    });
  }

  const exploreDesktopBtn = document.getElementById("btn-explore-desktop");
  if (exploreDesktopBtn) {
    exploreDesktopBtn.addEventListener("click", (e) => {
      e.preventDefault();
      scrollToCatalogProducts();
    });
  }
}

/**
 * Showroom Panorâmico Multi-Produtos no Desktop (Vitrine de Peças Prontas)
 * Renderiza múltiplos cards em formato 3:4 simultâneos, com paginação fluida,
 * transição suave de 8.5 segundos e pausa absoluta garantida ao passar o mouse.
 */
let currentShowroomPage = 0;
let showroomAutoplayTimer = null;
let isShowroomHovered = false;
// Controles da renderização mais recente do showroom. Os eventos são registrados
// uma única vez, então precisam chamar sempre a versão atual (produtos.json),
// e não a lista fallback da primeira renderização — senão o carrossel avança
// para páginas em branco que não existem mais.
let showroomControls = null;

function stopShowroomAutoplay() {
  if (showroomAutoplayTimer) {
    clearInterval(showroomAutoplayTimer);
    showroomAutoplayTimer = null;
  }
}

function setupHeroSlider() {
  const showroomHub = document.getElementById("desktop-showroom-hub");
  const track = document.getElementById("showroom-cards-track");
  const pageText = document.getElementById("showroom-page-text");
  const prevBtn = document.getElementById("showroom-prev-btn");
  const nextBtn = document.getElementById("showroom-next-btn");

  if (!track) return;
  // Em celulares (< 992px), o showroom do desktop está oculto; evita autoplay e processamento desnecessário
  if (window.innerWidth < 992) {
    stopShowroomAutoplay();
    return;
  }

  // Interrompe qualquer temporizador anterior imediatamente para evitar duplicação ou conflito
  stopShowroomAutoplay();

  const allAvailable = (CATALOG_ITEMS && CATALOG_ITEMS.length > 0) ? CATALOG_ITEMS : ALL_PRODUCTS;
  if (!allAvailable || allAvailable.length === 0) return;

  // Filtra apenas os produtos ativos com destaque habilitado no Pages CMS
  let showroomItems = allAvailable.filter(item => item.destaque !== false);
  if (showroomItems.length === 0) {
    // Fallback de segurança: se nenhum produto estiver marcado, exibe todos os disponíveis do catálogo
    showroomItems = allAvailable;
  }

  // Renderiza todos os cards dos produtos em destaque em formato 3:4
  track.innerHTML = showroomItems.map((item) => {
    const isOrderOnly = Boolean(item.somente_encomenda);
    const isReady = !isOrderOnly && item.estoque > 0;
    let stockPill = "";
    if (isOrderOnly) {
      stockPill = `<span class="stock-pill order-only">📦 Somente sob Encomenda</span>`;
    } else if (isReady) {
      stockPill = `<span class="stock-pill in-stock" title="Temos ${item.estoque} unidade(s) pronta(s) para envio imediato!"><span class="stock-pulse-dot"></span> ⚡ ${item.estoque === 1 ? '1 pronta' : item.estoque + ' prontas'}</span>`;
    } else {
      stockPill = `<span class="stock-pill on-demand">🛠️ Sob Encomenda</span>`;
    }

    let actionsHtml = "";
    if (isOrderOnly) {
      actionsHtml = `
        <div class="showroom-card-actions">
          <button class="btn-card-cart" onclick="event.stopPropagation(); addToCart(${item.id}, 1, this)" title="Adicionar ao carrinho">
            <i class="fa-solid fa-cart-plus"></i> <span>+ Carrinho</span>
          </button>
          <button class="btn-card-direct" onclick="event.stopPropagation(); openProductModal(${item.id})" title="Ver detalhes">
            <i class="fa-solid fa-eye"></i> <span>Detalhes</span>
          </button>
          <button type="button" class="btn-card-order-zap showroom-order-btn" onclick="event.stopPropagation(); orderEncomendaFromCard(${item.id})" title="Encomendar via WhatsApp">
            <i class="fa-brands fa-whatsapp"></i> <span>Encomendar</span>
          </button>
        </div>
      `;
    } else {
      const showroomBuyOnlineBtn = isOnlineCheckoutEnabled() ? `
          <button type="button" class="btn-card-buy-online showroom-buy-btn" onclick="event.stopPropagation(); buySingleProductOnline(${item.id}, event)" title="Comprar online no Pix ou Cartão em até 12x">
            <i class="fa-solid fa-credit-card"></i> <span>Comprar Online • Até 12x no Cartão</span>
          </button>` : '';
      actionsHtml = `
        <div class="showroom-card-actions">
          <button class="btn-card-cart" onclick="event.stopPropagation(); addToCart(${item.id}, 1, this)" title="Adicionar ao carrinho">
            <i class="fa-solid fa-cart-plus"></i> <span>+ Carrinho</span>
          </button>
          <button class="btn-card-direct" onclick="event.stopPropagation(); orderDirectFromCard(${item.id})" title="Pedir no WhatsApp">
            <i class="fa-brands fa-whatsapp"></i> <span>Pedir</span>
          </button>
          ${showroomBuyOnlineBtn}
        </div>
      `;
    }

    const showroomGallery = buildProductMediaList(item);
    const showroomPillData = formatMediaPillData(showroomGallery, 0);
    const showroomMediaBadge = showroomPillData.html
      ? `<span class="${showroomPillData.pillClass}">${showroomPillData.html}</span>`
      : "";
    const showroomMediaEl = item.image
      ? renderCardMediaElement(item.image, item.title)
      : `<div class="product-art-preview"><i class="${item.icon}"></i><span>${item.categoryName}</span></div>`;

    return `
    <div class="showroom-product-card" data-id="${item.id}">
      <div class="showroom-card-media" onclick="openProductModal(${item.id})" title="Clique para ver detalhes de ${item.title}">
        ${showroomMediaEl}
        <div class="card-media-badges">
          <span class="card-category-pill"><i class="${item.icon}"></i> ${item.categoryName}</span>
          ${stockPill}
        </div>
        ${showroomMediaBadge}
        <span class="card-price-pill">${item.price}</span>
      </div>
      <div class="showroom-card-info">
        <h4 class="showroom-card-title" onclick="openProductModal(${item.id})" title="${item.title}">${item.title}</h4>
        <p class="showroom-card-desc">${item.desc}</p>
        ${actionsHtml}
      </div>
    </div>
  `;
  }).join("");

  window.orderDirectFromCard = function(itemId) {
    const item = allAvailable.find((p) => p.id === itemId) || (CATALOG_ITEMS && CATALOG_ITEMS.find((p) => p.id === itemId));
    if (!item) return;
    const quoteMsg = SITE_CONFIG.catalogWhatsappMsg
      .replace("{item}", item.title)
      .replace("{price}", item.price);
    const url = createWhatsappUrl(SITE_CONFIG.whatsappNumber, quoteMsg);
    window.open(url, "_blank");
  };

  window.orderEncomendaFromCard = function(itemId) {
    const item = allAvailable.find((p) => p.id === itemId) || (CATALOG_ITEMS && CATALOG_ITEMS.find((p) => p.id === itemId));
    if (!item) return;
    const quoteMsg = `Olá! Vi o produto sob encomenda "${item.title}" (${item.price}) no site da Cube Forge e gostaria de encomendar! Poderia me passar os prazos e opções?`;
    const url = createWhatsappUrl(SITE_CONFIG.whatsappNumber, quoteMsg);
    window.open(url, "_blank");
  };

  function getCardsPerView() {
    return window.innerWidth >= 1200 ? 3 : 2;
  }

  function getTotalPages() {
    const cardsPerView = getCardsPerView();
    // Conta os cards realmente renderizados na trilha, para nunca paginar
    // além do que está na tela (página em branco).
    const renderedCards = track.children.length > 0 ? track.children.length : showroomItems.length;
    return Math.max(1, Math.ceil(renderedCards / cardsPerView));
  }

  function updateShowroom() {
    const totalPages = getTotalPages();
    if (currentShowroomPage >= totalPages) currentShowroomPage = totalPages - 1;
    if (currentShowroomPage < 0) currentShowroomPage = totalPages - 1;

    // Se houver apenas 1 página, fixa na posição 0 e desativa as setas
    if (totalPages <= 1) {
      track.style.transform = "translateX(0px)";
      if (pageText) pageText.textContent = "1 / 1";
      if (prevBtn) {
        prevBtn.style.opacity = "0.35";
        prevBtn.style.pointerEvents = "none";
      }
      if (nextBtn) {
        nextBtn.style.opacity = "0.35";
        nextBtn.style.pointerEvents = "none";
      }
      stopShowroomAutoplay();
      return;
    }

    // Restaura setas ativas para 2 ou mais páginas
    if (prevBtn) {
      prevBtn.style.opacity = "1";
      prevBtn.style.pointerEvents = "auto";
    }
    if (nextBtn) {
      nextBtn.style.opacity = "1";
      nextBtn.style.pointerEvents = "auto";
    }

    // Deslocamento por página: 100% da viewport + gap (14px)
    track.style.transform = `translateX(calc(-${currentShowroomPage} * (100% + 14px)))`;

    if (pageText) {
      pageText.textContent = `${currentShowroomPage + 1} / ${totalPages}`;
    }
  }

  function nextShowroomPage() {
    const totalPages = getTotalPages();
    if (totalPages <= 1) return;
    currentShowroomPage = (currentShowroomPage + 1) % totalPages;
    updateShowroom();
  }

  function prevShowroomPage() {
    const totalPages = getTotalPages();
    if (totalPages <= 1) return;
    currentShowroomPage = (currentShowroomPage - 1 + totalPages) % totalPages;
    updateShowroom();
  }

  function startAutoplay() {
    stopShowroomAutoplay();
    // Não inicia autoplay se o mouse estiver em cima ou se houver apenas 1 página
    if (isShowroomHovered) return;
    if (getTotalPages() <= 1) return;

    // Tempo ajustado: 8.5 segundos (8500ms) para leitura confortável sem pressa
    showroomAutoplayTimer = setInterval(() => {
      if (isShowroomHovered) {
        stopShowroomAutoplay();
        return;
      }
      nextShowroomPage();
    }, 8500);
  }

  function resetAutoplay() {
    stopShowroomAutoplay();
    if (!isShowroomHovered && getTotalPages() > 1) {
      startAutoplay();
    }
  }

  // Publica os controles desta renderização para os eventos (registrados uma vez)
  showroomControls = { nextShowroomPage, prevShowroomPage, resetAutoplay, updateShowroom };

  // Registra eventos do mouse e controles uma única vez
  if (!track.dataset.eventsBound) {
    track.dataset.eventsBound = "true";

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (!showroomControls) return;
        showroomControls.nextShowroomPage();
        showroomControls.resetAutoplay();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (!showroomControls) return;
        showroomControls.prevShowroomPage();
        showroomControls.resetAutoplay();
      });
    }

    // Pausa garantida sempre que o mouse estiver sobre o showroom ou sobre qualquer produto
    if (showroomHub) {
      showroomHub.addEventListener("mouseenter", () => {
        isShowroomHovered = true;
        stopShowroomAutoplay();
      });

      showroomHub.addEventListener("mouseleave", () => {
        isShowroomHovered = false;
        if (showroomControls) showroomControls.resetAutoplay();
      });

      // Suporte a foco de navegação por teclado e acessibilidade
      showroomHub.addEventListener("focusin", () => {
        isShowroomHovered = true;
        stopShowroomAutoplay();
      });

      showroomHub.addEventListener("focusout", (e) => {
        if (!showroomHub.contains(e.relatedTarget)) {
          isShowroomHovered = false;
          if (showroomControls) showroomControls.resetAutoplay();
        }
      });
    }

    window.addEventListener("resize", () => {
      if (showroomControls) showroomControls.updateShowroom();
    });
  }

  updateShowroom();
  resetAutoplay();
}

/**
 * ============================================================================
 * FAQ ACORDEÃO COM TRANSIÇÃO ULTRA-SUAVE
 * ============================================================================
 */

/**
 * ============================================================================
 * ABERTURA CINEMÁTICA 3D & SPLASH PRELOADER (Cube Forge 3D)
 * Inspirado em https://en.manayerbamate.com/
 * Exibe o logotipo 3D com anéis orbitais giratórios e revela a marca de forma ultra-suave
 * ============================================================================
 */
function setupSiteIntroLoader() {
  const loader = document.getElementById("site-intro-loader");
  if (!loader) return;

  // Se preferência de acessibilidade por redução de movimento estiver ativa ou modo manutenção
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || (window.SITE_SETTINGS && window.SITE_SETTINGS.modo_manutencao)) {
    loader.classList.add("intro-hidden");
    document.body.classList.add("site-revealed");
    setTimeout(() => {
      if (loader.parentNode) loader.style.display = "none";
    }, 40);
    return;
  }

  document.body.classList.add("intro-active");

  let isDismissed = false;
  function dismissIntro() {
    if (isDismissed) return;
    isDismissed = true;

    // Dispara a revelação suave em névoa de luzes suaves e dissolução de vidro fosco
    loader.classList.add("intro-revealing");
    document.body.classList.remove("intro-active");
    document.body.classList.add("site-revealed");

    // Transição suave de 750ms dissolvendo o vidro fosco e névoa neon
    setTimeout(() => {
      loader.classList.add("intro-hidden");
    }, 750);

    // Oculta completamente do DOM após o término da animação
    setTimeout(() => {
      loader.style.display = "none";
      loader.setAttribute("aria-hidden", "true");
    }, 1050);
  }

  // Permitir fechamento instantâneo ao clicar em qualquer lugar da tela ou pressionar tecla
  loader.addEventListener("click", dismissIntro, { once: true });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" || e.key === " " || e.key === "Enter") dismissIntro();
  }, { once: true });

  // Exibe a vinheta com luzes suaves por 1.1s e então desencadeia a revelação suave
  setTimeout(dismissIntro, 1100);
}

function setupFaqAccordion() {
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(item => {
    // Garante que todas as dúvidas comecem 100% fechadas por padrão
    item.removeAttribute("open");
    item.classList.remove("faq-open");

    const summary = item.querySelector("summary");
    if (!summary) return;

    summary.addEventListener("click", (e) => {
      e.preventDefault();

      // Cancelar timer de fechamento pendente caso o usuário clique rapidamente
      if (item._faqCloseTimer) {
        clearTimeout(item._faqCloseTimer);
        item._faqCloseTimer = null;
      }

      const isOpen = item.classList.contains("faq-open");

      if (isOpen) {
        // Suavemente recolhe via CSS Grid (1fr -> 0fr)
        item.classList.remove("faq-open");
        
        // Remove o atributo 'open' nativo apenas quando a altura já tiver zerado suavemente
        item._faqCloseTimer = setTimeout(() => {
          item.removeAttribute("open");
          item._faqCloseTimer = null;
        }, 340);
      } else {
        // Suavemente expande
        item.setAttribute("open", "");
        void item.offsetWidth; // Força recálculo do layout para o CSS Grid transicionar suave
        item.classList.add("faq-open");
      }
    });
  });
}

/**
 * ============================================================================
 * SISTEMA DE CARRINHO DE COMPRAS & CHECKOUT VIA WHATSAPP
 * ============================================================================
 */
let cart = [];
let toastTimeout = null;

// parseItemPrice movida para o topo com suporte a números puros e formatProductPrice

function formatBRL(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\u00a0/g, " ");
}

function syncCartWithCatalog() {
  if (!Array.isArray(cart) || cart.length === 0) return;
  const pool = (ALL_PRODUCTS && ALL_PRODUCTS.length > 0) ? ALL_PRODUCTS : FALLBACK_CATALOG_ITEMS;
  let changed = false;
  cart.forEach(item => {
    const prod = pool.find(p => p.id === item.id);
    if (prod) {
      const orderOnly = Boolean(prod.somente_encomenda);
      if (item.somente_encomenda !== orderOnly) {
        item.somente_encomenda = orderOnly;
        changed = true;
      }
      if (item.estoque !== (prod.estoque || 0)) {
        item.estoque = prod.estoque || 0;
        changed = true;
      }
      // Sincroniza preços no carrinho para evitar divergências com o CMS
      if (item.numericPrice !== prod.numericPrice || item.price !== prod.price) {
        item.numericPrice = prod.numericPrice;
        item.price = prod.price;
        changed = true;
      }
    }
  });
  if (changed) {
    try {
      localStorage.setItem("cubeforge_cart", JSON.stringify(cart));
    } catch (_) {}
  }
}

function loadCart() {
  try {
    const saved = localStorage.getItem("cubeforge_cart");
    if (saved) {
      cart = JSON.parse(saved);
      if (!Array.isArray(cart)) cart = [];
    }
  } catch (err) {
    console.error("Erro ao carregar carrinho:", err);
    cart = [];
  }
  syncCartWithCatalog();
  updateCartUI();
}

function saveCart() {
  try {
    localStorage.setItem("cubeforge_cart", JSON.stringify(cart));
  } catch (err) {
    console.error("Erro ao salvar carrinho:", err);
  }
  updateCartUI();
}

window.addToCart = function(productId, quantity = 1, triggerBtn = null, chosenColor = null) {
  const product = (CATALOG_ITEMS && CATALOG_ITEMS.find(p => p.id === productId)) || (ALL_PRODUCTS && ALL_PRODUCTS.find(p => p.id === productId));
  if (!product) return;

  // Animação imediata no botão clicado (+ Carrinho)
  if (triggerBtn) {
    triggerBtn.classList.remove("btn-added-pulse");
    void triggerBtn.offsetWidth;
    triggerBtn.classList.add("btn-added-pulse");
    setTimeout(() => triggerBtn.classList.remove("btn-added-pulse"), 450);
  }

  // Determina cor selecionada
  let selectedColor = chosenColor;
  if (!selectedColor && window.__modalCurrentColor && window.__modalCurrentProductId === productId) {
    selectedColor = window.__modalCurrentColor;
  } else if (!selectedColor && window.__cardSelectedColor && window.__cardSelectedColor[productId]) {
    selectedColor = window.__cardSelectedColor[productId];
  } else if (!selectedColor && Array.isArray(product.cores) && product.cores.length > 0) {
    selectedColor = product.cores[0];
  }

  const colorName = selectedColor ? selectedColor.nome : null;
  const existing = cart.find(item => item.id === productId && ((item.selectedColor ? item.selectedColor.nome : null) === colorName));

  if (existing) {
    existing.quantity += quantity;
    existing.estoque = product.estoque || 0;
    existing.somente_encomenda = Boolean(product.somente_encomenda);
  } else {
    cart.push({
      id: product.id,
      cartItemId: `${product.id}_${colorName ? encodeURIComponent(colorName) : 'default'}`,
      title: product.title,
      price: (selectedColor && selectedColor.preco) ? selectedColor.preco : product.price,
      numericPrice: (selectedColor && selectedColor.numericPrice) ? selectedColor.numericPrice : parseItemPrice(product.price),
      image: (selectedColor && selectedColor.imagem) ? selectedColor.imagem : product.image,
      icon: product.icon,
      categoryName: product.categoryName,
      estoque: product.estoque || 0,
      somente_encomenda: Boolean(product.somente_encomenda),
      quantity: quantity,
      selectedColor: selectedColor ? {
        nome: selectedColor.nome,
        hex: selectedColor.hex,
        imagem: selectedColor.imagem
      } : null
    });
  }

  saveCart();
  const toastSuffix = selectedColor ? ` (${selectedColor.nome})` : "";
  showCartToast(product.title + toastSuffix, "add", "Adicionado ao carrinho!");
  animateCartBadges();
};

window.updateCartQuantity = function(productId, delta) {
  const itemIndex = cart.findIndex(item => item.id === productId);
  if (itemIndex === -1) return;

  if (cart[itemIndex].quantity + delta <= 0) {
    const itemTitle = cart[itemIndex].title;
    cart.splice(itemIndex, 1);
    saveCart();
    showCartToast(itemTitle, "remove", "Item removido do carrinho");
    return;
  }

  cart[itemIndex].quantity += delta;
  saveCart();
};

window.removeFromCart = function(productId) {
  const item = cart.find(i => i.id === productId);
  const itemTitle = item ? item.title : "Item";
  cart = cart.filter(i => i.id !== productId);
  saveCart();
  showCartToast(itemTitle, "remove", "Item removido do carrinho");
};

window.clearCart = function() {
  if (cart.length === 0) return;
  cart = [];
  saveCart();
  const notesInput = document.getElementById("cart-custom-notes");
  if (notesInput) notesInput.value = "";
  updateCartNotesValidation();
  const confirmBar = document.getElementById("cart-clear-confirm-bar");
  if (confirmBar) confirmBar.classList.remove("active");
  showCartToast("Carrinho esvaziado", "empty", "Todos os itens foram removidos");
};

function getCartCount() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function getCartTotal() {
  return cart.reduce((total, item) => total + (item.numericPrice * item.quantity), 0);
}

function updateCartUI() {
  const totalCount = getCartCount();
  const totalPrice = getCartTotal();

  // Atualizar badge do Desktop
  const navBadge = document.getElementById("nav-cart-badge");
  if (navBadge) {
    navBadge.textContent = totalCount;
    navBadge.style.display = totalCount > 0 ? "inline-flex" : "none";
  }

  // Atualizar badge do Celular
  const mobileBadge = document.getElementById("mobile-cart-badge");
  if (mobileBadge) {
    mobileBadge.textContent = totalCount;
    mobileBadge.style.display = totalCount > 0 ? "inline-flex" : "none";
  }

  const mobileFloatBtn = document.getElementById("mobile-cart-btn");
  if (mobileFloatBtn) {
    mobileFloatBtn.classList.toggle("has-items", totalCount > 0);
  }

  // Contador no cabeçalho do drawer
  const headerCount = document.getElementById("cart-header-count");
  if (headerCount) {
    headerCount.textContent = `(${totalCount})`;
  }

  // Total Estimado no cabeçalho e resumos
  const totalDisplay = document.getElementById("cart-total-display");
  if (totalDisplay) {
    totalDisplay.textContent = formatBRL(totalPrice);
  }

  // Rodapé Fixo Slim Estilo iFood (Total e Quantidade)
  const fixedTotalDisplay = document.getElementById("cart-fixed-total-display");
  if (fixedTotalDisplay) {
    fixedTotalDisplay.textContent = formatBRL(totalPrice);
  }

  const fixedCountDisplay = document.getElementById("cart-fixed-count-display");
  if (fixedCountDisplay) {
    fixedCountDisplay.textContent = `/ ${totalCount} ${totalCount === 1 ? "item" : "itens"}`;
  }

  // Resumo de Valores Integrado à Rolagem
  const scrollSummaryTotal = document.getElementById("scroll-summary-items-total");
  if (scrollSummaryTotal) {
    scrollSummaryTotal.textContent = formatBRL(totalPrice);
  }

  // Lista de itens no corpo do carrinho
  const container = document.getElementById("cart-items-container");
  const footerPanel = document.getElementById("cart-footer-panel");
  const step1BottomContent = document.getElementById("cart-step1-bottom-content");
  const btnHeaderClean = document.getElementById("btn-header-clean");

  if (!container) return;

  if (cart.length === 0) {
    if (typeof setCartStep === "function") setCartStep(1);
    container.innerHTML = `
      <div class="cart-empty-state">
        <div class="cart-empty-icon"><i class="fa-solid fa-cart-shopping"></i></div>
        <h4>Seu carrinho está vazio</h4>
        <p>Explore as peças de impressão 3D e adicione seus itens favoritos!</p>
        <button class="btn-cart-start" onclick="closeCart(); scrollToCatalogProducts();">
          <i class="fa-solid fa-compass"></i> Ver Catálogo
        </button>
      </div>
    `;
    if (footerPanel) footerPanel.style.display = "none";
    if (step1BottomContent) step1BottomContent.style.display = "none";
    if (btnHeaderClean) btnHeaderClean.style.display = "none";
  } else {
    if (footerPanel) footerPanel.style.display = "flex";
    if (step1BottomContent) step1BottomContent.style.display = "flex";
    if (btnHeaderClean) {
      btnHeaderClean.style.display = (currentCartStep === 1) ? "inline-block" : "none";
    }

    container.innerHTML = cart.map((item, cIndex) => {
      const imgContent = item.image 
        ? renderCardMediaElement(item.image, item.title)
        : `<i class="${item.icon}"></i>`;
      const itemSubtotal = formatBRL(item.numericPrice * item.quantity);

      let stockTagHtml = "";
      if (item.somente_encomenda) {
        stockTagHtml = `<span class="cart-item-stock-tag order-only">📦 Somente sob Encomenda</span>`;
      } else if (item.estoque > 0) {
        stockTagHtml = `<span class="cart-item-stock-tag">⚡ Pronta Entrega (${item.estoque} disp.)</span>`;
      }

      const colorPillHtml = item.selectedColor ? `
        <div class="cart-item-color-pill">
          <span class="color-dot-mini" style="background-color: ${item.selectedColor.hex};"></span>
          <span>Cor: <strong>${item.selectedColor.nome}</strong></span>
        </div>
      ` : '';

      return `
        <div class="cart-item-card">
          <div class="cart-item-img">
            ${imgContent}
          </div>
          <div class="cart-item-details">
            <h4 class="cart-item-title">${item.title}</h4>
            ${colorPillHtml}
            <div class="cart-item-unit-price">${item.price} cada</div>
            ${stockTagHtml}
            <div class="cart-item-actions-row">
              <div class="qty-control-box">
                <button class="qty-btn" onclick="updateCartQuantityByIndex(${cIndex}, -1)" aria-label="Diminuir quantidade">
                  <i class="fa-solid fa-minus"></i>
                </button>
                <span class="qty-number">${item.quantity}</span>
                <button class="qty-btn" onclick="updateCartQuantityByIndex(${cIndex}, 1)" aria-label="Aumentar quantidade">
                  <i class="fa-solid fa-plus"></i>
                </button>
              </div>
              <span class="cart-item-subtotal">${itemSubtotal}</span>
            </div>
          </div>
          <button class="cart-item-remove-btn" onclick="removeFromCartByIndex(${cIndex})" title="Remover item">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      `;
    }).join("");
  }

  updateCartValidation();
  if (currentCartStep === 2 && typeof renderCartStep2 === "function") renderCartStep2();
  if (currentCartStep === 3 && typeof renderCartStep3 === "function") renderCartStep3();
}


/**
 * ============================================================================
 * GERENCIADOR DE ETAPAS DO CARRINHO (3 ETAPAS: ITENS -> PAGAMENTO -> ENTREGA)
 * ============================================================================
 */
let currentCartStep = 1;

function setCartStep(step) {
  if (!isOnlineCheckoutEnabled() && step === 3) {
    step = 2;
  }
  currentCartStep = step;
  const drawer = document.getElementById("cart-drawer");
  const backBtn = document.getElementById("cart-back-step-btn");
  const pill1 = document.getElementById("cart-step-pill-1");
  const pill2 = document.getElementById("cart-step-pill-2");
  const pill3 = document.getElementById("cart-step-pill-3");
  const titleText = document.getElementById("cart-header-title-text");
  const btnHeaderClean = document.getElementById("btn-header-clean");

  if (drawer) {
    drawer.setAttribute("data-current-step", String(step));
  }

  // Pílula 1: Itens
  if (pill1) {
    pill1.classList.toggle("active", step === 1);
    pill1.setAttribute("aria-selected", step === 1 ? "true" : "false");
    const badge1 = pill1.querySelector(".step-badge");
    if (badge1) badge1.innerHTML = step > 1 ? '<i class="fa-solid fa-check"></i>' : '1';
  }

  // Pílula 2: Pagamento
  if (pill2) {
    pill2.classList.toggle("active", step === 2);
    pill2.setAttribute("aria-selected", step === 2 ? "true" : "false");
    const badge2 = pill2.querySelector(".step-badge");
    if (badge2) badge2.innerHTML = step > 2 ? '<i class="fa-solid fa-check"></i>' : '2';
  }

  // Pílula 3: Entrega & Frete Correios
  if (pill3) {
    pill3.classList.toggle("active", step === 3);
    pill3.setAttribute("aria-selected", step === 3 ? "true" : "false");
    const badge3 = pill3.querySelector(".step-badge");
    if (badge3) badge3.innerHTML = '3';
  }

  if (step === 1) {
    if (backBtn) backBtn.style.display = "none";
    if (titleText) titleText.textContent = "Meu Carrinho";
    if (btnHeaderClean) btnHeaderClean.style.display = (cart && cart.length > 0) ? "inline-block" : "none";
  } else if (step === 2) {
    if (!cart || cart.length === 0) {
      setCartStep(1);
      return;
    }
    if (backBtn) backBtn.style.display = "inline-flex";
    if (titleText) titleText.textContent = "Forma de Pagamento";
    if (btnHeaderClean) btnHeaderClean.style.display = "none";
    renderCartStep2();
    const paymentBody = document.querySelector(".cart-payment-body");
    if (paymentBody) paymentBody.scrollTop = 0;
  } else if (step === 3) {
    if (!cart || cart.length === 0) {
      setCartStep(1);
      return;
    }
    if (backBtn) backBtn.style.display = "inline-flex";
    if (titleText) titleText.textContent = "Entrega & Checkout";
    if (btnHeaderClean) btnHeaderClean.style.display = "none";
    renderCartStep3();
    const deliveryBody = document.querySelector(".cart-delivery-body");
    if (deliveryBody) deliveryBody.scrollTop = 0;

    // Dispara cálculo de frete na Etapa 3 se já houver CEP salvo e ainda não calculado
    const cepInput = document.getElementById("checkout-cust-cep");
    const cleanCep = (cepInput?.value || "").replace(/\D/g, "");
    if (cleanCep.length === 8 && !selectedShippingOption) {
      calculateShippingForCart(cleanCep, true);
    }
  }

  updateCartValidation();
}

let selectedShippingOption = null;
let lastCalculatedQuotes = [];
let isCalculatingShipping = false;

/**
 * Tabela Oficial de Frete Correios (SEDEX e PAC)
 * Calcula valores e prazos reais com base no estado e cidade de destino.
 */
function getRegionalShippingQuotes(destCep, addressData) {
  const cleanCep = (destCep || "").replace(/\D/g, "");
  const uf = (addressData && addressData.uf ? addressData.uf.toUpperCase() : "ES");
  
  const totalUnits = cart.reduce((acc, item) => acc + item.quantity, 0) || 1;
  const extraWeightFactor = Math.max(0, (totalUnits - 1) * 1.50);

  const quotes = [];

  // Somente Correios (SEDEX e PAC)
  if (uf === "ES") {
    quotes.push({
      id: "correios_sedex",
      name: "SEDEX",
      company: "Correios",
      price: +(15.90 + extraWeightFactor * 0.8).toFixed(2),
      days: "1 a 2 dias úteis",
      tag: "Mais Rápido",
      desc: "Envio prioritário dos Correios com rastreamento oficial"
    });
    quotes.push({
      id: "correios_pac",
      name: "PAC",
      company: "Correios",
      price: +(13.50 + extraWeightFactor * 0.6).toFixed(2),
      days: "2 a 4 dias úteis",
      tag: "Econômico",
      desc: "Envio econômico dos Correios com rastreamento oficial"
    });
  } else if (["SP", "RJ", "MG"].includes(uf)) {
    // Sudeste
    quotes.push({
      id: "correios_sedex",
      name: "SEDEX",
      company: "Correios",
      price: +(28.90 + extraWeightFactor * 1.8).toFixed(2),
      days: "2 a 3 dias úteis",
      tag: "Mais Rápido",
      desc: "Envio prioritário dos Correios com rastreamento oficial"
    });
    quotes.push({
      id: "correios_pac",
      name: "PAC",
      company: "Correios",
      price: +(21.50 + extraWeightFactor * 1.2).toFixed(2),
      days: "4 a 6 dias úteis",
      tag: "Econômico",
      desc: "Envio econômico dos Correios com rastreamento oficial"
    });
  } else if (["PR", "SC", "RS", "DF", "GO", "MS", "MT"].includes(uf)) {
    // Sul e Centro-Oeste
    quotes.push({
      id: "correios_sedex",
      name: "SEDEX",
      company: "Correios",
      price: +(42.90 + extraWeightFactor * 2.2).toFixed(2),
      days: "3 a 4 dias úteis",
      tag: "Mais Rápido",
      desc: "Envio prioritário dos Correios com rastreamento oficial"
    });
    quotes.push({
      id: "correios_pac",
      name: "PAC",
      company: "Correios",
      price: +(27.90 + extraWeightFactor * 1.4).toFixed(2),
      days: "6 a 9 dias úteis",
      tag: "Econômico",
      desc: "Envio econômico dos Correios com rastreamento oficial"
    });
  } else if (["BA", "PE", "CE", "PB", "RN", "AL", "SE", "MA", "PI"].includes(uf)) {
    // Nordeste
    quotes.push({
      id: "correios_sedex",
      name: "SEDEX",
      company: "Correios",
      price: +(48.90 + extraWeightFactor * 2.4).toFixed(2),
      days: "3 a 5 dias úteis",
      tag: "Mais Rápido",
      desc: "Envio prioritário dos Correios com rastreamento oficial"
    });
    quotes.push({
      id: "correios_pac",
      name: "PAC",
      company: "Correios",
      price: +(29.90 + extraWeightFactor * 1.5).toFixed(2),
      days: "7 a 10 dias úteis",
      tag: "Econômico",
      desc: "Envio econômico dos Correios com rastreamento oficial"
    });
  } else {
    // Norte
    quotes.push({
      id: "correios_sedex",
      name: "SEDEX",
      company: "Correios",
      price: +(68.90 + extraWeightFactor * 3.0).toFixed(2),
      days: "4 a 6 dias úteis",
      tag: "Mais Rápido",
      desc: "Envio prioritário dos Correios com rastreamento oficial"
    });
    quotes.push({
      id: "correios_pac",
      name: "PAC",
      company: "Correios",
      price: +(38.90 + extraWeightFactor * 1.6).toFixed(2),
      days: "10 a 16 dias úteis",
      tag: "Econômico",
      desc: "Envio econômico dos Correios com rastreamento oficial"
    });
  }

  return quotes;
}

/**
 * Consulta a API do Melhor Envio (se token estiver configurado)
 */
async function requestMelhorEnvioApi(destCep, addressData) {
  const token = SITE_CONFIG.melhorEnvioToken;
  if (!token) return null;

  const originCep = (SITE_CONFIG.cepOrigem || "29101010").replace(/\D/g, "");
  const cleanDestCep = destCep.replace(/\D/g, "");
  const baseUrl = SITE_CONFIG.melhorEnvioSandbox 
    ? "https://sandbox.melhorenvio.com.br/api/v2/me/shipment/calculate"
    : "https://melhorenvio.com.br/api/v2/me/shipment/calculate";

  const totalUnits = cart.reduce((acc, item) => acc + item.quantity, 0) || 1;
  const payload = {
    from: { postal_code: originCep },
    to: { postal_code: cleanDestCep },
    package: {
      height: Math.min(60, 10 + totalUnits * 2),
      width: 16,
      length: Math.min(60, 16 + totalUnits * 3),
      weight: Math.min(10, Math.max(0.35, totalUnits * 0.25))
    },
    options: {
      receipt: false,
      own_hand: false
    }
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      const valid = data.filter(s => {
        if (s.error) return false;
        const price = parseFloat(s.custom_price || s.price);
        if (isNaN(price) || price <= 0) return false;
        // Filtro estrito: Somente serviços oficiais dos Correios (SEDEX e PAC)
        const comp = (s.company && s.company.name) ? s.company.name.toLowerCase() : "";
        const svc = (s.name || "").toLowerCase();
        return comp.includes("correios") || svc.includes("sedex") || svc.includes("pac");
      });
      if (valid.length > 0) {
        return valid.map((s, idx) => ({
          id: `melhor_${s.id || idx}`,
          name: s.name,
          company: "Correios",
          price: parseFloat(s.custom_price || s.price),
          days: (s.custom_delivery_time || s.delivery_time) ? `${s.custom_delivery_time || s.delivery_time} dias úteis` : "A consultar",
          tag: /sedex/i.test(s.name) ? "Mais Rápido" : "Econômico",
          desc: "Cotação oficial dos Correios via Melhor Envio"
        }));
      }
    }
  } catch (err) {
    console.warn("Aviso ao conectar na API do Melhor Envio (usando cotação inteligente de mercado):", err);
  }
  return null;
}

/**
 * Calcula frete via CEP com preenchimento automático do endereço
 */
async function calculateShippingForCart(targetCep, autoTriggered = false) {
  const cleanCep = (targetCep || "").replace(/\D/g, "");
  const feedbackEl = document.getElementById("cep-feedback-msg");
  const optionsWrapper = document.getElementById("shipping-options-wrapper");
  const addressWrapper = document.getElementById("address-details-wrapper");
  const btnCalc = document.getElementById("btn-calc-cep");
  const spinner = btnCalc ? btnCalc.querySelector(".btn-cep-spinner") : null;
  const icon = btnCalc ? btnCalc.querySelector(".btn-cep-icon") : null;
  const btnText = btnCalc ? btnCalc.querySelector(".btn-cep-text") : null;
  const cityInput = document.getElementById("checkout-cust-city");

  if (cleanCep.length !== 8) {
    if (!autoTriggered && feedbackEl) {
      feedbackEl.style.display = "block";
      feedbackEl.className = "cep-feedback-msg error";
      feedbackEl.textContent = "Digite o CEP completo com 8 números.";
    }
    if (cityInput) cityInput.value = "";
    if (optionsWrapper) optionsWrapper.style.display = "none";
    selectedShippingOption = null;
    renderCartStep3();
    return;
  }

  if (isCalculatingShipping) return;
  isCalculatingShipping = true;

  if (spinner) spinner.style.display = "inline-block";
  if (icon) icon.style.display = "none";
  if (btnText) btnText.textContent = "Calculando...";
  if (feedbackEl) {
    feedbackEl.style.display = "block";
    feedbackEl.className = "cep-feedback-msg loading";
    feedbackEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Localizando cidade e calculando frete Correios...';
  }

  try {
    // 1. Consulta ViaCEP para obter Cidade, Estado e validação oficial
    const viaCepRes = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
    if (!viaCepRes.ok) throw new Error("Erro ao consultar CEP");
    const addressData = await viaCepRes.json();

    const streetInput = document.getElementById("checkout-cust-street");
    const bairroInput = document.getElementById("checkout-cust-bairro");
    const numberInput = document.getElementById("checkout-cust-number");
    const syncStatusText = document.getElementById("address-sync-status-text");

    if (addressData.erro) {
      if (feedbackEl) {
        feedbackEl.style.display = "block";
        feedbackEl.className = "cep-feedback-msg error";
        feedbackEl.textContent = "CEP não encontrado. Por favor, confira os números digitados.";
      }
      if (cityInput) cityInput.value = "";
      if (optionsWrapper) optionsWrapper.style.display = "none";
      selectedShippingOption = null;
      renderCartStep3();
      return;
    }

    // Preenche Cidade e Estado (UF) e BLOQUEIA para alteração manual conforme solicitado
    if (cityInput) {
      cityInput.value = `${addressData.localidade} - ${addressData.uf}`;
      cityInput.readOnly = true;
      cityInput.setAttribute("readonly", "readonly");
    }

    // Preenche Rua e Bairro como sugestão automática, mantendo-os 100% editáveis pelo cliente
    if (streetInput && addressData.logradouro) {
      streetInput.value = addressData.logradouro;
    }
    if (bairroInput && addressData.bairro) {
      bairroInput.value = addressData.bairro;
    }

    if (syncStatusText) {
      syncStatusText.textContent = "Endereço localizado pelo CEP (Cidade e Estado definidos automaticamente):";
    }

    if (addressWrapper) addressWrapper.style.display = "block";

    if (feedbackEl) {
      feedbackEl.style.display = "block";
      feedbackEl.className = "cep-feedback-msg success";
      feedbackEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> <strong>${addressData.localidade} - ${addressData.uf}</strong> localizado com sucesso!`;
    }

    // 2. Calcula opções de frete exclusivas dos Correios (SEDEX e PAC)
    let quotes = await requestMelhorEnvioApi(cleanCep, addressData);
    if (!quotes || quotes.length === 0) {
      quotes = getRegionalShippingQuotes(cleanCep, addressData);
    }

    lastCalculatedQuotes = quotes;
    renderShippingOptionsList(quotes);

    // Salva dados no localStorage
    saveCustomerDeliveryData(getCustomerDeliveryData());

    // Se o número ainda estiver em branco, move foco suave para o campo de número
    if (numberInput && !numberInput.value.trim()) {
      setTimeout(() => numberInput.focus(), 250);
    }
  } catch (err) {
    console.warn("Erro no cálculo do frete:", err);
    if (feedbackEl) {
      feedbackEl.style.display = "block";
      feedbackEl.className = "cep-feedback-msg error";
      feedbackEl.textContent = "Não foi possível calcular o frete agora. Tente novamente ou use o WhatsApp.";
    }
  } finally {
    isCalculatingShipping = false;
    if (spinner) spinner.style.display = "none";
    if (icon) icon.style.display = "inline-block";
    if (btnText) btnText.textContent = "Calcular";
  }
}

/**
 * Renderiza cards de opções de frete selecionáveis
 */
function renderShippingOptionsList(quotes) {
  const container = document.getElementById("shipping-options-list");
  const wrapper = document.getElementById("shipping-options-wrapper");
  if (!container || !wrapper) return;

  if (!quotes || quotes.length === 0) {
    wrapper.style.display = "none";
    return;
  }

  wrapper.style.display = "block";

  // Se já havia uma opção selecionada do mesmo tipo, preserva
  if (!selectedShippingOption || !quotes.some(q => q.id === selectedShippingOption.id)) {
    // Escolhe por padrão a mais rápida ou a primeira
    selectedShippingOption = quotes[0];
  }

  container.innerHTML = quotes.map(q => {
    const isSelected = selectedShippingOption && selectedShippingOption.id === q.id;
    const priceFormatted = q.price === 0 ? "Grátis" : formatBRL(q.price);
    const priceClass = q.price === 0 ? "shipping-price-badge free" : "shipping-price-badge";

    return `
      <div class="shipping-card-option ${isSelected ? "selected" : ""}" data-shipping-id="${q.id}" onclick="selectShippingOption('${q.id}')" role="radio" aria-checked="${isSelected}">
        <div class="shipping-card-left">
          <div class="shipping-radio-circle"></div>
          <div class="shipping-card-info">
            <div class="shipping-card-top-row">
              <span class="shipping-carrier-pill">${q.company}</span>
              <span class="shipping-service-name">${q.name}</span>
            </div>
            <span class="shipping-delivery-days"><i class="fa-regular fa-clock"></i> ${q.days}</span>
          </div>
        </div>
        <span class="${priceClass}">${priceFormatted}</span>
      </div>
    `;
  }).join("");

  renderCartStep3();
}

window.selectShippingOption = function(optionId) {
  const quote = lastCalculatedQuotes.find(q => q.id === optionId);
  if (!quote) return;

  selectedShippingOption = quote;

  // Atualiza classes visuais
  const cards = document.querySelectorAll(".shipping-card-option");
  cards.forEach(card => {
    const id = card.getAttribute("data-shipping-id");
    if (id === optionId) {
      card.classList.add("selected");
      card.setAttribute("aria-checked", "true");
    } else {
      card.classList.remove("selected");
      card.setAttribute("aria-checked", "false");
    }
  });

  renderCartStep3();
};

function saveCustomerDeliveryData(data) {
  try {
    localStorage.setItem("cubeforge_customer_data", JSON.stringify(data));
  } catch (e) {}
}

function getCustomerDeliveryData() {
  const getVal = (id) => {
    const el = document.getElementById(id);
    return el ? el.value.trim() : "";
  };
  return {
    name: getVal("checkout-cust-name"),
    phone: getVal("checkout-cust-phone"),
    email: getVal("checkout-cust-email"),
    cep: getVal("checkout-cust-cep"),
    street: getVal("checkout-cust-street"),
    number: getVal("checkout-cust-number"),
    comp: getVal("checkout-cust-comp"),
    bairro: getVal("checkout-cust-bairro"),
    city: getVal("checkout-cust-city")
  };
}

function highlightFieldError(element, message) {
  if (!element) return;
  element.classList.remove("field-error-shake");
  void element.offsetWidth;
  element.classList.add("field-error-shake");
  try {
    element.scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (e) {}
  element.focus();
  setTimeout(() => {
    element.classList.remove("field-error-shake");
  }, 1400);
  if (message) {
    showCartToast("Atenção", "warning", message);
  }
}

function loadSavedCustomerData() {
  try {
    const raw = localStorage.getItem("cubeforge_customer_data");
    if (!raw) return;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return;

    const nameInput = document.getElementById("checkout-cust-name");
    const phoneInput = document.getElementById("checkout-cust-phone");
    const emailInput = document.getElementById("checkout-cust-email");
    const cepInput = document.getElementById("checkout-cust-cep");
    const streetInput = document.getElementById("checkout-cust-street");
    const numberInput = document.getElementById("checkout-cust-number");
    const compInput = document.getElementById("checkout-cust-comp");
    const bairroInput = document.getElementById("checkout-cust-bairro");
    const cityInput = document.getElementById("checkout-cust-city");
    const addressWrapper = document.getElementById("address-details-wrapper");

    if (nameInput && data.name) nameInput.value = data.name;
    if (phoneInput && data.phone) phoneInput.value = data.phone;
    if (emailInput && data.email) emailInput.value = data.email;
    if (cepInput && data.cep) {
      cepInput.value = data.cep;
      if (streetInput && data.street) streetInput.value = data.street;
      if (numberInput && data.number) numberInput.value = data.number;
      if (compInput && data.comp) compInput.value = data.comp;
      if (bairroInput && data.bairro) bairroInput.value = data.bairro;
      if (cityInput && data.city) cityInput.value = data.city;
      if (addressWrapper && (data.street || data.number)) addressWrapper.style.display = "block";

      // Nota: o frete agora só é calculado quando o cliente avançar para a Etapa 3 (Entrega)
    }
  } catch (e) {}
}

function initDeliveryAndShippingEvents() {
  const phoneInput = document.getElementById("checkout-cust-phone");
  const cepInput = document.getElementById("checkout-cust-cep");
  const btnCalcCep = document.getElementById("btn-calc-cep");
  const cityInput = document.getElementById("checkout-cust-city");

  if (phoneInput) {
    phoneInput.addEventListener("input", (e) => {
      let v = e.target.value.replace(/\D/g, "");
      if (v.length > 11) v = v.slice(0, 11);
      if (v.length > 6) {
        e.target.value = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
      } else if (v.length > 2) {
        e.target.value = `(${v.slice(0, 2)}) ${v.slice(2)}`;
      } else if (v.length > 0) {
        e.target.value = `(${v}`;
      } else {
        e.target.value = "";
      }
    });
  }

  // O CEP é obrigatório e preenche automaticamente Cidade e Estado (que ficam bloqueadas)
  if (cepInput) {
    cepInput.addEventListener("input", (e) => {
      let v = e.target.value.replace(/\D/g, "");
      if (v.length > 8) v = v.slice(0, 8);
      if (v.length > 5) {
        e.target.value = `${v.slice(0, 5)}-${v.slice(5)}`;
      } else {
        e.target.value = v;
      }

      // Se o usuário apagar o CEP, limpa a cidade bloqueada e as opções de frete
      if (v.length < 8) {
        if (cityInput) cityInput.value = "";
        const shippingWrapper = document.getElementById("shipping-options-wrapper");
        if (shippingWrapper) shippingWrapper.style.display = "none";
        selectedShippingOption = null;
        renderCartStep3();
      }

      // Ao completar 8 dígitos, busca cidade/estado e calcula frete Correios imediatamente
      if (v.length === 8) {
        calculateShippingForCart(v, true);
      }
    });

    cepInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        calculateShippingForCart(cepInput.value, false);
      }
    });
  }

  if (btnCalcCep) {
    btnCalcCep.addEventListener("click", () => {
      if (cepInput) calculateShippingForCart(cepInput.value, false);
    });
  }

  // Se o cliente clicar no campo de Cidade bloqueado sem CEP, orienta amigavelmente
  if (cityInput) {
    cityInput.addEventListener("click", () => {
      if (!cityInput.value.trim()) {
        showCartToast("Informe seu CEP", "warning", "Para calcular o frete");
        if (cepInput) cepInput.focus();
      }
    });
  }

  // Auto-salva informações e remove alerta visual ao digitar nos campos editáveis
  // (Rua, Número, Complemento, Bairro continuam 100% editáveis pelo cliente)
  const monitoredFields = [
    "checkout-cust-name",
    "checkout-cust-phone",
    "checkout-cust-email",
    "checkout-cust-street",
    "checkout-cust-number",
    "checkout-cust-comp",
    "checkout-cust-bairro"
  ];
  monitoredFields.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => {
        el.classList.remove("field-error-shake");
        saveCustomerDeliveryData(getCustomerDeliveryData());
      });
    }
  });

  loadSavedCustomerData();
}

function renderCartStep2() {
  const summaryPreview = document.getElementById("summary-items-preview");
  const summaryCount = document.getElementById("summary-items-count");
  const summarySubtotal = document.getElementById("summary-subtotal-amount");
  const conditionsBox = document.getElementById("cart-payment-conditions");

  const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const itemsPrice = cart.reduce((acc, item) => acc + (item.numericPrice * item.quantity), 0);

  if (summaryCount) {
    summaryCount.textContent = totalCount + (totalCount === 1 ? " item" : " itens");
  }

  if (summarySubtotal) {
    summarySubtotal.textContent = formatBRL(itemsPrice);
  }

  if (summaryPreview) {
    summaryPreview.innerHTML = cart.map(item => {
      const imgHtml = item.image 
        ? `<img src="${item.image}" alt="${item.title}" class="summary-item-thumb">`
        : `<div class="summary-item-thumb" style="display:flex;align-items:center;justify-content:center;"><i class="${item.icon}"></i></div>`;
      return `
        <div class="summary-item-row">
          <div class="summary-item-left">
            ${imgHtml}
            <span class="summary-item-title">${item.title}</span>
          </div>
          <span class="summary-item-qty">${item.quantity}x</span>
          <span class="summary-item-price">${formatBRL(item.numericPrice * item.quantity)}</span>
        </div>
      `;
    }).join("");
  }

  if (conditionsBox) {
    const notesInput = document.getElementById("cart-custom-notes");
    const hasNotes = notesInput ? (notesInput.value.trim().length > 0) : false;
    const hasOrderOnly = cart.some(item => Boolean(item.somente_encomenda));

    let html = "";
    if (hasOrderOnly) {
      html += `
        <div class="cart-order-only-warning active" id="cart-order-only-warning" role="alert" aria-live="polite">
          <div class="cart-order-only-warning-header">
            <div class="cart-order-only-warning-icon">
              <i class="fa-solid fa-box-archive"></i>
            </div>
            <span class="cart-order-only-warning-title">Item Somente sob Encomenda no Carrinho</span>
          </div>
          <p class="cart-order-only-warning-text">
            Seu carrinho contém produto(s) <strong>somente sob encomenda</strong>. Para comprar online, remova o item sob encomenda, ou finalize seu pedido diretamente pelo <strong>WhatsApp</strong>.
          </p>
          <div class="cart-order-only-warning-pill">
            <i class="fa-solid fa-lock"></i> Pagamento online indisponível para encomendas
          </div>
        </div>
      `;
    }
    if (hasNotes) {
      html += `
        <div class="cart-notes-warning active" id="cart-notes-warning" role="alert" aria-live="polite">
          <div class="cart-notes-warning-header">
            <div class="cart-notes-warning-icon">
              <i class="fa-solid fa-triangle-exclamation"></i>
            </div>
            <span class="cart-notes-warning-title">Atenção para Pedidos Personalizados</span>
          </div>
          <p class="cart-notes-warning-text">
            Como seu pedido contém <strong>observações personalizadas</strong>, ele deve ser alinhado diretamente pelo <strong>WhatsApp</strong> para combinarmos cores, nomes e acabamentos.
          </p>
          <div class="cart-notes-warning-pill">
            <i class="fa-solid fa-lock"></i> Pagamento online desativado temporariamente
          </div>
        </div>
      `;
    }
    if (!hasOrderOnly && !hasNotes) {
      if (!isOnlineCheckoutEnabled()) {
        html += `
          <div class="payment-condition-box alert-ready">
            <div class="payment-condition-header">
              <i class="fa-brands fa-whatsapp"></i>
              <span>Finalização via WhatsApp</span>
            </div>
            <p>Seus itens estão prontos! Clique no botão abaixo para conversar conosco no WhatsApp. Combinamos todos os detalhes da entrega, personalizações e forma de pagamento diretamente com você.</p>
          </div>
        `;
      } else {
        html += `
          <div class="payment-condition-box alert-ready">
            <div class="payment-condition-header">
              <i class="fa-solid fa-circle-check"></i>
              <span>Pronto para Finalizar</span>
            </div>
            <p>Você pode pagar online com segurança no <strong>Cartão em até 12x</strong> ou <strong>Pix</strong>, ou se preferir, pode finalizar direto pelo <strong>WhatsApp</strong>.</p>
          </div>
        `;
      }
    }
    conditionsBox.innerHTML = html;

    const paymentTitle = document.querySelector(".payment-block-title");
    if (paymentTitle) {
      paymentTitle.textContent = isOnlineCheckoutEnabled()
        ? "Como prefere finalizar seu pedido?"
        : "Finalize seu pedido diretamente com nossa equipe:";
    }

    const infoBadge = document.querySelector(".payment-step-info-badge span");
    if (infoBadge) {
      infoBadge.textContent = isOnlineCheckoutEnabled()
        ? "No Cartão/Pix, o frete Correios é calculado na etapa de entrega. No WhatsApp, combinamos tudo com você."
        : "Finalize seu pedido pelo WhatsApp oficial da Cube Forge. Combinamos entrega, prazos e pagamento com você!";
    }
  }

  updateCartValidation();
}

function renderCartStep3() {
  const summaryCount = document.getElementById("summary-items-count-step3");
  const summarySubtotal = document.getElementById("summary-subtotal-amount-step3");
  const summaryShipping = document.getElementById("summary-shipping-amount");
  const summaryTotal = document.getElementById("summary-total-amount");

  const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const itemsPrice = cart.reduce((acc, item) => acc + (item.numericPrice * item.quantity), 0);
  const shippingPrice = selectedShippingOption ? selectedShippingOption.price : 0;
  const grandTotal = itemsPrice + shippingPrice;

  if (summaryCount) {
    summaryCount.textContent = totalCount + (totalCount === 1 ? " item" : " itens");
  }

  if (summarySubtotal) {
    summarySubtotal.textContent = formatBRL(itemsPrice);
  }

  if (summaryShipping) {
    if (selectedShippingOption) {
      const priceText = selectedShippingOption.price === 0 ? "Grátis" : formatBRL(selectedShippingOption.price);
      summaryShipping.innerHTML = `${selectedShippingOption.company} ${selectedShippingOption.name} (<strong>${priceText}</strong>)`;
      summaryShipping.className = selectedShippingOption.price === 0 ? "shipping-amount-text free" : "shipping-amount-text";
    } else {
      summaryShipping.textContent = "Digite o CEP ou endereço acima";
      summaryShipping.className = "shipping-amount-text";
    }
  }

  if (summaryTotal) {
    summaryTotal.textContent = formatBRL(grandTotal);
  }

  // Na Etapa 1, os totais refletem SEMPRE apenas os itens, sem frete antecipado
  const step1Shipping = document.getElementById("step1-shipping-label");
  const cartTotalDisplay = document.getElementById("cart-total-display");
  const cartFixedTotal = document.getElementById("cart-fixed-total-display");

  if (step1Shipping) {
    step1Shipping.textContent = "A calcular na etapa de entrega ›";
  }

  // Na Etapa 1 e barra inferior fixa, o total é SEMPRE apenas a soma dos itens
  if (cartTotalDisplay) {
    cartTotalDisplay.textContent = formatBRL(itemsPrice);
  }
  if (cartFixedTotal) {
    cartFixedTotal.textContent = formatBRL(itemsPrice);
  }

  updateCartValidation();
}
window.renderCartStep3 = renderCartStep3;
window.setCartStep = setCartStep;

window.openCart = function() {
  if (SITE_SETTINGS.modo_manutencao) {
    applyMaintenanceMode(true);
    return;
  }
  const overlay = document.getElementById("cart-overlay");
  if (overlay) {
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
    setCartStep(1);
    updateCartValidation();
  }
};

window.closeCart = function() {
  const overlay = document.getElementById("cart-overlay");
  if (overlay) {
    overlay.classList.remove("active");
    document.body.style.overflow = "";
  }
  const confirmBar = document.getElementById("cart-clear-confirm-bar");
  if (confirmBar) confirmBar.classList.remove("active");

};


/**
 * Valida o carrinho e atualiza avisos e estado do botão de checkout online:
 * - Se houver produtos "Somente sob Encomenda": exibe aviso específico e bloqueia compra online.
 * - Se houver observações digitadas: exibe aviso de personalização e bloqueia compra online.
 * - Se estiver limpo: habilita o botão para gerar o checkout unificado na InfinitePay.
 */
function updateCartValidation() {
  const notesInput = document.getElementById("cart-custom-notes");
  const notesWarningEl = document.getElementById("cart-notes-warning");
  const orderOnlyWarningEl = document.getElementById("cart-order-only-warning");
  const btnGotoCard = document.getElementById("btn-goto-card-checkout");
  const btnCheckoutJim = document.getElementById("btn-checkout-jim");

  const hasNotes = notesInput ? (notesInput.value.trim().length > 0) : false;
  const hasOrderOnly = cart.some(item => Boolean(item.somente_encomenda));

  // 1. Alerta de Item Somente sob Encomenda no Carrinho
  if (orderOnlyWarningEl) {
    if (hasOrderOnly) {
      orderOnlyWarningEl.classList.add("active");
    } else {
      orderOnlyWarningEl.classList.remove("active");
    }
  }

  // 2. Alerta de Observações Personalizadas
  if (notesWarningEl) {
    if (hasNotes) {
      notesWarningEl.classList.add("active");
    } else {
      notesWarningEl.classList.remove("active");
    }
  }

  // 3. Atualiza estado do botão de prosseguir para Cartão (Etapa 2)
  if (btnGotoCard) {
    if (!isOnlineCheckoutEnabled()) {
      btnGotoCard.style.display = "none";
    } else {
      btnGotoCard.style.display = "";
    }
    if (hasOrderOnly) {
      btnGotoCard.classList.add("disabled");
      btnGotoCard.setAttribute("aria-disabled", "true");
      btnGotoCard.setAttribute("tabindex", "-1");
      btnGotoCard.innerHTML = '<i class="fa-solid fa-lock"></i> Pagamento Online Indisponível (Item sob Encomenda)';
      btnGotoCard.title = "Seu carrinho contém item(ns) sob encomenda. Remova-o(s) para pagar no cartão ou finalize seu pedido pelo WhatsApp.";
    } else if (hasNotes) {
      btnGotoCard.classList.add("disabled");
      btnGotoCard.setAttribute("aria-disabled", "true");
      btnGotoCard.setAttribute("tabindex", "-1");
      btnGotoCard.innerHTML = '<i class="fa-solid fa-lock"></i> Pagamento Online Indisponível (Use o WhatsApp)';
      btnGotoCard.title = "Pedidos com observações ou personalizações devem ser verificados e combinados pelo WhatsApp.";
    } else {
      btnGotoCard.classList.remove("disabled");
      btnGotoCard.removeAttribute("aria-disabled");
      btnGotoCard.setAttribute("tabindex", "0");
      btnGotoCard.innerHTML = '<i class="fa-solid fa-credit-card"></i> Pagar no Cartão ou Pix • Até 12x';
      btnGotoCard.title = "Avançar para informar entrega e pagar com cartão ou Pix";
    }
  }

  // 4. Atualiza estado e valor do botão de conclusão na InfinitePay (Etapa 3)
  if (btnCheckoutJim) {
    const itemsPrice = cart.reduce((acc, item) => acc + (item.numericPrice * item.quantity), 0);
    const shippingPrice = selectedShippingOption ? selectedShippingOption.price : 0;
    const grandTotal = itemsPrice + shippingPrice;

    if (hasOrderOnly) {
      btnCheckoutJim.classList.add("disabled");
      btnCheckoutJim.setAttribute("aria-disabled", "true");
      btnCheckoutJim.setAttribute("tabindex", "-1");
      btnCheckoutJim.innerHTML = '<i class="fa-solid fa-lock"></i> Compra Online Indisponível (Item sob Encomenda)';
      btnCheckoutJim.title = "Seu carrinho contém item(ns) sob encomenda. Remova-o(s) para comprar online ou finalize seu pedido pelo WhatsApp.";
    } else if (hasNotes) {
      btnCheckoutJim.classList.add("disabled");
      btnCheckoutJim.setAttribute("aria-disabled", "true");
      btnCheckoutJim.setAttribute("tabindex", "-1");
      btnCheckoutJim.innerHTML = '<i class="fa-solid fa-lock"></i> Compra Online Indisponível (Use o WhatsApp)';
      btnCheckoutJim.title = "Pedidos com observações ou personalizações devem ser verificados e combinados pelo WhatsApp.";
    } else {
      btnCheckoutJim.classList.remove("disabled");
      btnCheckoutJim.removeAttribute("aria-disabled");
      btnCheckoutJim.setAttribute("tabindex", "0");
      btnCheckoutJim.innerHTML = `<i class="fa-solid fa-lock"></i> Concluir Pagamento de ${formatBRL(grandTotal)} na InfinitePay`;
      btnCheckoutJim.title = "Finalizar pedido com frete Correios no checkout da InfinitePay";
    }
  }
}
window.updateCartNotesValidation = updateCartValidation;

/* ============================================================================
 * SISTEMA EXCLUSIVO DE COMPRA DIRETA (Tela Dedicada 100% Isolada do Carrinho)
 * Nunca adiciona nem remove itens do carrinho do cliente.
 * ============================================================================
 */
let currentDirectProduct = null;
let directBuyQuantity = 1;
let directSelectedShipping = null;
let directCalculatedQuotes = [];
let isCalculatingDirectShipping = false;

/**
 * Abre a tela exclusiva de Compra Direta para o produto clicado
 */
function openDirectBuyModal(productId, e, chosenColor = null) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }

  if (SITE_SETTINGS.modo_manutencao) {
    applyMaintenanceMode(true);
    return;
  }

  if (!isOnlineCheckoutEnabled()) {
    if (typeof showCartToast === "function") {
      showCartToast("Compra online indisponível", "info", "Finalize pelo WhatsApp");
    }
    orderDirectFromCard(productId);
    return;
  }

  const product = (CATALOG_ITEMS && CATALOG_ITEMS.find(p => p.id === productId)) || (ALL_PRODUCTS && ALL_PRODUCTS.find(p => p.id === productId));
  if (!product) return;

  // Se o item for sob encomenda, redireciona para o WhatsApp de encomendas
  if (product.somente_encomenda) {
    orderEncomendaFromCard(productId);
    return;
  }

  // Fecha modais que possam estar abertos
  if (typeof closeProductModal === "function") closeProductModal();
  if (typeof closeCart === "function") closeCart();

  let selectedColor = chosenColor;
  if (!selectedColor && window.__modalCurrentColor && window.__modalCurrentProductId === productId) {
    selectedColor = window.__modalCurrentColor;
  } else if (!selectedColor && window.__cardSelectedColor && window.__cardSelectedColor[productId]) {
    selectedColor = window.__cardSelectedColor[productId];
  } else if (!selectedColor && Array.isArray(product.cores) && product.cores.length > 0) {
    selectedColor = product.cores[0];
  }

  currentDirectProduct = {
    ...product,
    selectedColor: selectedColor,
    image: (selectedColor && selectedColor.imagem) ? selectedColor.imagem : product.image
  };
  directBuyQuantity = 1;
  directSelectedShipping = null;
  directCalculatedQuotes = [];

  // Carrega dados salvos do cliente nos inputs da tela direta
  loadCustomerDataIntoDirectBuy();

  // Renderiza produto e resumo
  renderDirectProductCard();
  renderDirectSummary();

  // Abre a tela de compra direta
  const overlay = document.getElementById("direct-buy-overlay");
  if (overlay) {
    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  // Rola o corpo para o topo
  const directBody = document.querySelector(".direct-buy-body");
  if (directBody) directBody.scrollTop = 0;

  // Se já tiver CEP salvo no input, dispara o cálculo de frete Correios
  const cepInput = document.getElementById("direct-cust-cep");
  const cleanCep = (cepInput?.value || "").replace(/\D/g, "");
  if (cleanCep.length === 8) {
    calculateDirectShipping(cleanCep, true);
  }

  // Foco inteligente no primeiro campo obrigatório pendente
  setTimeout(() => {
    const nameInput = document.getElementById("direct-cust-name");
    const emailInp = document.getElementById("direct-cust-email");
    const cepInp = document.getElementById("direct-cust-cep");
    const numInp = document.getElementById("direct-cust-number");
    if (nameInput && !nameInput.value.trim()) {
      nameInput.focus();
    } else if (emailInp && !emailInp.value.trim()) {
      emailInp.focus();
    } else if (cepInp && !cepInp.value.trim()) {
      cepInp.focus();
    } else if (numInp && !numInp.value.trim()) {
      numInp.focus();
    }
  }, 240);
}
window.openDirectBuyModal = openDirectBuyModal;
window.buySingleProductOnline = openDirectBuyModal;

/**
 * Fecha a tela exclusiva de Compra Direta (o carrinho continua 100% intacto)
 */
function closeDirectBuyModal() {
  const overlay = document.getElementById("direct-buy-overlay");
  if (overlay) {
    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
}
window.closeDirectBuyModal = closeDirectBuyModal;

/**
 * Altera a quantidade do produto na compra direta
 */
function updateDirectQuantity(delta) {
  if (!currentDirectProduct) return;
  const maxStock = currentDirectProduct.estoque || 10;
  const newQty = directBuyQuantity + delta;
  if (newQty < 1) return;
  if (maxStock > 0 && newQty > maxStock) {
    showCartToast("Estoque máximo atingido", "warning", `Limite de ${maxStock} unidades`);
    return;
  }
  directBuyQuantity = newQty;
  renderDirectProductCard();
  renderDirectSummary();

  // Recalcula o frete se já havia cotação
  const cepInput = document.getElementById("direct-cust-cep");
  const cleanCep = (cepInput?.value || "").replace(/\D/g, "");
  if (cleanCep.length === 8 && directCalculatedQuotes.length > 0) {
    calculateDirectShipping(cleanCep, true);
  }
}
window.updateDirectQuantity = updateDirectQuantity;

/**
 * Renderiza o card do produto selecionado na tela de compra direta
 */
function renderDirectProductCard() {
  const container = document.getElementById("direct-buy-product-card");
  if (!container || !currentDirectProduct) return;

  const item = currentDirectProduct;
  const unitPrice = item.numericPrice || parseItemPrice(item.price);
  const subtotal = unitPrice * directBuyQuantity;
  const maxStock = item.estoque || 10;

  const imageHtml = item.image
    ? renderCardMediaElement(item.image, item.title, "direct-product-img")
    : `<div class="direct-product-icon-fallback"><i class="${item.icon || 'fa-solid fa-cube'}"></i></div>`;

  const directColorHtml = item.selectedColor ? `
    <div class="cart-item-color-pill" style="margin-top: 2px; margin-bottom: 3px;">
      <span class="color-dot-mini" style="background-color: ${item.selectedColor.hex};"></span>
      <span>Cor: <strong>${item.selectedColor.nome}</strong></span>
    </div>
  ` : '';

  container.innerHTML = `
    <div class="direct-product-img-box">
      ${imageHtml}
    </div>
    <div class="direct-product-details">
      <span class="direct-product-tag">${item.categoryName || 'Colecionável'}</span>
      <h4 class="direct-product-title" title="${item.title}">${item.title}</h4>
      ${directColorHtml}
      <span class="direct-product-unit-price">${formatBRL(unitPrice)} un.</span>
    </div>
    <div class="direct-product-right">
      <span class="direct-product-total-price">${formatBRL(subtotal)}</span>
      <div class="direct-qty-selector">
        <button type="button" class="direct-qty-btn" onclick="updateDirectQuantity(-1)" ${directBuyQuantity <= 1 ? 'disabled' : ''} aria-label="Diminuir quantidade">
          <i class="fa-solid fa-minus"></i>
        </button>
        <span class="direct-qty-value">${directBuyQuantity}</span>
        <button type="button" class="direct-qty-btn" onclick="updateDirectQuantity(1)" ${directBuyQuantity >= maxStock ? 'disabled' : ''} aria-label="Aumentar quantidade">
          <i class="fa-solid fa-plus"></i>
        </button>
      </div>
    </div>
  `;
}

/**
 * Renderiza o resumo financeiro com o frete Correios
 */
function renderDirectSummary() {
  if (!currentDirectProduct) return;
  const unitPrice = currentDirectProduct.numericPrice || parseItemPrice(currentDirectProduct.price);
  const subtotal = unitPrice * directBuyQuantity;
  const shippingPrice = directSelectedShipping ? directSelectedShipping.price : 0;
  const grandTotal = subtotal + shippingPrice;

  const countEl = document.getElementById("direct-summary-items-count");
  const subtotalEl = document.getElementById("direct-summary-subtotal-amount");
  const shippingEl = document.getElementById("direct-summary-shipping-amount");
  const totalEl = document.getElementById("direct-summary-total-amount");
  const btnPay = document.getElementById("btn-direct-checkout-pay");

  if (countEl) countEl.textContent = `${directBuyQuantity} ${directBuyQuantity === 1 ? 'item' : 'itens'}`;
  if (subtotalEl) subtotalEl.textContent = formatBRL(subtotal);

  if (shippingEl) {
    if (directSelectedShipping) {
      const priceText = directSelectedShipping.price === 0 ? "Grátis" : formatBRL(directSelectedShipping.price);
      shippingEl.innerHTML = `${directSelectedShipping.company} ${directSelectedShipping.name} (<strong>${priceText}</strong>)`;
      shippingEl.className = directSelectedShipping.price === 0 ? "shipping-amount-text free" : "shipping-amount-text";
    } else {
      shippingEl.textContent = "Digite o CEP acima";
      shippingEl.className = "shipping-amount-text";
    }
  }

  if (totalEl) totalEl.textContent = formatBRL(grandTotal);

  if (btnPay) {
    btnPay.innerHTML = `<i class="fa-solid fa-lock"></i> Concluir Pagamento de ${formatBRL(grandTotal)} na InfinitePay`;
  }
}

/**
 * Carrega dados do cliente do localStorage nos inputs da tela direta
 */
function loadCustomerDataIntoDirectBuy() {
  try {
    const raw = localStorage.getItem("cubeforge_customer_data");
    if (!raw) return;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return;

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.value = val;
    };

    setVal("direct-cust-name", data.name);
    setVal("direct-cust-phone", data.phone);
    setVal("direct-cust-email", data.email);
    setVal("direct-cust-cep", data.cep);
    setVal("direct-cust-street", data.street);
    setVal("direct-cust-number", data.number);
    setVal("direct-cust-comp", data.comp);
    setVal("direct-cust-bairro", data.bairro);

    const cityInput = document.getElementById("direct-cust-city");
    if (cityInput && data.city) {
      cityInput.value = data.city;
      cityInput.readOnly = true;
    }

    const addressWrapper = document.getElementById("direct-address-details-wrapper");
    if (addressWrapper && (data.street || data.city)) {
      addressWrapper.style.display = "block";
    }
  } catch (e) {}
}

/**
 * Salva os dados digitados na tela de compra direta no localStorage
 */
function saveDirectCustomerData() {
  const getVal = (id) => (document.getElementById(id)?.value || "").trim();
  saveCustomerDeliveryData({
    name: getVal("direct-cust-name"),
    phone: getVal("direct-cust-phone"),
    email: getVal("direct-cust-email"),
    cep: getVal("direct-cust-cep"),
    street: getVal("direct-cust-street"),
    number: getVal("direct-cust-number"),
    comp: getVal("direct-cust-comp"),
    bairro: getVal("direct-cust-bairro"),
    city: getVal("direct-cust-city")
  });
}

/**
 * Calcula o frete dos Correios para a tela exclusiva de Compra Direta
 */
async function calculateDirectShipping(targetCep, autoTriggered = false) {
  const cleanCep = (targetCep || "").replace(/\D/g, "");
  const feedbackEl = document.getElementById("direct-cep-feedback-msg");
  const optionsWrapper = document.getElementById("direct-shipping-options-wrapper");
  const addressWrapper = document.getElementById("direct-address-details-wrapper");
  const btnCalc = document.getElementById("btn-calc-direct-cep");
  const spinner = btnCalc ? btnCalc.querySelector(".btn-cep-spinner") : null;
  const icon = btnCalc ? btnCalc.querySelector(".btn-cep-icon") : null;
  const btnText = btnCalc ? btnCalc.querySelector(".btn-cep-text") : null;
  const cityInput = document.getElementById("direct-cust-city");

  if (cleanCep.length !== 8) {
    if (!autoTriggered && feedbackEl) {
      feedbackEl.style.display = "block";
      feedbackEl.className = "cep-feedback-msg error";
      feedbackEl.textContent = "Digite o CEP completo com 8 números.";
    }
    if (cityInput) cityInput.value = "";
    if (optionsWrapper) optionsWrapper.style.display = "none";
    directSelectedShipping = null;
    renderDirectSummary();
    return;
  }

  if (isCalculatingDirectShipping) return;
  isCalculatingDirectShipping = true;

  if (spinner) spinner.style.display = "inline-block";
  if (icon) icon.style.display = "none";
  if (btnText) btnText.textContent = "Calculando...";
  if (feedbackEl) {
    feedbackEl.style.display = "block";
    feedbackEl.className = "cep-feedback-msg loading";
    feedbackEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Localizando cidade e calculando frete Correios...';
  }

  try {
    const viaCepRes = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
    if (!viaCepRes.ok) throw new Error("Erro ao consultar CEP");
    const addressData = await viaCepRes.json();

    const streetInput = document.getElementById("direct-cust-street");
    const bairroInput = document.getElementById("direct-cust-bairro");
    const numberInput = document.getElementById("direct-cust-number");
    const syncStatusText = document.getElementById("direct-address-sync-status-text");

    if (addressData.erro) {
      if (feedbackEl) {
        feedbackEl.style.display = "block";
        feedbackEl.className = "cep-feedback-msg error";
        feedbackEl.textContent = "CEP não encontrado. Por favor, confira os números digitados.";
      }
      if (cityInput) cityInput.value = "";
      if (optionsWrapper) optionsWrapper.style.display = "none";
      directSelectedShipping = null;
      renderDirectSummary();
      return;
    }

    // Preenche Cidade e Estado e bloqueia para alteração manual
    if (cityInput) {
      cityInput.value = `${addressData.localidade} - ${addressData.uf}`;
      cityInput.readOnly = true;
      cityInput.setAttribute("readonly", "readonly");
    }

    // Preenche Rua e Bairro como sugestão
    if (streetInput && addressData.logradouro) streetInput.value = addressData.logradouro;
    if (bairroInput && addressData.bairro) bairroInput.value = addressData.bairro;

    if (syncStatusText) {
      syncStatusText.textContent = "Endereço localizado pelo CEP (Cidade e Estado definidos automaticamente):";
    }

    if (addressWrapper) addressWrapper.style.display = "block";

    if (feedbackEl) {
      feedbackEl.style.display = "block";
      feedbackEl.className = "cep-feedback-msg success";
      feedbackEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> <strong>${addressData.localidade} - ${addressData.uf}</strong> localizado com sucesso!`;
    }

    // Cotações Correios (SEDEX e PAC)
    let quotes = await requestMelhorEnvioApi(cleanCep, addressData);
    if (!quotes || quotes.length === 0) {
      quotes = getRegionalShippingQuotes(cleanCep, addressData);
    }

    directCalculatedQuotes = quotes;
    renderDirectShippingOptionsList(quotes);
    saveDirectCustomerData();

    if (numberInput && !numberInput.value.trim()) {
      setTimeout(() => numberInput.focus(), 250);
    }
  } catch (err) {
    console.warn("Erro no cálculo do frete direto:", err);
    if (feedbackEl) {
      feedbackEl.style.display = "block";
      feedbackEl.className = "cep-feedback-msg error";
      feedbackEl.textContent = "Não foi possível calcular o frete agora. Tente novamente.";
    }
  } finally {
    isCalculatingDirectShipping = false;
    if (spinner) spinner.style.display = "none";
    if (icon) icon.style.display = "inline-block";
    if (btnText) btnText.textContent = "Calcular";
  }
}

/**
 * Renderiza cards de opções de frete Correios na tela de compra direta
 */
function renderDirectShippingOptionsList(quotes) {
  const container = document.getElementById("direct-shipping-options-list");
  const wrapper = document.getElementById("direct-shipping-options-wrapper");
  if (!container || !wrapper) return;

  if (!quotes || quotes.length === 0) {
    wrapper.style.display = "none";
    return;
  }

  wrapper.style.display = "block";

  if (!directSelectedShipping || !quotes.some(q => q.id === directSelectedShipping.id)) {
    directSelectedShipping = quotes[0];
  }

  container.innerHTML = quotes.map(q => {
    const isSelected = directSelectedShipping && directSelectedShipping.id === q.id;
    const priceFormatted = q.price === 0 ? "Grátis" : formatBRL(q.price);
    const priceClass = q.price === 0 ? "shipping-price-badge free" : "shipping-price-badge";

    return `
      <div class="shipping-card-option ${isSelected ? "selected" : ""}" data-direct-shipping-id="${q.id}" onclick="selectDirectShippingOption('${q.id}')" role="radio" aria-checked="${isSelected}">
        <div class="shipping-card-left">
          <div class="shipping-radio-circle"></div>
          <div class="shipping-card-info">
            <div class="shipping-card-top-row">
              <span class="shipping-carrier-pill">${q.company}</span>
              <span class="shipping-service-name">${q.name}</span>
            </div>
            <span class="shipping-delivery-days"><i class="fa-regular fa-clock"></i> ${q.days}</span>
          </div>
        </div>
        <span class="${priceClass}">${priceFormatted}</span>
      </div>
    `;
  }).join("");

  renderDirectSummary();
}

window.selectDirectShippingOption = function(optionId) {
  const quote = directCalculatedQuotes.find(q => q.id === optionId);
  if (!quote) return;
  directSelectedShipping = quote;

  const cards = document.querySelectorAll("#direct-shipping-options-list .shipping-card-option");
  cards.forEach(card => {
    const id = card.getAttribute("data-direct-shipping-id");
    if (id === optionId) {
      card.classList.add("selected");
      card.setAttribute("aria-checked", "true");
    } else {
      card.classList.remove("selected");
      card.setAttribute("aria-checked", "false");
    }
  });

  renderDirectSummary();
};

/**
 * Conclui o checkout exclusivo da Compra Direta na InfinitePay
 * Envia o endereço pré-preenchido no formato oficial suportado pela plataforma!
 */
async function checkoutDirectBuyInfinitePay(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }

  if (!currentDirectProduct) return;

  const custNameEl = document.getElementById("direct-cust-name");
  const custPhoneEl = document.getElementById("direct-cust-phone");
  const custEmailEl = document.getElementById("direct-cust-email");
  const custCepEl = document.getElementById("direct-cust-cep");
  const custStreetEl = document.getElementById("direct-cust-street");
  const custNumberEl = document.getElementById("direct-cust-number");
  const custCompEl = document.getElementById("direct-cust-comp");
  const custBairroEl = document.getElementById("direct-cust-bairro");
  const custCityEl = document.getElementById("direct-cust-city");

  const custName = (custNameEl?.value || "").trim();
  const custPhone = (custPhoneEl?.value || "").replace(/\D/g, "");
  const custEmail = (custEmailEl?.value || "").trim();
  const custCep = (custCepEl?.value || "").replace(/\D/g, "");
  const custStreet = (custStreetEl?.value || "").trim();
  const custNumber = (custNumberEl?.value || "").trim();
  const custComp = (custCompEl?.value || "").trim();
  const custBairro = (custBairroEl?.value || "").trim();
  const custCity = (custCityEl?.value || "").trim();

  if (!custName) {
    highlightFieldError(custNameEl, "Por favor, preencha seu nome completo.");
    return;
  }
  if (custPhone.length < 10) {
    highlightFieldError(custPhoneEl, "Digite seu WhatsApp/celular com DDD.");
    return;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!custEmail || !emailRegex.test(custEmail)) {
    highlightFieldError(custEmailEl, "Digite um e-mail válido para confirmação do pedido.");
    return;
  }
  if (custCep.length !== 8) {
    highlightFieldError(custCepEl, "Digite um CEP válido para calcular o frete Correios.");
    return;
  }
  if (!directSelectedShipping) {
    if (directCalculatedQuotes && directCalculatedQuotes.length > 0) {
      directSelectedShipping = directCalculatedQuotes[0];
      renderDirectSummary();
    } else {
      highlightFieldError(custCepEl, "Calcule o frete para continuar.");
      calculateDirectShipping(custCep, false);
      return;
    }
  }
  if (!custStreet) {
    highlightFieldError(custStreetEl, "Informe o nome da sua rua ou logradouro.");
    return;
  }
  if (!custNumber) {
    highlightFieldError(custNumberEl, "Informe o número do endereço de entrega.");
    return;
  }
  if (!custBairro) {
    highlightFieldError(custBairroEl, "Informe o bairro do endereço de entrega.");
    return;
  }

  // Salva no localStorage para futuras compras
  saveDirectCustomerData();

  const btnPay = document.getElementById("btn-direct-checkout-pay");
  if (btnPay && btnPay.classList.contains("loading")) return;
  const originalHtml = btnPay ? btnPay.innerHTML : "";

  // Abre janela pop-up imediatamente para contornar bloqueador
  const checkoutWindow = window.open("", "_blank");
  if (checkoutWindow) {
    checkoutWindow.document.write(`
      <!DOCTYPE html>
      <html lang="pt-BR">
        <head>
          <meta charset="utf-8">
          <title>Conectando ao Checkout - Cube Forge</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body {
              margin: 0; min-height: 100vh; display: flex; flex-direction: column;
              align-items: center; justify-content: center; background: #080d18;
              color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              text-align: center; padding: 24px; box-sizing: border-box;
            }
            .spinner {
              width: 48px; height: 48px; border: 3px solid rgba(56, 189, 248, 0.15);
              border-top-color: #38bdf8; border-radius: 50%; animation: spin 0.8s linear infinite; margin-bottom: 22px;
            }
            @keyframes spin { to { transform: rotate(360deg); } }
            h2 { font-size: 1.25rem; font-weight: 700; margin: 0 0 8px; color: #f8fafc; }
            p { font-size: 0.9rem; color: #94a3b8; margin: 0; line-height: 1.4; }
          </style>
        </head>
        <body>
          <div class="spinner"></div>
          <h2>Conectando ao Checkout Seguro</h2>
          <p>Preparando seu produto e frete selecionado na InfinitePay...</p>
        </body>
      </html>
    `);
  }

  if (btnPay) {
    btnPay.classList.add("loading");
    btnPay.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Gerando Checkout com Frete...';
  }

  try {
    const unitPrice = currentDirectProduct.numericPrice || parseItemPrice(currentDirectProduct.price);
    const unitCents = Math.round(unitPrice * 100);
    const items = [
      {
        quantity: directBuyQuantity,
        price: unitCents > 0 ? unitCents : 1000,
        description: currentDirectProduct.title
      }
    ];

    const shippingPriceCents = Math.round((directSelectedShipping.price || 0) * 100);
    if (shippingPriceCents > 0) {
      const carrier = "Correios";
      const service = directSelectedShipping.name || "Frete";
      const addrShort = `${custStreet}, ${custNumber}${custBairro ? " - " + custBairro : ""}${custCity ? " (" + custCity + ")" : ""}`;
      const desc = `Frete: ${carrier} ${service} [${addrShort}]`.slice(0, 120);

      items.push({
        quantity: 1,
        price: shippingPriceCents,
        description: desc
      });
    }

    const cityOnly = custCity.includes("-") ? custCity.split("-")[0].trim() : custCity;
    const stateOnly = custCity.includes("-") ? custCity.split("-")[1].trim() : "ES";

    const payload = {
      handle: SITE_CONFIG.infinitePayHandle || "cubeforge",
      redirect_url: window.location.href.split("?")[0],
      items: items,
      customer: {
        name: custName,
        email: custEmail,
        phone_number: `+55${custPhone}`,
        phone: custPhone,
        address: {
          street: custStreet,
          number: custNumber,
          complement: custComp || "",
          neighborhood: custBairro || "",
          city: cityOnly,
          state: stateOnly,
          zip_code: custCep
        }
      },
      address: {
        cep: custCep,
        street: custStreet,
        number: custNumber,
        complement: custComp || "",
        neighborhood: custBairro || "",
        city: cityOnly,
        state: stateOnly
      }
    };

    const response = await fetch("https://api.checkout.infinitepay.io/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`InfinitePay API Status ${response.status}`);
    }

    const data = await response.json();
    if (data && data.url) {
      if (checkoutWindow) {
        checkoutWindow.location.href = data.url;
      } else {
        window.location.href = data.url;
      }
    } else {
      throw new Error("URL de checkout unificado não retornada");
    }
  } catch (err) {
    console.warn("Aviso ao gerar checkout InfinitePay direto, usando fallback:", err);
    const fallbackUrl = SITE_CONFIG.jimStoreUrl || "https://jim.com/a/cubeforge";
    if (checkoutWindow) {
      checkoutWindow.location.href = fallbackUrl;
    } else {
      window.open(fallbackUrl, "_blank");
    }
  } finally {
    if (btnPay) {
      btnPay.classList.remove("loading");
      btnPay.innerHTML = originalHtml;
    }
  }
}

/**
 * Gera dinamicamente o link de checkout unificado na InfinitePay via API oficial
 * contendo TODOS os itens, quantidades e frete selecionado (Melhor Envio / Correios),
 * além dos dados de entrega e contato do cliente.
 */
async function checkoutCartOnlineInfinitePay(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }

  if (cart.length === 0) return;

  // Se o cliente ainda estiver na Etapa 1 ou 2, navega para a etapa correspondente
  if (currentCartStep === 1) {
    setCartStep(2);
    return;
  }
  if (currentCartStep === 2) {
    setCartStep(3);
    return;
  }

  // 1. Bloqueia compra online se houver item somente sob encomenda
  const hasOrderOnly = cart.some(item => Boolean(item.somente_encomenda));
  if (hasOrderOnly) {
    const warningEl = document.getElementById("cart-order-only-warning");
    if (warningEl) {
      warningEl.classList.remove("shake");
      void warningEl.offsetWidth;
      warningEl.classList.add("shake");
    }

    const zapBtn = document.getElementById("btn-checkout-whatsapp");
    if (zapBtn) {
      zapBtn.classList.remove("highlight-pulse");
      void zapBtn.offsetWidth;
      zapBtn.classList.add("highlight-pulse");
      setTimeout(() => zapBtn.classList.remove("highlight-pulse"), 1600);
    }
    return;
  }

  // 2. Bloqueia compra online se houver observações digitadas (personalizações manuais)
  const notesInput = document.getElementById("cart-custom-notes");
  if (notesInput && notesInput.value.trim().length > 0) {
    const warningEl = document.getElementById("cart-notes-warning");
    if (warningEl) {
      warningEl.classList.remove("shake");
      void warningEl.offsetWidth;
      warningEl.classList.add("shake");
    }

    const zapBtn = document.getElementById("btn-checkout-whatsapp");
    if (zapBtn) {
      zapBtn.classList.remove("highlight-pulse");
      void zapBtn.offsetWidth;
      zapBtn.classList.add("highlight-pulse");
      setTimeout(() => zapBtn.classList.remove("highlight-pulse"), 1600);
    }
    return;
  }

  // 3. Validação dos Dados de Entrega e Frete
  const custNameEl = document.getElementById("checkout-cust-name");
  const custPhoneEl = document.getElementById("checkout-cust-phone");
  const custEmailEl = document.getElementById("checkout-cust-email");
  const custCepEl = document.getElementById("checkout-cust-cep");
  const custStreetEl = document.getElementById("checkout-cust-street");
  const custNumberEl = document.getElementById("checkout-cust-number");
  const custCompEl = document.getElementById("checkout-cust-comp");
  const custBairroEl = document.getElementById("checkout-cust-bairro");
  const custCityEl = document.getElementById("checkout-cust-city");

  const custName = (custNameEl?.value || "").trim();
  const custPhone = (custPhoneEl?.value || "").replace(/\D/g, "");
  const custEmail = (custEmailEl?.value || "").trim();
  const custCep = (custCepEl?.value || "").replace(/\D/g, "");
  const custStreet = (custStreetEl?.value || "").trim();
  const custNumber = (custNumberEl?.value || "").trim();
  const custComp = (custCompEl?.value || "").trim();
  const custBairro = (custBairroEl?.value || "").trim();
  const custCity = (custCityEl?.value || "").trim();

  if (!custName) {
    highlightFieldError(custNameEl, "Por favor, preencha seu nome completo.");
    return;
  }

  if (custPhone.length < 10) {
    highlightFieldError(custPhoneEl, "Digite seu WhatsApp/celular com DDD.");
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!custEmail || !emailRegex.test(custEmail)) {
    highlightFieldError(custEmailEl, "Digite um e-mail válido para confirmação do pedido.");
    return;
  }

  if (custCep.length !== 8) {
    highlightFieldError(custCepEl, "Digite um CEP válido para calcular o frete Correios.");
    return;
  }

  // Se o frete ainda não foi selecionado
  if (!selectedShippingOption) {
    if (lastCalculatedQuotes && lastCalculatedQuotes.length > 0) {
      selectedShippingOption = lastCalculatedQuotes[0];
      renderCartStep3();
    } else {
      highlightFieldError(custCepEl, "Calcule o frete para continuar.");
      calculateShippingForCart(custCep, false);
      return;
    }
  }

  // Se a rua ou número não estiverem preenchidos
  if (!custStreet) {
    highlightFieldError(custStreetEl, "Informe o nome da sua rua ou logradouro.");
    return;
  }

  if (!custNumber) {
    highlightFieldError(custNumberEl, "Informe o número do endereço de entrega.");
    return;
  }

  if (!custBairro) {
    highlightFieldError(custBairroEl, "Informe o bairro do endereço de entrega.");
    return;
  }

  // Salva no localStorage para próxima visita
  saveCustomerDeliveryData({
    name: custName,
    phone: custPhoneEl ? custPhoneEl.value : custPhone,
    email: custEmail,
    cep: custCepEl ? custCepEl.value : custCep,
    street: custStreet,
    number: custNumber,
    comp: custComp,
    bairro: custBairro,
    city: custCity
  });

  const btnCheckoutJim = document.getElementById("btn-checkout-jim");
  if (btnCheckoutJim && btnCheckoutJim.classList.contains("loading")) return;

  const originalHtml = btnCheckoutJim ? btnCheckoutJim.innerHTML : "";

  // Abre janela de destino no instante do clique para contornar bloqueador de pop-ups
  const checkoutWindow = window.open("", "_blank");
  if (checkoutWindow) {
    checkoutWindow.document.write(`
      <!DOCTYPE html>
      <html lang="pt-BR">
        <head>
          <meta charset="utf-8">
          <title>Conectando ao Checkout - Cube Forge</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body {
              margin: 0;
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              background: #080d18;
              color: #ffffff;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              text-align: center;
              padding: 24px;
              box-sizing: border-box;
            }
            .spinner {
              width: 48px;
              height: 48px;
              border: 3px solid rgba(56, 189, 248, 0.15);
              border-top-color: #38bdf8;
              border-radius: 50%;
              animation: spin 0.8s linear infinite;
              margin-bottom: 22px;
            }
            @keyframes spin { to { transform: rotate(360deg); } }
            h2 { font-size: 1.25rem; font-weight: 700; margin: 0 0 8px; color: #f8fafc; }
            p { font-size: 0.9rem; color: #94a3b8; margin: 0; line-height: 1.4; }
          </style>
        </head>
        <body>
          <div class="spinner"></div>
          <h2>Conectando ao Checkout Seguro</h2>
          <p>Preparando seus produtos e frete selecionado na InfinitePay...</p>
        </body>
      </html>
    `);
  }

  if (btnCheckoutJim) {
    btnCheckoutJim.classList.add("loading");
    btnCheckoutJim.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Gerando Checkout com Frete...';
  }

  try {
    const items = cart.map(item => {
      const unitCents = Math.round((item.numericPrice || 0) * 100);
      return {
        quantity: Math.max(1, parseInt(item.quantity, 10) || 1),
        price: unitCents > 0 ? unitCents : 1000,
        description: `${item.title}${item.selectedColor ? ` [${item.selectedColor.nome}]` : ""}`.slice(0, 120)
      };
    });

    // Se houver valor de frete (> R$ 0,00), inclui como item do pedido na InfinitePay
    const shippingPriceCents = Math.round((selectedShippingOption.price || 0) * 100);
    if (shippingPriceCents > 0) {
      const carrier = "Correios";
      const service = selectedShippingOption.name || "Frete";
      const addrShort = `${custStreet}, ${custNumber}${custBairro ? " - " + custBairro : ""}${custCity ? " (" + custCity + ")" : ""}`;
      const desc = `Frete: ${carrier} ${service} [${addrShort}]`.slice(0, 120);

      items.push({
        quantity: 1,
        price: shippingPriceCents,
        description: desc
      });
    }

    const cityOnly = custCity.includes("-") ? custCity.split("-")[0].trim() : custCity;
    const stateOnly = custCity.includes("-") ? custCity.split("-")[1].trim() : "ES";

    const customerPayload = {
      name: custName,
      email: custEmail,
      phone_number: `+55${custPhone}`,
      phone: custPhone,
      address: {
        street: custStreet,
        number: custNumber,
        complement: custComp || "",
        neighborhood: custBairro || "",
        city: cityOnly,
        state: stateOnly,
        zip_code: custCep
      }
    };

    // Bloco de endereço na raiz conforme documentação oficial da InfinitePay
    const addressPayload = {
      cep: custCep,
      street: custStreet,
      number: custNumber,
      complement: custComp || "",
      neighborhood: custBairro || "",
      city: cityOnly,
      state: stateOnly
    };

    const response = await fetch("https://api.checkout.infinitepay.io/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        handle: SITE_CONFIG.infinitePayHandle || "cubeforge",
        redirect_url: window.location.href.split("?")[0],
        items: items,
        customer: customerPayload,
        address: addressPayload
      })
    });

    if (!response.ok) {
      throw new Error(`InfinitePay API Status ${response.status}`);
    }

    const data = await response.json();
    if (data && data.url) {

      if (checkoutWindow) {
        checkoutWindow.location.href = data.url;
      } else {
        window.location.href = data.url;
      }
    } else {
      throw new Error("URL de checkout unificado não retornada");
    }
  } catch (err) {
    console.warn("Aviso ao gerar checkout unificado InfinitePay, usando fallback:", err);
    const fallbackUrl = SITE_CONFIG.jimStoreUrl || "https://jim.com/a/cubeforge";
    if (checkoutWindow) {
      checkoutWindow.location.href = fallbackUrl;
    } else {
      window.open(fallbackUrl, "_blank");
    }
  } finally {
    if (btnCheckoutJim) {
      btnCheckoutJim.classList.remove("loading");
      btnCheckoutJim.innerHTML = originalHtml;
    }
  }
}

function checkoutCartWhatsApp() {
  if (cart.length === 0) return;

  const notesInput = document.getElementById("cart-custom-notes");
  const notesText = notesInput ? notesInput.value.trim() : "";
  const totalCount = getCartCount();
  const hasCustom = cart.some(item => Boolean(item.somente_encomenda)) || Boolean(notesText);

  // Coleta dados de entrega se preenchidos
  const deliveryData = getCustomerDeliveryData();
  if (deliveryData.name || deliveryData.cep) {
    saveCustomerDeliveryData(deliveryData);
  }

  const itemsPrice = cart.reduce((acc, item) => acc + (item.numericPrice * item.quantity), 0);
  const shippingPrice = selectedShippingOption ? selectedShippingOption.price : 0;
  const grandTotal = itemsPrice + shippingPrice;

  let message = `*Pedido - ${SITE_CONFIG.brandName}* 🛒\n\n`;
  message += totalCount === 1 
    ? `Olá! Gostaria de pedir o seguinte item:\n\n` 
    : `Olá! Gostaria de pedir os seguintes itens:\n\n`;

  cart.forEach(item => {
    const subtotal = formatBRL(item.numericPrice * item.quantity);
    const colorPart = item.selectedColor ? ` (Cor: ${item.selectedColor.nome})` : "";
    message += `• ${item.quantity}x ${item.title}${colorPart} - ${subtotal}\n`;
  });

  message += `\n📦 *Subtotal dos Itens:* ${formatBRL(itemsPrice)}\n`;

  if (selectedShippingOption) {
    const shipPriceText = selectedShippingOption.price === 0 ? "Grátis" : formatBRL(selectedShippingOption.price);
    message += `🚚 *Frete (${selectedShippingOption.company} ${selectedShippingOption.name}):* ${shipPriceText} (${selectedShippingOption.days})\n`;
  }

  message += `💰 *Total do Pedido:* ${formatBRL(grandTotal)}\n`;

  if (deliveryData.name || deliveryData.street || deliveryData.cep) {
    message += `\n📍 *Dados para Entrega:*\n`;
    if (deliveryData.name) message += `• *Nome:* ${deliveryData.name}\n`;
    if (deliveryData.phone) message += `• *Telefone:* ${deliveryData.phone}\n`;
    if (deliveryData.email) message += `• *E-mail:* ${deliveryData.email}\n`;
    if (deliveryData.street) {
      let addr = `${deliveryData.street}, ${deliveryData.number || "S/N"}`;
      if (deliveryData.comp) addr += ` (${deliveryData.comp})`;
      if (deliveryData.bairro) addr += ` - ${deliveryData.bairro}`;
      if (deliveryData.city) addr += ` - ${deliveryData.city}`;
      message += `• *Endereço:* ${addr}\n`;
    }
    if (deliveryData.cep) message += `• *CEP:* ${deliveryData.cep}\n`;
  }

  if (notesText) {
    message += `\n📝 *Observações / Personalização:*\n${notesText}\n`;
  }

  message += `\n${hasCustom ? "Poderiam me confirmar a disponibilidade e o prazo de produção?" : "Poderiam me confirmar os dados para prosseguir com o pagamento?"}`;

  const url = createWhatsappUrl(SITE_CONFIG.whatsappNumber, message);
  window.open(url, "_blank");
}

function showCartToast(title, type = "add", subtitle = null) {
  const toast = document.getElementById("cart-toast");
  const nameEl = document.getElementById("toast-item-name");
  const statusEl = document.getElementById("toast-item-status");
  const iconBox = document.getElementById("toast-icon-box");
  if (!toast || !nameEl) return;

  nameEl.textContent = title;
  toast.classList.remove("toast-add", "toast-remove", "toast-empty", "toast-warning");

  if (type === "empty") {
    toast.classList.add("toast-empty");
    if (statusEl) statusEl.textContent = subtitle || "Todos os itens foram removidos";
    if (iconBox) iconBox.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
  } else if (type === "remove") {
    toast.classList.add("toast-remove");
    if (statusEl) statusEl.textContent = subtitle || "Item removido do carrinho";
    if (iconBox) iconBox.innerHTML = '<i class="fa-solid fa-minus"></i>';
  } else if (type === "warning") {
    toast.classList.add("toast-warning");
    if (statusEl) statusEl.textContent = subtitle || "Finalize seu pedido pelo WhatsApp";
    if (iconBox) iconBox.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
  } else {
    toast.classList.add("toast-add");
    if (statusEl) statusEl.textContent = subtitle || "Adicionado ao carrinho!";
    if (iconBox) iconBox.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
  }

  // Reinicia animação fluida instantaneamente
  toast.classList.remove("show");
  void toast.offsetWidth;
  toast.classList.add("show");

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function animateCartBadges() {
  const badges = document.querySelectorAll(".cart-badge, .mobile-cart-badge");
  badges.forEach(b => {
    b.classList.remove("bump");
    void b.offsetWidth;
    b.classList.add("bump");
    setTimeout(() => b.classList.remove("bump"), 350);
  });

  const mobileFloat = document.getElementById("mobile-cart-btn");
  if (mobileFloat) {
    mobileFloat.classList.remove("added-pulse");
    void mobileFloat.offsetWidth;
    mobileFloat.classList.add("added-pulse");
    setTimeout(() => mobileFloat.classList.remove("added-pulse"), 500);
  }

  const navCartBtn = document.getElementById("nav-cart-btn");
  if (navCartBtn) {
    navCartBtn.classList.remove("added-pulse");
    void navCartBtn.offsetWidth;
    navCartBtn.classList.add("added-pulse");
    setTimeout(() => navCartBtn.classList.remove("added-pulse"), 450);
  }
}

function setupCartListeners() {
  const navCartBtn = document.getElementById("nav-cart-btn");
  if (navCartBtn) navCartBtn.addEventListener("click", openCart);

  const mobileCartBtn = document.getElementById("mobile-cart-btn");
  if (mobileCartBtn) mobileCartBtn.addEventListener("click", openCart);

  const closeBtn = document.getElementById("cart-close-btn");
  if (closeBtn) closeBtn.addEventListener("click", closeCart);

  const notesInput = document.getElementById("cart-custom-notes");

  // Navegação entre etapas (3 Etapas: Itens -> Pagamento -> Entrega)
  const btnGotoPayment = document.getElementById("btn-cart-goto-payment");
  if (btnGotoPayment) {
    btnGotoPayment.addEventListener("click", () => setCartStep(2));
  }

  // Avançar da Etapa 2 (Pagamento) para Etapa 3 (Entrega & Frete Correios) ao escolher Cartão/Pix
  const btnGotoCardCheckout = document.getElementById("btn-goto-card-checkout");
  if (btnGotoCardCheckout) {
    btnGotoCardCheckout.addEventListener("click", () => {
      const hasOrderOnly = cart.some(item => Boolean(item.somente_encomenda));
      const hasNotes = notesInput ? (notesInput.value.trim().length > 0) : false;
      if (hasOrderOnly || hasNotes) {
        const title = hasNotes ? "Item personalizado" : "Item sob encomenda";
        const subtitle = "Finalize pelo WhatsApp";
        showCartToast(title, "warning", subtitle);
        
        // Destaca o botão do WhatsApp para guiar o cliente
        const zapBtn = document.getElementById("btn-checkout-whatsapp");
        if (zapBtn) {
          zapBtn.classList.remove("highlight-pulse");
          void zapBtn.offsetWidth;
          zapBtn.classList.add("highlight-pulse");
          setTimeout(() => zapBtn.classList.remove("highlight-pulse"), 1800);
        }
        return;
      }
      setCartStep(3);
    });
  }

  // Botão Voltar do Topo do Carrinho
  const btnBackStep = document.getElementById("cart-back-step-btn");
  if (btnBackStep) {
    btnBackStep.addEventListener("click", () => {
      if (currentCartStep === 3) setCartStep(2);
      else if (currentCartStep === 2) {
        setCartStep(1);
      }
    });
  }

  // Botão Voltar para os Itens (Etapa 2 -> Etapa 1)
  const btnBackToItems = document.getElementById("btn-back-to-items");
  if (btnBackToItems) {
    btnBackToItems.addEventListener("click", () => setCartStep(1));
  }

  // Botão Voltar para Pagamento (Etapa 3 -> Etapa 2)
  const btnBackToPayment = document.getElementById("btn-back-to-payment");
  if (btnBackToPayment) {
    btnBackToPayment.addEventListener("click", () => setCartStep(2));
  }

  // Pílulas do Stepper (Navegação direta no topo)
  const pill1 = document.getElementById("cart-step-pill-1");
  if (pill1) {
    pill1.addEventListener("click", () => setCartStep(1));
  }

  const pill2 = document.getElementById("cart-step-pill-2");
  if (pill2) {
    pill2.addEventListener("click", () => setCartStep(2));
  }

  const pill3 = document.getElementById("cart-step-pill-3");
  if (pill3) {
    pill3.addEventListener("click", () => {
      const hasOrderOnly = cart.some(item => Boolean(item.somente_encomenda));
      const hasNotes = notesInput ? (notesInput.value.trim().length > 0) : false;
      if (hasOrderOnly || hasNotes) {
        const title = hasNotes ? "Item personalizado" : "Item sob encomenda";
        const subtitle = "Finalize pelo WhatsApp";
        showCartToast(title, "warning", subtitle);
        
        // Destaca o botão do WhatsApp para guiar o cliente
        const zapBtn = document.getElementById("btn-checkout-whatsapp");
        if (zapBtn) {
          zapBtn.classList.remove("highlight-pulse");
          void zapBtn.offsetWidth;
          zapBtn.classList.add("highlight-pulse");
          setTimeout(() => zapBtn.classList.remove("highlight-pulse"), 1800);
        }
        return;
      }
      setCartStep(3);
    });
  }

  // CORREÇÃO DO BUG: O fechamento ao clicar fora do drawer (overlay) foi removido
  // garantindo que o carrinho permaneça aberto mesmo ao clicar fora da gaveta.
  // O carrinho agora só fecha via 'X', 'Continuar Comprando' ou tecla Escape.

  const checkoutBtn = document.getElementById("btn-checkout-whatsapp");
  if (checkoutBtn) checkoutBtn.addEventListener("click", checkoutCartWhatsApp);

  // Monitora alterações no campo de observações para exibir aviso e bloquear/desbloquear compra online
  if (notesInput) {
    notesInput.addEventListener("input", updateCartNotesValidation);
    notesInput.addEventListener("change", updateCartNotesValidation);
    notesInput.addEventListener("keyup", updateCartNotesValidation);
  }

  // Checkout unificado na InfinitePay com todos os itens e quantidades do carrinho
  const btnCheckoutJim = document.getElementById("btn-checkout-jim");
  if (btnCheckoutJim) {
    btnCheckoutJim.addEventListener("click", checkoutCartOnlineInfinitePay);
  }

  // Inicializa eventos, máscaras e preenchimento automático de entrega e frete (Melhor Envio / ViaCEP)
  initDeliveryAndShippingEvents();

  // Atualiza validação inicial
  updateCartNotesValidation();

  // Esvaziar carrinho com barra de confirmação segura (via botão no rodapé ou no topo do carrinho)
  const clearBtn = document.getElementById("btn-clear-cart");
  const btnHeaderClean = document.getElementById("btn-header-clean");
  const confirmBar = document.getElementById("cart-clear-confirm-bar");
  const confirmYesBtn = document.getElementById("btn-confirm-clear-yes");
  const confirmNoBtn = document.getElementById("btn-confirm-clear-no");

  const openClearConfirm = () => {
    if (confirmBar) {
      confirmBar.classList.add("active");
      confirmBar.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  if (clearBtn) clearBtn.addEventListener("click", openClearConfirm);
  if (btnHeaderClean) btnHeaderClean.addEventListener("click", openClearConfirm);

  if (confirmNoBtn && confirmBar) {
    confirmNoBtn.addEventListener("click", () => {
      confirmBar.classList.remove("active");
    });
  }

  if (confirmYesBtn && confirmBar) {
    confirmYesBtn.addEventListener("click", () => {
      clearCart();
    });
  }

  const continueBtn = document.getElementById("btn-continue-shopping");
  if (continueBtn) continueBtn.addEventListener("click", closeCart);

  // =========================================================================
  // Listeners da Tela Exclusiva de Compra Direta
  // =========================================================================
  const directCloseBtn = document.getElementById("direct-buy-close-btn");
  if (directCloseBtn) directCloseBtn.addEventListener("click", closeDirectBuyModal);

  const directCancelBtn = document.getElementById("btn-direct-cancel");
  if (directCancelBtn) directCancelBtn.addEventListener("click", closeDirectBuyModal);

  const directPayBtn = document.getElementById("btn-direct-checkout-pay");
  if (directPayBtn) directPayBtn.addEventListener("click", checkoutDirectBuyInfinitePay);

  const directCepBtn = document.getElementById("btn-calc-direct-cep");
  const directCepInput = document.getElementById("direct-cust-cep");

  if (directCepInput) {
    // Máscara e auto-trigger de CEP na tela direta
    directCepInput.addEventListener("input", (e) => {
      let v = e.target.value.replace(/\D/g, "");
      if (v.length > 5) v = v.substring(0, 5) + "-" + v.substring(5, 8);
      e.target.value = v;

      const cleanCep = v.replace(/\D/g, "");
      if (cleanCep.length === 8) {
        calculateDirectShipping(cleanCep, true);
      } else if (cleanCep.length === 0) {
        const cityInput = document.getElementById("direct-cust-city");
        if (cityInput) cityInput.value = "";
        const optionsWrapper = document.getElementById("direct-shipping-options-wrapper");
        if (optionsWrapper) optionsWrapper.style.display = "none";
        directSelectedShipping = null;
        renderDirectSummary();
      }
    });

    directCepInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        calculateDirectShipping(directCepInput.value, false);
      }
    });
  }

  if (directCepBtn && directCepInput) {
    directCepBtn.addEventListener("click", () => {
      calculateDirectShipping(directCepInput.value, false);
    });
  }

  // Monitora digitação dos campos da compra direta para auto-salvar e limpar erros
  const directFields = [
    "direct-cust-name",
    "direct-cust-phone",
    "direct-cust-email",
    "direct-cust-street",
    "direct-cust-number",
    "direct-cust-comp",
    "direct-cust-bairro"
  ];
  directFields.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => {
        el.classList.remove("field-error-shake");
        saveDirectCustomerData();
      });
    }
  });

  // Tecla Escape fecha tela de compra direta se estiver aberta
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const directOverlay = document.getElementById("direct-buy-overlay");
      if (directOverlay && directOverlay.classList.contains("active")) {
        closeDirectBuyModal();
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay && overlay.classList.contains("active")) {
      closeCart();
    }
  });
}

// Suporte a links ou parâmetros de rolagem imediata
window.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const scrollTarget = params.get("scroll");
  if (scrollTarget === "steps") {
    const el = document.getElementById("passo-a-passo") || document.getElementById("como-funciona");
    if (el) el.scrollIntoView({ behavior: "instant", block: "center" });
  } else if (scrollTarget === "custom") {
    const el = document.querySelector(".custom-idea-banner");
    if (el) el.scrollIntoView({ behavior: "instant", block: "center" });
  }
});

/**
 * Inicializa a iluminação reativa do cursor:
 * O efeito do mouse iluminar as coisas fica estritamente confinado aos widgets e botões,
 * sem iluminar o papel de parede/fundo do site (que possui sua própria aurora orgânica suave em movimento).
 */
function initInteractiveMotion() {
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!isFinePointer) return;

  const interactiveElementsSelector = `
    .product-card, 
    .showroom-product-card, 
    .step-card, 
    .feature-strip-item, 
    .faq-item, 
    .custom-idea-banner, 
    .showroom-bottom-banner,
    .desktop-btn,
    .btn,
    .btn-custom-idea,
    .btn-card-cart,
    .btn-card-direct,
    .btn-card-buy-online,
    .modal-buy-online-btn,
    .btn-cart-checkout-jim,
    .btn-jim-store,
    .nav-jim-link,
    .nav-cart-btn,
    .nav-cta-btn,
    .banner-zap-btn,
    .filter-btn
  `;

    // Atualizar iluminação especular e inclinação 3D nos widgets sob o cursor
  // (limitado a 1 atualização por quadro, para não pesar em telas de alta taxa)
  let motionRaf = 0;
  let lastMotionEvent = null;
  document.addEventListener("mousemove", (e) => {
    lastMotionEvent = e;
    if (motionRaf) return;
    motionRaf = requestAnimationFrame(() => {
      motionRaf = 0;
      const e = lastMotionEvent;
      if (!e) return;
    const el = e.target.closest(interactiveElementsSelector);
    if (el) {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      el.style.setProperty("--mouse-x", `${x}px`);
      el.style.setProperty("--mouse-y", `${y}px`);

      // 3D Depth Tilt interativo nos cards de produto em desktop
      if (el.classList.contains("product-card") || el.classList.contains("showroom-product-card")) {
        const tiltX = (((y / rect.height) - 0.5) * -6).toFixed(2);
        const tiltY = (((x / rect.width) - 0.5) * 6).toFixed(2);
        el.style.setProperty("--tilt-x", `${tiltX}deg`);
        el.style.setProperty("--tilt-y", `${tiltY}deg`);
      }
    }
    });
  }, { passive: true });

  // Desativar iluminação e zerar inclinação quando o cursor sair do widget/botão
  document.addEventListener("mouseout", (e) => {
    const el = e.target.closest(interactiveElementsSelector);
    if (el && (!e.relatedTarget || !el.contains(e.relatedTarget))) {
      el.style.setProperty("--mouse-x", "-500px");
      el.style.setProperty("--mouse-y", "-500px");
      if (el.classList.contains("product-card") || el.classList.contains("showroom-product-card")) {
        el.style.setProperty("--tilt-x", "0deg");
        el.style.setProperty("--tilt-y", "0deg");
      }
    }
  }, { passive: true });
}

// Link direto para um produto: ?produto=<id> abre os detalhes dele
window.addEventListener("DOMContentLoaded", () => {
  const pid = new URLSearchParams(window.location.search).get("produto");
  if (!pid) return;
  let tries = 0;
  const timer = setInterval(() => {
    tries++;
    const ready = typeof ALL_PRODUCTS !== "undefined" && Array.isArray(ALL_PRODUCTS) && ALL_PRODUCTS.some(p => String(p.id) === String(pid));
    if (ready && typeof window.openProductModal === "function") {
      clearInterval(timer);
      window.openProductModal(isNaN(Number(pid)) ? pid : Number(pid));
    } else if (tries > 40) clearInterval(timer);
  }, 250);
});
