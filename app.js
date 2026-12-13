const STORAGE_KEY = "eloise-portfolio-v2";
const PORTFOLIO_ROW_ID = 1;
const PROFILE_CONTENT_REVISION = "2026-12-13";
const supabaseConfig = window.PORTFOLIO_CONFIG || {};
const supabaseConfigured = Boolean(supabaseConfig.supabaseUrl && supabaseConfig.supabaseAnonKey);
const supabaseClient = supabaseConfigured && window.supabase?.createClient
  ? window.supabase.createClient(supabaseConfig.supabaseUrl, supabaseConfig.supabaseAnonKey)
  : null;

const initialData = {
  profile: {
    name: "Eloise Arruda Borges",
    contentRevision: PROFILE_CONTENT_REVISION,
    pronouns: "Ela/Dela",
    role: "Desenvolvedora Web | Front-end & UI/UX",
    location: "Betim, Minas Gerais, Brasil",
    email: "",
    linkedin: "https://www.linkedin.com/in/eloise-arruda-borges/",
    intro: "Sou desenvolvedora Web e estudante de Desenvolvimento de Sistemas, com foco em interfaces modernas, experiência do usuário (UI/UX) e desenvolvimento de aplicações web. Tenho conhecimentos em HTML, CSS, JavaScript, Node.js, Express e MySQL, aplicados em projetos pessoais e acadêmicos que envolvem integração com APIs e bancos de dados. Também utilizo Git e GitHub para versionamento e organização dos projetos.",
    experience: "Ensino Médio Integrado ao Técnico em Desenvolvimento de Sistemas · Escola Estadual Newton Amaral · 2024–2026.",
    skills: "HTML5, CSS3, JavaScript, Node.js, Express, MySQL, APIs REST, JSON, Git e GitHub, UI/UX, Design responsivo, Chart.js, Python básico",
    certifications: "Git e GitHub — Certificado de experiência\\nÉtica na Era da IA\\nLinguagem de Programação Python – Básico\\nCrie um Site Simples usando HTML, CSS e JavaScript\\nIntrodução ao Scratch\\nInteligência Artificial para Estudantes\\nFundamentos de TI: Hardware e Software\\nComunicação e Mobilização com IA",
    photo: "assets/eloise-arruda-borges.jpg"
  },
  projects: [
    { id: "goschool", title: "GoSchool", category: "Plataforma Web", year: "2026", image: "https://raw.githubusercontent.com/kkuy0z/portfolio/main/Imagem%20do%20ChatGPT%207%20de%20dez.%20de%202026%2C%2015_13_31.png", gallery: ["https://raw.githubusercontent.com/kkuy0z/portfolio/main/Imagem%20do%20ChatGPT%207%20de%20dez.%20de%202026%2C%2015_13_31.png","https://raw.githubusercontent.com/kkuy0z/portfolio/main/Imagem%20do%20ChatGPT%207%20de%20dez.%20de%202026%2C%2015_13_39.png","https://raw.githubusercontent.com/kkuy0z/portfolio/main/Imagem%20do%20ChatGPT%207%20de%20dez.%20de%202026%2C%2015_13_43.png"], description: "Plataforma de gestão escolar com recursos acadêmicos e administrativos, como acompanhamento de notas e frequência, reservas, estoque e comunicação. Possui interface responsiva, serviços Node.js/Express e banco MySQL." },
    { id: "reservas", title: "Sistema de Reservas", category: "Sistema Web", year: "2026", image: "", description: "Sistema web para organizar reservas de recursos e horários, com interface desenvolvida em HTML, CSS e JavaScript e persistência de informações em MySQL." },
    { id: "copa-2026", title: "Portal Copa do Mundo 2026", category: "Front-end e API", year: "2026", image: "", description: "Aplicação web temática sobre a Copa do Mundo de 2026, com conteúdo organizado em interface responsiva e integração com API para consultar informações e partidas." },
    { id: "pwa-restaurante", title: "PWA para Restaurante", category: "Progressive Web App", year: "2026", image: "", description: "Aplicação web progressiva para apresentar informações e funcionalidades de um restaurante, utilizando HTML, CSS, JavaScript e JSON, com foco em navegação simples e experiência em dispositivos móveis." },
    { id: "gestao-veterinaria", title: "Gestão Veterinária", category: "Sistema Web", year: "2025", image: "", description: "Projeto acadêmico de um sistema fictício para organizar informações e rotinas de uma clínica veterinária, desenvolvido com HTML, CSS, JavaScript e MySQL." }
  ]
};

let portfolioData = loadData();
let persistedData = structuredClone(portfolioData);
let activeFilter = "Todos";
let toastTimer;
let logoClickCount = 0;
let logoClickTimer;
let revealObserver;
let scrollFrame = 0;
let currentUser = null;

