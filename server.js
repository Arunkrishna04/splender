import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(express.static(join(__dirname, "public")));

const rooms = {}; // { roomCode: { players: [] } }

function generateRoomCode() {
  return Math.random().toString(36).substring(2, 6).toUpperCase();
}

io.on("connection", (socket) => {
  console.log("🟢 New user connected:", socket.id);

  socket.on("createRoom", ({ playerName }) => {
    const roomCode = generateRoomCode();
    rooms[roomCode] = { players: [playerName] };
    socket.join(roomCode);
    socket.roomCode = roomCode;
    socket.playerName = playerName;
    console.log(`Room ${roomCode} created by ${playerName}`);
    socket.emit("roomCreated", roomCode);
    io.to(roomCode).emit("roomData", rooms[roomCode].players);
  });

  socket.on("joinRoom", ({ playerName, roomCode }) => {
    if (!rooms[roomCode]) {
      socket.emit("errorMsg", "❌ Room not found!");
      return;
    }
    if (rooms[roomCode].players.includes(playerName)) {
      socket.emit("errorMsg", "⚠️ Name already taken in this room!");
      return;
    }

    rooms[roomCode].players.push(playerName);
    socket.join(roomCode);
    socket.roomCode = roomCode;
    socket.playerName = playerName;
    io.to(roomCode).emit("roomData", rooms[roomCode].players);
    console.log(`${playerName} joined room ${roomCode}`);
  });

  socket.on("disconnect", () => {
    const roomCode = socket.roomCode;
    const playerName = socket.playerName;
    if (roomCode && rooms[roomCode]) {
      rooms[roomCode].players = rooms[roomCode].players.filter(
        (p) => p !== playerName
      );
      io.to(roomCode).emit("roomData", rooms[roomCode].players);
      if (rooms[roomCode].players.length === 0) delete rooms[roomCode];
      console.log(`🔴 ${playerName} left room ${roomCode}`);
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
