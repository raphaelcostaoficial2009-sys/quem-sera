// =====================
// SOCKET
// =====================
const socket = io();

// =====================
// ELEMENTOS
// =====================
const telaInicial = document.getElementById("tela-inicial");
const telaSala = document.getElementById("tela-sala");

const salaTitulo = document.getElementById("sala");
const perguntaEl = document.getElementById("pergunta");
const jogadoresEl = document.getElementById("jogadores");
const botoesEl = document.getElementById("botoes");
const resultadoEl = document.getElementById("resultado");

// =====================
// ESTADO DO JOGO
// =====================
let codigoSala = "";
let meuNome = "";
let jogadores = [];

// =====================
// TELAS
// =====================
function mostrarSala() {
  telaInicial.style.display = "none";
  telaSala.style.display = "block";
  salaTitulo.textContent = `Sala ${codigoSala}`;
}

// =====================
// CRIAR SALA
// =====================
function criarSala(modo) {
  meuNome = prompt("Qual seu nome?");
  if (!meuNome) return;

  socket.emit("criarSala", modo, (codigo) => {
    codigoSala = codigo;
    entrarSala();
  });
}

// =====================
// ENTRAR EM SALA EXISTENTE
// =====================
function entrarSalaManual() {
  const input = document.getElementById("codigoSala");
  const codigo = input.value.trim().toUpperCase();
  if (!codigo) return;

  meuNome = prompt("Qual seu nome?");
  if (!meuNome) return;

  codigoSala = codigo;
  entrarSala();
}

function entrarSala() {
  socket.emit(
    "entrarSala",
    { codigo: codigoSala, nome: meuNome },
    (res) => {
      if (res?.erro) {
        alert(res.erro);
        return;
      }
      mostrarSala();
    }
  );
}

// =====================
// SOCKET EVENTS
// =====================

// Atualiza jogadores
socket.on("jogadoresAtualizados", (lista) => {
  jogadores = lista;

  jogadoresEl.innerHTML = "";
  botoesEl.innerHTML = "<p>Clique em alguém para votar 👇</p>";
  botoesEl.style.display = "block";

  jogadores.forEach((j) => {
    // Lista
    const li = document.createElement("li");
    li.textContent = `👤 ${j.nome}`;
    jogadoresEl.appendChild(li);

    // Botão de voto
    const btn = document.createElement("button");
    btn.textContent = j.nome;
    btn.onclick = () => votar(j.nome);
    botoesEl.appendChild(btn);
  });
});

// Nova pergunta
socket.on("novaPergunta", (dados) => {
  perguntaEl.textContent = dados.pergunta;
  resultadoEl.textContent = "";
});

// Resultado
socket.on("resultado", (dados) => {
  resultadoEl.innerHTML = dados.vencedor
    ? `😈 Mais votado: <strong>${dados.vencedor}</strong>`
    : "😇 Ninguém recebeu votos";
});

// =====================
// VOTO
// =====================
function votar(nome) {
  socket.emit("votar", {
    codigo: codigoSala,
    nome
  });

  botoesEl.style.display = "none";
}