const projectGrid = document.querySelector("#project-grid");
const filters = document.querySelector("#filters");
const editorDialog = document.querySelector("#editor-dialog");
const projectDialog = document.querySelector("#project-dialog");
const projectForm = document.querySelector("#project-form");
const toast = document.querySelector("#toast");

function mergeProjectDefaults(projects) {
  const merged = projects.map((project) => {
    const defaults = initialData.projects.find((item) => item.id === project.id);
    return defaults ? { ...defaults, ...project, image: project.image || defaults.image, gallery: project.gallery?.length ? project.gallery : defaults.gallery || [] } : project;
  });
  const existingIds = new Set(merged.map((project) => project.id));
  return [...merged, ...initialData.projects.filter((project) => !existingIds.has(project.id))];
}

function migrateProfile(profileData = {}) {
  const profile = { ...initialData.profile, ...profileData };
  if (profileData.contentRevision !== PROFILE_CONTENT_REVISION) {
    ["role", "intro", "experience", "skills", "certifications", "location"].forEach((key) => {
      profile[key] = initialData.profile[key];
    });
    profile.contentRevision = PROFILE_CONTENT_REVISION;
  }
  if (!profile.photo) profile.photo = initialData.profile.photo;
  return profile;
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.profile && Array.isArray(saved.projects)) {
      const profile = migrateProfile(saved.profile);
      const needsPortfolioSeed = saved.projects.length === 0;
      return { profile, projects: needsPortfolioSeed ? structuredClone(initialData.projects) : mergeProjectDefaults(saved.projects) };
    }
  } catch (error) {
    console.warn("Não foi possível carregar os dados salvos.", error);
  }
  return structuredClone(initialData);
}

async function saveData() {
  const nextData = structuredClone(portfolioData);
  try {
    if (supabaseConfigured) {
      if (!supabaseClient) throw new Error("O serviço remoto não carregou. Recarregue a página e tente novamente.");
      if (!currentUser) throw new Error("Entre na conta autorizada antes de salvar alterações compartilhadas.");
      const { error } = await supabaseClient
        .from("portfolio_content")
        .upsert({ id: PORTFOLIO_ROW_ID, content: nextData, updated_at: new Date().toISOString() });
      if (error) throw error;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
    persistedData = nextData;
  } catch (error) {
    portfolioData = structuredClone(persistedData);
    applyProfile();
    renderProjects();
    throw error;
  }
}

async function loadRemoteData() {
  if (!supabaseConfigured || !supabaseClient) return false;
  const { data, error } = await supabaseClient
    .from("portfolio_content")
    .select("content")
    .eq("id", PORTFOLIO_ROW_ID)
    .maybeSingle();
  if (error) throw error;
  if (!data?.content?.profile || !Array.isArray(data.content.projects)) return false;
  const remoteProfile = migrateProfile(data.content.profile);
  const needsPortfolioSeed = data.content.projects.length === 0;
  portfolioData = {
    profile: remoteProfile,
    projects: needsPortfolioSeed ? structuredClone(initialData.projects) : mergeProjectDefaults(data.content.projects)
  };
  persistedData = structuredClone(portfolioData);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolioData));
  return true;
}

function initializePortfolio() {
  const storageNote = document.querySelector("#storage-note");

  // Renderiza o conteúdo disponível imediatamente; a nuvem não bloqueia a página.
  applyProfile();
  renderProjects();
  updateScrollMotion();

  if (!supabaseConfigured) {
    storageNote.textContent = "Modo local: configure o Supabase para compartilhar alterações com todos.";
    return;
  }

  storageNote.textContent = "Sincronizando conteúdo publicado em segundo plano...";
  if (!supabaseClient) {
    storageNote.textContent = "Conteúdo local carregado. O serviço remoto não está disponível.";
    return;
  }

  supabaseClient.auth.getSession()
    .then(({ data }) => {
      currentUser = data.session?.user || null;
    })
    .catch((error) => console.warn("Não foi possível verificar a sessão.", error));

  supabaseClient.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;
    if (!currentUser && editorDialog.open) showEditorLogin();
  });

  loadRemoteData()
    .then((hasPublishedContent) => {
      if (hasPublishedContent) {
        applyProfile();
        renderProjects();
        updateScrollMotion();
        storageNote.textContent = "Conteúdo compartilhado carregado. Ao salvar, suas mudanças serão publicadas para todos.";
      } else {
        storageNote.textContent = "Supabase conectado. Execute o SQL de inicialização para publicar o conteúdo inicial.";
      }
    })
    .catch((error) => {
      console.error("Falha ao carregar o conteúdo compartilhado.", error);
      storageNote.textContent = "Conteúdo local carregado. A sincronização com a nuvem falhou.";
    });
}

