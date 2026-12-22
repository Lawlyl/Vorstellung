const config = {
  nomes: ["Evelin", "Gustavo"],
  assinatura: "Samuel.",
  data: "2026-12-26"
};

const wishes = {
  Amor: "Que, mesmo depois de muitos anos juntos, vocês ainda descubram novos motivos para se apaixonar um pelo outro.",
  Respeito: "Que vocês saibam ouvir um ao outro com carinho e admirar o jeito tão próprio que cada um tem de ver o mundo.",
  Companheirismo: "Que, quando surgir um sonho novo, a primeira vontade seja correr para contar ao outro.",
  Paciência: "Que vocês saibam dar tempo um ao outro, como quem espera de mãos dadas, sem pressa.",
  Saúde: "Que vocês tenham muitos anos de vida juntos, com saúde pra realizar seus sonhos e aproveitar até os domingos sem planos.",
  Prosperidade: "Que os planos feitos à mesa do café se realizem e vocês tenham tempo de aproveitar juntos cada conquista.",
  "Boas risadas": "Que vocês tenham tantas piadas só de vocês que, às vezes, baste trocar um olhar para cair na risada.",
  Felicidade: "Que, numa tarde qualquer, vocês olhem ao redor e pensem juntos “era com isso que a gente sonhava”."
};

const couple = config.nomes.join(" e ");
document.title += " | " + couple;
document.querySelectorAll("[data-couple]").forEach(element => element.textContent = couple);
if (config.data) {
  const date = new Date(config.data + "T12:00:00").toLocaleDateString("pt-BR", { dateStyle: "full" });
  document.querySelectorAll("[data-wedding]").forEach(wedding => {
    wedding.dateTime = config.data;
    wedding.textContent = date.charAt(0).toUpperCase() + date.slice(1);
  });
}
document.querySelector("#signature").textContent = config.assinatura
  ? "Com carinho, " + config.assinatura : "Com carinho";

const scenes = [...document.querySelectorAll("section")];
const footer = document.querySelector("footer");
const back = document.querySelector("#back");
const openLetter = document.querySelector("#open");
const letter = document.querySelector("#letter");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let current = 0;
const paper = openLetter.querySelector(".paper");

function celebrate() {
  if (reduced.matches) return;
  for (let i = 0; i < 55; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = Math.random() * 100 + "%";
    piece.style.animationDelay = Math.random() * 1.3 + "s";
    piece.onanimationend = () => piece.remove();
    document.querySelector(".garden").append(piece);
  }
}

function show(index, initial = false) {
  letter.getAnimations().forEach(animation => animation.cancel());
  openLetter.classList.remove("opening");
  document.querySelectorAll(".confetti").forEach(piece => piece.remove());
  current = index;
  back.hidden = index === 0;
  footer.replaceChildren();
  scenes.forEach((scene, position) => {
    scene.hidden = position !== index;
    const dot = document.createElement("i");
    dot.classList.toggle("active", !scene.hidden);
    footer.append(dot);
  });
  const status = document.createElement("span");
  status.textContent = (index + 1) + " de " + scenes.length;
  footer.append(status);
  if (index === scenes.length - 1) celebrate();
  if (!initial) {
    const heading = scenes[index].querySelector("h1,h2");
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
    window.scrollTo(0, 0);
  }
}

function setLetter(visible) {
  openLetter.hidden = visible;
  letter.hidden = !visible;
  letter.nextElementSibling.hidden = !visible;
}

function unfoldLetter() {
  const start = paper.getBoundingClientRect();
  const heading = openLetter.previousElementSibling;
  const headingTop = heading.getBoundingClientRect().top;
  setLetter(true);
  openLetter.classList.remove("opening");
  window.scrollTo(0, 0);
  letter.focus({preventScroll: true});
  if (reduced.matches) return;

  // Begin at the paper's on-screen position, even on a scrolled phone.
  const end = letter.getBoundingClientRect();
  const scale = start.width / end.width;
  const offset = start.top - end.top;
  const fold = Math.max(0, end.height - start.height / scale);
  const timing = { duration: 720, easing: "cubic-bezier(.22,.7,.25,1)" };
  const headingOffset = headingTop - heading.getBoundingClientRect().top;
  heading.animate([
    { transform: `translateY(${headingOffset}px)` },
    { transform: "translateY(0)" }
  ], timing);
  letter.animate([
    { transform: `translateY(${offset}px) scale(${scale})`, clipPath: `inset(0 0 ${fold}px)`, transformOrigin: "top" },
    { transform: "translateY(0) scale(1)", clipPath: "inset(0)", transformOrigin: "top" }
  ], timing);
  for (const line of letter.children) {
    line.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 160, fill: "backwards" });
  }
  letter.nextElementSibling.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 420, fill: "backwards" });
}

openLetter.onclick = async () => {
  if (openLetter.classList.contains("opening")) return;
  openLetter.classList.add("opening");
  const extraction = paper.getAnimations()[0];
  if (extraction) {
    try {
      await extraction.finished;
    } catch {
      // Leaving the scene cancels extraction.
      if (!openLetter.classList.contains("opening")) return;
    }
  }
  unfoldLetter();
};

function reveal(card, visible) {
  card.setAttribute("aria-expanded", String(visible));
  card.querySelector("span").hidden = !visible;
}

for (const [name, message] of Object.entries(wishes)) {
  const card = document.createElement("button");
  const detail = document.createElement("span");
  detail.textContent = message;
  card.append(name, detail);
  reveal(card, false);
  card.onclick = () => reveal(card, detail.hidden);
  document.querySelector("#wishes").append(card);
}

document.querySelectorAll("[data-next]").forEach(button => {
  button.onclick = () => show(current + 1);
});
back.onclick = () => show(current - 1);
document.querySelector("#restart").onclick = () => {
  document.querySelectorAll("#wishes button").forEach(card => reveal(card, false));
  setLetter(false);
  show(0);
};
show(0, true);

const music = document.querySelector("#music");
const soundtrack = new Audio();
soundtrack.preload = "none";
soundtrack.src = "Hino 133.mp3";
soundtrack.loop = true;
soundtrack.volume = 0.65;

function updateMusicButton() {
  music.setAttribute("aria-pressed", String(!soundtrack.paused));
  music.title = soundtrack.paused ? "Ligar música" : "Pausar música";
}

soundtrack.addEventListener("play", updateMusicButton);
soundtrack.addEventListener("pause", updateMusicButton);
async function playMusic() {
  try {
    await soundtrack.play();
  } catch (error) {
    if (error.name === "AbortError") return;
    updateMusicButton();
    music.title = "Não foi possível tocar a música. Tentar novamente";
    music.setAttribute("aria-label", music.title);
    return;
  }
  music.setAttribute("aria-label", "Música");
}

music.onclick = () => {
  if (soundtrack.paused) playMusic();
  else soundtrack.pause();
};

const promptMusic = document.querySelector("#music-prompt");
document.querySelector("#start").onclick = () => {
  if (soundtrack.paused) promptMusic.showModal();
  else show(1);
};
document.querySelector("#with-music").onclick = () => {
  promptMusic.close();
  playMusic();
  show(1);
};
document.querySelector("#without-music").onclick = () => {
  promptMusic.close();
  show(1);
};
