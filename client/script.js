const socket = io(); // automatically connects to same origin

const nameInput = document.getElementById("nameInput");
const roomCodeInput = document.getElementById("roomCodeInput");
const createBtn = document.getElementById("createBtn");
const joinBtn = document.getElementById("joinBtn");
const roomArea = document.getElementById("roomArea");
const playerList = document.getElementById("playerList");
const roomCodeDisplay = document.getElementById("roomCodeDisplay");

createBtn.onclick = () => {
  const playerName = nameInput.value.trim();
  if (playerName) socket.emit("createRoom", { playerName });
};

joinBtn.onclick = () => {
  const playerName = nameInput.value.trim();
  const roomCode = roomCodeInput.value.trim().toUpperCase();
  if (playerName && roomCode)
    socket.emit("joinRoom", { playerName, roomCode });
};

socket.on("roomCreated", (code) => {
  roomCodeDisplay.textContent = code;
  roomArea.style.display = "block";
});

socket.on("roomData", (players) => {
  playerList.innerHTML = "";
  players.forEach((p) => {
    const li = document.createElement("li");
    li.textContent = p;
    playerList.appendChild(li);
  });
  roomArea.style.display = "block";
});

socket.on("errorMsg", (msg) => {
  alert(msg);
});