function safeText(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function validImage(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function applyProfile() {
  document.querySelectorAll('[data-profile="name"]').forEach((element) => { element.textContent = portfolioData.profile.name; });
  document.querySelectorAll('[data-profile="role"]').forEach((element) => { element.textContent = portfolioData.profile.role; });
  document.querySelectorAll('[data-profile="location"]').forEach((element) => { element.textContent = portfolioData.profile.location; });
  document.querySelectorAll('[data-profile="intro"]').forEach((element) => { element.textContent = portfolioData.profile.intro; });
  document.querySelectorAll('[data-profile="pronouns"]').forEach((element) => { element.textContent = portfolioData.profile.pronouns; });
  document.querySelectorAll('[data-profile="experience"]').forEach((element) => { element.textContent = portfolioData.profile.experience; });
  const profilePhoto = document.querySelector("#profile-photo");
  const portraitWrap = document.querySelector("#portrait-wrap");
  const photoSource = portfolioData.profile.photo?.startsWith("data:image/jpeg") || portfolioData.profile.photo?.startsWith("data:image/png")
    ? portfolioData.profile.photo
    : (() => {
      try {
        const url = new URL(portfolioData.profile.photo, document.baseURI);
        return ["https:", "http:"].includes(url.protocol) || (url.protocol === "file:" && document.location.protocol === "file:") ? url.href : "";
      } catch {
        return "";
      }
    })();
  if (photoSource) {
    profilePhoto.src = photoSource;
    profilePhoto.alt = `Foto de ${portfolioData.profile.name}`;
    profilePhoto.hidden = false;
    portraitWrap.classList.add("has-photo");
  } else {
    profilePhoto.removeAttribute("src");
    profilePhoto.hidden = true;
    portraitWrap.classList.remove("has-photo");
  }
  const skills = String(portfolioData.profile.skills || "").split(/[\n,;]+/).map((skill) => skill.trim()).filter(Boolean);
  document.querySelector("#technology-list").innerHTML = skills.length
    ? skills.map((skill) => `<span class="technology-tag">${safeText(skill)}</span>`).join("")
    : '<span class="technology-empty">Adicione suas competências pelo editor.</span>';
  const certifications = String(portfolioData.profile.certifications || "").split(/[\n;]+/).map((item) => item.trim()).filter(Boolean);
  document.querySelector("#certification-list").innerHTML = certifications.length
    ? certifications.map((item) => `<span class="technology-tag">${safeText(item)}</span>`).join("")
    : '<span class="technology-empty">Certificados serão adicionados aqui.</span>';
  document.querySelectorAll('[data-profile="email"]').forEach((element) => {
    element.textContent = portfolioData.profile.email;
    element.href = `mailto:${portfolioData.profile.email}`;
  });
  document.querySelectorAll('[data-profile="email-link"]').forEach((element) => { element.href = `mailto:${portfolioData.profile.email}`; });
  document.querySelectorAll('[data-profile="linkedin"]').forEach((element) => { element.href = portfolioData.profile.linkedin; });
  document.title = `${portfolioData.profile.name} — ${portfolioData.profile.role}`;
}

function renderProjects() {
  const categories = ["Todos", ...new Set(portfolioData.projects.map((project) => project.category).filter(Boolean))];
  if (!categories.includes(activeFilter)) activeFilter = "Todos";
  filters.innerHTML = categories.map((category) => `<button class="filter-button${activeFilter === category ? " is-active" : ""}" type="button" data-filter="${safeText(category)}" aria-pressed="${activeFilter === category}">${safeText(category)}</button>`).join("");
  const visibleProjects = activeFilter === "Todos" ? portfolioData.projects : portfolioData.projects.filter((project) => project.category === activeFilter);
  projectGrid.innerHTML = visibleProjects.length ? visibleProjects.map((project) => {
    const index = portfolioData.projects.indexOf(project) + 1;
    const image = validImage(project.image);
    const mark = safeText(project.title.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase());
    return `<article class="project-card" tabindex="0" role="button" data-project="${safeText(project.id)}" aria-label="Ver projeto ${safeText(project.title)}">
      <div class="project-visual tilt-card">${image ? `<img src="${safeText(image)}" alt="Imagem do projeto ${safeText(project.title)}" loading="lazy" decoding="async">` : `<div class="project-placeholder" aria-hidden="true"><span class="placeholder-index">EAB / ${String(index).padStart(2, "0")}</span><strong>${mark}</strong><small>${safeText(project.category)}</small></div>`}<span class="project-number">${String(index).padStart(2, "0")} / ${String(portfolioData.projects.length).padStart(2, "0")}</span><span class="project-open" aria-hidden="true"><span class="chrome-arrow arrow-up-right"></span></span></div>
      <div class="project-meta"><div><h3>${safeText(project.title)}</h3><p>${safeText(project.category)}</p></div><span class="project-year">${safeText(project.year)}</span></div>
    </article>`;
  }).join("") : `<p class="empty-projects">Os projetos autorais aparecerão aqui.</p>`;
  document.querySelector("#project-count").textContent = String(portfolioData.projects.length).padStart(2, "0");
  document.querySelector("#editor-project-count").textContent = String(portfolioData.projects.length).padStart(2, "0");
  renderEditorProjects();
  bindTilt();
  setupReveals();
}

function renderEditorProjects() {
  const list = document.querySelector("#editor-project-list");
  if (!portfolioData.projects.length) {
    list.innerHTML = '<p class="storage-note">Ainda não há projetos. Adicione o primeiro.</p>';
    return;
  }
  list.innerHTML = portfolioData.projects.map((project) => `<div class="editor-project-row" data-editor-project="${safeText(project.id)}">
    ${validImage(project.image) ? `<img src="${safeText(validImage(project.image))}" alt="" loading="lazy">` : '<span class="project-thumb-empty"></span>'}
    <div><strong>${safeText(project.title)}</strong><small>${safeText(project.category)} · ${safeText(project.year)}</small></div>
    <div class="row-actions"><button type="button" data-edit-project="${safeText(project.id)}">Editar</button><button type="button" data-delete-project="${safeText(project.id)}">Excluir</button></div>
  </div>`).join("");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function bindTilt() {
  document.querySelectorAll(".tilt-card").forEach((card) => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = "true";
    card.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      const base = card.id === "id-card" ? -7 : 0;
      card.style.setProperty("--pointer-x", `${(x + 0.5) * 100}%`);
      card.style.setProperty("--pointer-y", `${(y + 0.5) * 100}%`);
      card.style.transform = `rotateX(${-y * 14}deg) rotateY(${x * 17}deg) rotateZ(${base}deg) translateZ(12px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = card.id === "id-card" ? "rotate(-7deg)" : "";
      card.style.removeProperty("--pointer-x");
      card.style.removeProperty("--pointer-y");
    });
  });
}

function showEditorLogin(errorMessage = "") {
  document.querySelector("#editor-login").classList.remove("is-hidden");
  document.querySelector("#editor-workspace").classList.add("is-hidden");
  document.querySelector("#sign-out").classList.add("is-hidden");
  document.querySelector("#login-error").textContent = errorMessage;
  document.querySelector("#login-form").elements.password.value = "";
}

function showEditorWorkspace() {
  document.querySelector("#editor-login").classList.add("is-hidden");
  document.querySelector("#editor-workspace").classList.remove("is-hidden");
  document.querySelector("#sign-out").classList.toggle("is-hidden", !supabaseConfigured);
  fillProfileForm();
  renderEditorProjects();
}

async function openEditor() {
  if (editorDialog.open) return;
  if (supabaseConfigured) {
    if (!supabaseClient) {
      editorDialog.showModal();
      showEditorLogin("O Supabase não carregou. Confira sua conexão e recarregue a página.");
      return;
    }
    const { data } = await supabaseClient.auth.getSession();
    currentUser = data.session?.user || null;
  }
  editorDialog.showModal();
  if (supabaseConfigured && !currentUser) showEditorLogin();
  else showEditorWorkspace();
}

function setupReveals() {
  document.querySelectorAll("main > section").forEach((section) => {
    section.classList.add("scroll-scene");
    if (section.id !== "inicio") section.classList.add(`scene-${section.id}`);
  });
  const revealTargets = document.querySelectorAll("main > section, .hero-copy, .id-card, .section-heading, .work-toolbar, .project-card, .about-intro, .about-object-wrap, .data-row, .contact-top, .contact-section h2, .contact-bottom");
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  }
  revealTargets.forEach((element, index) => {
    if (element.classList.contains("reveal-ready")) return;
    element.classList.add("reveal-ready");
    element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 75}ms`);
    revealObserver.observe(element);
  });

}

function updateScrollMotion() {
  // Mantém a composição estável sem cálculos e atualizações a cada rolagem.
  document.querySelectorAll(".scroll-scene").forEach((scene) => {
    scene.style.setProperty("--scroll-shift", "0");
  });
}

function openProject(projectId) {
  const project = portfolioData.projects.find((item) => item.id === projectId);
  if (!project) return;

  const image = validImage(project.image);
  const gallery = (project.gallery || []).map(validImage).filter(Boolean);
  const captions = ["Painel administrativo", "Reservas de espaços", "Cardápio escolar"];
  const hasGallery = gallery.length > 0;

  document.querySelector("#project-detail").innerHTML = `
    ${hasGallery ? `<section class="project-carousel" aria-label="Galeria de imagens do projeto">
      <div class="project-carousel-stage">
        <div class="project-carousel-track">
          ${[-1, 0, 1].map((offset) => {
            const index = (offset + gallery.length) % gallery.length;
            return `<figure class="project-carousel-slide" data-offset="${offset}">
              <img class="project-carousel-image" src="${safeText(gallery[index])}" alt="${safeText(project.title)} — ${safeText(captions[index] || `captura ${index + 1}`)}" ${offset === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
              <figcaption class="project-carousel-caption"><strong>${safeText(captions[index] || `Captura ${index + 1}`)}</strong><span>${String(index + 1).padStart(2, "0")} / ${String(gallery.length).padStart(2, "0")}</span></figcaption>
            </figure>`;
          }).join("")}
        </div>
        <button class="carousel-arrow carousel-prev" type="button" aria-label="Imagem anterior" ${gallery.length < 2 ? "disabled" : ""}>‹</button>
        <button class="carousel-arrow carousel-next" type="button" aria-label="Próxima imagem" ${gallery.length < 2 ? "disabled" : ""}>›</button>
      </div>
      <div class="project-carousel-dots" aria-label="Selecionar imagem">${gallery.map((_, index) => `<button type="button" class="carousel-dot${index === 0 ? " is-active" : ""}" data-slide="${index}" aria-label="Mostrar imagem ${index + 1}" aria-pressed="${index === 0}"></button>`).join("")}</div>
    </section>` : image ? `<img class="project-detail-image" src="${safeText(image)}" alt="Imagem principal do projeto ${safeText(project.title)}" decoding="async" fetchpriority="high">` : ""}
    <div class="project-detail-content"><span class="project-detail-kicker">${safeText(project.category)} / ${safeText(project.year)}</span><h2 id="dialog-title">${safeText(project.title)}</h2><p>${safeText(project.description)}</p>${validImage(project.link) ? `<a class="detail-link" href="${safeText(validImage(project.link))}" target="_blank" rel="noreferrer">Visitar projeto <span class="chrome-arrow arrow-up-right" aria-hidden="true"></span></a>` : ""}</div>`;

  if (hasGallery) {
    const carousel = document.querySelector(".project-carousel");
    const slides = [...carousel.querySelectorAll(".project-carousel-slide")];
    const prev = carousel.querySelector(".carousel-prev");
    const next = carousel.querySelector(".carousel-next");
    const dots = [...carousel.querySelectorAll(".carousel-dot")];
    let activeSlide = 0;
    let isAnimating = false;

    const setPosition = (slide, position) => {
      slide.dataset.offset = String(position);
      slide.classList.toggle("is-center", position === 0);
      slide.classList.toggle("is-left", position === -1);
      slide.classList.toggle("is-right", position === 1);
      slide.setAttribute("aria-hidden", String(position !== 0));
    };

    const paintSlideContent = () => {
      slides.forEach((slide) => {
        const position = Number(slide.dataset.offset);
        const index = (activeSlide + position + gallery.length) % gallery.length;
        const photo = slide.querySelector("img");
        const caption = slide.querySelector("figcaption");
        photo.src = gallery[index];
        photo.alt = `${project.title} — ${captions[index] || `captura ${index + 1}`}`;
        caption.innerHTML = `<strong>${safeText(captions[index] || `Captura ${index + 1}`)}</strong><span>${String(index + 1).padStart(2, "0")} / ${String(gallery.length).padStart(2, "0")}</span>`;
      });
      dots.forEach((dot, index) => {
        dot.classList.toggle("is-active", index === activeSlide);
        dot.setAttribute("aria-pressed", String(index === activeSlide));
      });
    };

    const moveOne = (direction, onComplete) => {
      if (isAnimating || gallery.length < 2) return;
      isAnimating = true;

      slides.forEach((slide) => {
        let position = Number(slide.dataset.offset) - direction;
        if (position < -1) position = 1;
        if (position > 1) position = -1;
        setPosition(slide, position);
      });

      activeSlide = (activeSlide + direction + gallery.length) % gallery.length;
      dots.forEach((dot, index) => {
        dot.classList.toggle("is-active", index === activeSlide);
        dot.setAttribute("aria-pressed", String(index === activeSlide));
      });

      window.setTimeout(() => {
        paintSlideContent();
        isAnimating = false;
        onComplete?.();
      }, 760);
    };

    const showSlide = (targetIndex) => {
      const target = (targetIndex + gallery.length) % gallery.length;
      if (target === activeSlide || isAnimating) return;

      const forward = (target - activeSlide + gallery.length) % gallery.length;
      const backward = (activeSlide - target + gallery.length) % gallery.length;
      const direction = forward <= backward ? 1 : -1;
      let remaining = Math.min(forward, backward);

      const advance = () => {
        if (remaining <= 0) return;
        moveOne(direction, () => {
          remaining -= 1;
          advance();
        });
      };
      advance();
    };

    slides.forEach((slide) => setPosition(slide, Number(slide.dataset.offset)));
    paintSlideContent();
    prev.addEventListener("click", () => showSlide(activeSlide - 1));
    next.addEventListener("click", () => showSlide(activeSlide + 1));
    dots.forEach((dot) => dot.addEventListener("click", () => showSlide(Number(dot.dataset.slide))));
    carousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") showSlide(activeSlide - 1);
      if (event.key === "ArrowRight") showSlide(activeSlide + 1);
    });
  }

  projectDialog.showModal();
}

