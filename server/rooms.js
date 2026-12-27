import { createInitialState } from './game.js';

const rooms = new Map();
const HOST_KEY = process.env.HOST_KEY || 'floorhost';

export function getOrCreateRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      state: createInitialState(),
      hostId: null,
      connections: new Map(),
    });
  }
  return rooms.get(roomId);
}

export function getRoom(roomId) {
  return rooms.get(roomId);
}

export function getAllRooms() {
  return rooms;
}

export function joinRoom({ roomId, socketId, name, role, team, playerId, hostKey }) {
  const room = getOrCreateRoom(roomId);

  if (role === 'host') {
    if (hostKey !== HOST_KEY) {
      return { ok: false, error: 'Неверный ключ ведущего' };
    }
    if (room.hostId && room.hostId !== socketId) {
      return { ok: false, error: 'В комнате уже есть ведущий' };
    }
    room.hostId = socketId;
    room.connections.set(socketId, { role: 'host' });
    return { room, ok: true };
  }

  if (role === 'player') {
    if (room.hostId && room.hostId === socketId) {
      return { ok: false, error: 'Это сокет ведущего' };
    }
    if (room.state.phase !== 'lobby') {
      return { ok: false, error: 'Игра уже идёт' };
    }
    const allPlayers = [
      ...room.state.teams.A.players,
      ...room.state.teams.B.players,
      ...(room.state.lobbyPlayers || []),
    ];
    if (allPlayers.length >= 6) {
      return { ok: false, error: 'В комнате уже 6 игроков' };
    }
    if (!room.state.lobbyPlayers) room.state.lobbyPlayers = [];
    const player = { id: playerId, name, socketId, connected: true };
    room.state.lobbyPlayers.push(player);
    room.connections.set(socketId, { role: 'player', playerId });
    return { room, ok: true };
  }

  return { ok: false, error: 'Неверная роль' };
}

export function leaveRoom(roomId, socketId) {
  const room = rooms.get(roomId);
  if (!room) return;
  const conn = room.connections.get(socketId);
  if (!conn) return;
  room.connections.delete(socketId);

  if (conn.role === 'host') {
    if (room.hostId === socketId) room.hostId = null;
    return;
  }
  if (conn.role === 'player') {
    for (const t of ['A', 'B']) {
      const idx = room.state.teams[t].players.findIndex((p) => p.id === conn.playerId);
      if (idx >= 0) room.state.teams[t].players.splice(idx, 1);
    }
    if (room.state.lobbyPlayers) {
      const idx = room.state.lobbyPlayers.findIndex((p) => p.id === conn.playerId);
      if (idx >= 0) room.state.lobbyPlayers.splice(idx, 1);
    }
  }
}