import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import { Server } from 'socket.io';
import path from 'node:path';
import * as roomsModule from './rooms.js';
import {
  startGame, hostChooseFirstTeam, pickCell, pickChallenger, pickOpponent,
  startDuelCountdown, hostCorrect, hostPass, tickDuel,
  hostTogglePause, hostChangeTime, hostUndoCard, hostSwapPlayers,
  hostSetSwapSelection, hostAssignPlayer, hostRenamePlayer,
  hostRenameTeam, hostResetDuel, hostClearDuelResult,
} from './game.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.static(path.resolve('public')));
app.use('/images', express.static(path.resolve('public/images')));
app.get('/api/health', (_req, res) => res.json({ ok: true }));

function broadcast(roomId) {
  const room = roomsModule.getRoom(roomId);
  if (!room) return;
  io.to(roomId).emit('state', room.state);
}

function hostOnly(socket, roomId) {
  const room = roomsModule.getRoom(roomId);
  return room && room.hostId === socket.id;
}

io.on('connection', (socket) => {
  let currentRoomId = null;

  socket.on('join', ({ roomId, name, role, team, playerId, hostKey }) => {
    const roomCode = (roomId || 'MAIN').toUpperCase();
    const result = roomsModule.joinRoom({
      roomId: roomCode, socketId: socket.id, name, role, team, playerId, hostKey,
    });
    if (!result.ok) {
      socket.emit('error_msg', result.error);
      return;
    }
    currentRoomId = roomCode;
    socket.join(roomCode);
    socket.emit('joined', { roomId: roomCode, role, team, playerId });
    broadcast(roomCode);
  });

  socket.on('host_start_game', () => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    try {
      startGame(room.state);
    } catch (e) {
      socket.emit('error_msg', e.message);
      return;
    }
    broadcast(currentRoomId);
  });

  socket.on('host_choose_first_team', ({ team }) => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = hostChooseFirstTeam(room.state, team);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_pick_cell', ({ index }) => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = pickCell(room.state, index);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_pick_challenger', ({ playerId }) => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = pickChallenger(room.state, playerId);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_pick_opponent', ({ playerId }) => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = pickOpponent(room.state, playerId);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_start_countdown', () => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = startDuelCountdown(room.state);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_correct', () => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = hostCorrect(room.state);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_pass', () => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = hostPass(room.state);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_toggle_pause', () => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = hostTogglePause(room.state);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_change_time', ({ team, delta }) => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = hostChangeTime(room.state, team, delta);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_undo_card', () => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = hostUndoCard(room.state);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_swap_players', ({ playerIdA, playerIdB }) => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = hostSwapPlayers(room.state, playerIdA, playerIdB);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_set_swap_selection', ({ ids }) => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    hostSetSwapSelection(room.state, ids);
    broadcast(currentRoomId);
  });

  socket.on('host_assign_player', ({ playerId, toTeam }) => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = hostAssignPlayer(room.state, playerId, toTeam);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_rename_player', ({ playerId, name }) => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = hostRenamePlayer(room.state, playerId, name);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_rename_team', ({ team, name }) => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = hostRenameTeam(room.state, team, name);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_reset_duel', () => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    const r = hostResetDuel(room.state);
    if (r.error) return socket.emit('error_msg', r.error);
    broadcast(currentRoomId);
  });

  socket.on('host_clear_duel_result', () => {
    if (!currentRoomId || !hostOnly(socket, currentRoomId)) return;
    const room = roomsModule.getRoom(currentRoomId);
    hostClearDuelResult(room.state);
    broadcast(currentRoomId);
  });

  socket.on('disconnect', () => {
    if (currentRoomId) {
      roomsModule.leaveRoom(currentRoomId, socket.id);
      broadcast(currentRoomId);
    }
  });
});

setInterval(() => {
  for (const [roomId, room] of roomsModule.getAllRooms()) {
    if (room.state.phase === 'duel') {
      tickDuel(room.state);
      broadcast(roomId);
    }
  }
}, 100);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server on http://localhost:${PORT}`);
  console.log(`Host key: ${process.env.HOST_KEY || 'floorhost'}`);
});