function fillProfileForm() {
  const form = document.querySelector("#profile-form");
  Object.entries(portfolioData.profile).forEach(([key, value]) => { if (form.elements[key] && form.elements[key].type !== "file") form.elements[key].value = value; });
}

async function compressProfilePhoto(file) {
  if (!file.type.startsWith("image/") || file.size > 12 * 1024 * 1024) throw new Error("Escolha uma imagem menor que 12 MB.");
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 720 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

function resetProjectForm() {
  projectForm.reset();
  projectForm.elements.id.value = "";
  projectForm.classList.add("is-hidden");
  document.querySelector("#editor-project-list").classList.remove("is-hidden");
  document.querySelector("#project-form-title").textContent = "Novo projeto";
}

function editProject(projectId) {
  const project = portfolioData.projects.find((item) => item.id === projectId);
  if (!project) return;
  projectForm.classList.remove("is-hidden");
  document.querySelector("#editor-project-list").classList.add("is-hidden");
  document.querySelector("#project-form-title").textContent = "Editar projeto";
  Object.entries(project).forEach(([key, value]) => { if (projectForm.elements[key]) projectForm.elements[key].value = value; });
  projectForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

document.addEventListener("keydown", (event) => {
  const editorShortcut = (event.ctrlKey || event.metaKey) && ((event.shiftKey && event.code === "KeyE") || (event.altKey && event.code === "KeyE"));
  if (editorShortcut) {
    event.preventDefault();
    openEditor();
  }
});

document.querySelector("header .wordmark").addEventListener("click", (event) => {
  logoClickCount += 1;
  clearTimeout(logoClickTimer);
  if (logoClickCount >= 5) {
    event.preventDefault();
    logoClickCount = 0;
    openEditor();
    return;
  }
  logoClickTimer = setTimeout(() => { logoClickCount = 0; }, 1800);
});

document.querySelectorAll("[data-close-editor]").forEach((button) => button.addEventListener("click", () => editorDialog.close()));
document.querySelectorAll("[data-close-project]").forEach((button) => button.addEventListener("click", () => projectDialog.close()));
editorDialog.addEventListener("click", (event) => { if (event.target === editorDialog) editorDialog.close(); });
projectDialog.addEventListener("click", (event) => { if (event.target === projectDialog) projectDialog.close(); });

document.querySelector("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) return showEditorLogin("Configure a URL e a chave pública do Supabase primeiro.");
  const form = event.currentTarget;
  const submitButton = form.querySelector("[type=submit]");
  submitButton.disabled = true;
  try {
    const { error } = await supabaseClient.auth.signInWithPassword({
      email: form.elements.email.value.trim(),
      password: form.elements.password.value
    });
    if (error) throw error;
    const { data } = await supabaseClient.auth.getSession();
    currentUser = data.session?.user || null;
    if (!currentUser) throw new Error("Não foi possível iniciar a sessão.");
    showEditorWorkspace();
    showToast("Sessão iniciada. Suas alterações serão publicadas para todos.");
  } catch (error) {
    showEditorLogin(error.message || "Não foi possível entrar.");
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelector("#sign-out").addEventListener("click", async () => {
  if (!supabaseClient) return;
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    showToast("Não foi possível encerrar a sessão.");
    return;
  }
  currentUser = null;
  showEditorLogin();
});

document.querySelectorAll(".editor-tab").forEach((tab) => tab.addEventListener("click", () => {
  document.querySelectorAll(".editor-tab").forEach((item) => { item.classList.toggle("is-active", item === tab); item.setAttribute("aria-selected", String(item === tab)); });
  document.querySelectorAll(".editor-panel").forEach((panel) => { panel.hidden = panel.id !== `${tab.dataset.tab}-panel`; panel.classList.toggle("is-hidden", panel.hidden); });
  resetProjectForm();
}));

document.querySelector("#profile-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  try {
    const [photoFile] = form.elements.photoFile.files;
    const photo = photoFile ? await compressProfilePhoto(photoFile) : portfolioData.profile.photo || "";
    portfolioData.profile = { ...portfolioData.profile, ...values, photo };
    delete portfolioData.profile.photoFile;
    await saveData();
    applyProfile();
    form.elements.photoFile.value = "";
    showToast(supabaseConfigured ? "Perfil publicado para todos." : "Perfil salvo neste navegador. Configure o Supabase para compartilhar.");
  } catch (error) {
    showToast(error.message || "Não foi possível processar a foto.");
  }
});

document.querySelector("#new-project").addEventListener("click", () => {
  resetProjectForm();
  projectForm.classList.remove("is-hidden");
  document.querySelector("#editor-project-list").classList.add("is-hidden");
  projectForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
});
document.querySelector("#cancel-project").addEventListener("click", resetProjectForm);

projectForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(projectForm).entries());
  const existingProject = values.id ? portfolioData.projects.find((item) => item.id === values.id) : null;
  const project = { ...existingProject, ...values, gallery: existingProject?.gallery || [], id: values.id || `p-${crypto.randomUUID()}`, year: values.year || String(new Date().getFullYear()), image: validImage(values.image), link: validImage(values.link) };
  if (values.id) portfolioData.projects = portfolioData.projects.map((item) => item.id === values.id ? project : item);
  else portfolioData.projects.unshift(project);
  try {
    await saveData();
  } catch (error) {
    showToast(error.message || "Não foi possível publicar o projeto.");
    return;
  }
  renderProjects();
  resetProjectForm();
  showToast(supabaseConfigured ? "Projeto publicado para todos." : "Projeto salvo neste navegador. Configure o Supabase para compartilhar.");
});

document.querySelector("#editor-project-list").addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit-project]");
  const deleteButton = event.target.closest("[data-delete-project]");
  if (editButton) editProject(editButton.dataset.editProject);
  if (deleteButton) {
    const project = portfolioData.projects.find((item) => item.id === deleteButton.dataset.deleteProject);
    if (project && confirm(`Excluir “${project.title}”?`)) {
      portfolioData.projects = portfolioData.projects.filter((item) => item.id !== project.id);
      try {
        await saveData();
      } catch (error) {
        showToast(error.message || "Não foi possível publicar a exclusão.");
        return;
      }
      renderProjects();
      showToast(supabaseConfigured ? "Projeto removido para todos." : "Projeto removido neste navegador.");
    }
  }
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (button) { activeFilter = button.dataset.filter; renderProjects(); }
});
projectGrid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-project]");
  if (card) openProject(card.dataset.project);
});
projectGrid.addEventListener("keydown", (event) => {
  const card = event.target.closest("[data-project]");
  if (card && ["Enter", " "].includes(event.key)) { event.preventDefault(); openProject(card.dataset.project); }
});

document.querySelector("#export-data").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(portfolioData, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "alfareza-portfolio.json";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("Backup exportado.");
});

document.querySelector("#import-data").addEventListener("change", async (event) => {
  const [file] = event.target.files || [];
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    if (!imported.profile || !Array.isArray(imported.projects)) throw new Error("Formato inválido");
    portfolioData = { profile: { ...initialData.profile, ...imported.profile }, projects: imported.projects.map((project) => ({ ...project, id: String(project.id || `p-${crypto.randomUUID()}`) })) };
    await saveData();
    applyProfile();
    renderProjects();
    fillProfileForm();
    showToast("Conteúdo importado com sucesso.");
  } catch (error) {
    showToast(error.message || "Arquivo inválido. Use um backup exportado por este portfólio.");
  }
  event.target.value = "";
});

document.querySelector("#reset-data").addEventListener("click", async () => {
  if (!confirm("Restaurar o conteúdo inicial? Os dados atuais serão substituídos.")) return;
  portfolioData = structuredClone(initialData);
  try {
    await saveData();
  } catch (error) {
    showToast(error.message || "Não foi possível publicar a restauração.");
    return;
  }
  applyProfile();
  renderProjects();
  fillProfileForm();
  showToast(supabaseConfigured ? "Conteúdo inicial publicado para todos." : "Conteúdo inicial restaurado neste navegador.");
});

document.querySelector("#year").textContent = String(new Date().getFullYear());
initializePortfolio();

// Relógio discreto da interface retrô.
const systemClock = document.querySelector("#system-clock");
if (systemClock) {
  const updateSystemClock = () => {
    systemClock.textContent = new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit", minute: "2-digit"
    }).format(new Date());
  };
  updateSystemClock();
  window.setInterval(updateSystemClock, 30000);
}


// Windows XP Luna interactions: taskbar, clock, contact form and motion.
const startButton = document.querySelector("#start-button");
const startMenu = document.querySelector("#start-menu");
const startClose = document.querySelector("#start-close");
const taskbarClock = document.querySelector("#taskbar-clock");

function closeStartMenu() {
  if (!startMenu || !startButton) return;
  startMenu.hidden = true;
  startButton.setAttribute("aria-expanded", "false");
}
if (startButton && startMenu) {
  startButton.addEventListener("click", () => {
    startMenu.hidden = !startMenu.hidden;
    startButton.setAttribute("aria-expanded", String(!startMenu.hidden));
  });
  startClose?.addEventListener("click", closeStartMenu);
  startMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeStartMenu));
  document.addEventListener("click", (event) => {
    if (!startMenu.hidden && !startMenu.contains(event.target) && !startButton.contains(event.target)) closeStartMenu();
  });
}
document.querySelectorAll("[data-window-minimize]").forEach((button) => {
  button.addEventListener("click", () => {
    const windowElement = button.closest(".xp-window");
    windowElement?.classList.toggle("window-minimized");
  });
});
function updateTaskbarClock() {
  if (!taskbarClock) return;
  taskbarClock.textContent = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(new Date());
}
updateTaskbarClock();
window.setInterval(updateTaskbarClock, 30000);

const contactForm = document.querySelector("#contact-form");
contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const destination = String(portfolioData.profile.email || "").trim();
  if (!destination) {
    document.querySelector("#contact-feedback").textContent = "O e-mail de contato ainda não foi configurado. Use o LinkedIn ou GitHub abaixo.";
    return;
  }
  const values = Object.fromEntries(new FormData(form).entries());
  const subject = encodeURIComponent(values.subject);
  const body = encodeURIComponent("Nome: " + values.name + "\nE-mail: " + values.email + "\n\n" + values.message);
  window.location.href = "mailto:" + encodeURIComponent(destination) + "?subject=" + subject + "&body=" + body;
  document.querySelector("#contact-feedback").textContent = "Seu aplicativo de e-mail foi aberto com a mensagem preenchida.";
});

function initializeXpAnimations() {
  if (!window.gsap || !window.ScrollTrigger || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (document.documentElement.dataset.xpMotionReady === "true") return;
  document.documentElement.dataset.xpMotionReady = "true";
  gsap.registerPlugin(ScrollTrigger);
  gsap.fromTo(".window-hero", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power2.out" });
  gsap.fromTo(".desktop-shortcut", { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.08, delay: 0.25, ease: "power1.out" });
  gsap.utils.toArray("main > .content-window").forEach((section) => {
    gsap.fromTo(section, { y: 24, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.55, ease: "power2.out",
      scrollTrigger: { trigger: section, start: "top 86%", once: true }
    });
  });
}
initializeXpAnimations();


// Windows XP-style window controls and taskbar integration.
const xpTaskbarWindows = document.querySelector("#taskbar-windows");
document.querySelectorAll("[data-task-window]").forEach((task) => task.addEventListener("click", (event) => {
  const target = document.getElementById(task.dataset.taskWindow);
  if (target) target.classList.remove("window-minimized", "window-closed");
}));
document.querySelectorAll(".xp-titlebar").forEach((titlebar) => {
  const windowElement = titlebar.closest(".xp-window, .project-dialog, .editor-dialog");
  const controls = titlebar.querySelectorAll(".window-controls button");
  if (!windowElement || !controls.length) return;
  const [minimize, maximize, close] = controls;
  if (minimize && !minimize.dataset.xpBound) {
    minimize.dataset.xpBound = "true";
    minimize.addEventListener("click", () => {
      windowElement.classList.add("window-minimized");
      if (windowElement.id && xpTaskbarWindows && !xpTaskbarWindows.querySelector('[data-task-window="' + windowElement.id + '"]')) {
        const title = titlebar.querySelector(":scope > span")?.textContent?.trim() || "Janela";
        const task = document.createElement("button");
        task.type = "button";
        task.className = "taskbar-app";
        task.dataset.taskWindow = windowElement.id;
        task.textContent = title;
        task.addEventListener("click", () => {
          windowElement.classList.remove("window-minimized");
          task.remove();
        });
        xpTaskbarWindows.append(task);
      }
    });
  }
  if (maximize && !maximize.dataset.xpBound) {
    maximize.dataset.xpBound = "true";
    maximize.addEventListener("click", () => windowElement.classList.toggle("window-maximized"));
  }
  if (close && !close.dataset.xpBound && !close.hasAttribute("data-close-project") && !close.hasAttribute("data-close-editor")) {
    close.dataset.xpBound = "true";
    close.addEventListener("click", () => {
      windowElement.classList.add("window-closed");
      const task = xpTaskbarWindows?.querySelector('[data-task-window="' + windowElement.id + '"]');
      task?.remove();
    });
  }
});

// Reabrir janelas fechadas/minimizadas ao navegar pelos atalhos do desktop ou menu Iniciar.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    const targetId = link.getAttribute("href").slice(1);
    const target = targetId ? document.getElementById(targetId) : null;
    if (target?.classList.contains("xp-window")) target.classList.remove("window-minimized", "window-closed");
  });
});
