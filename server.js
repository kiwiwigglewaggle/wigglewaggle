// ============================================================================
// WiggleWaggle server
// ----------------------------------------------------------------------------
// This is a small "relay" server. It does three jobs:
//
//   1. Serves the static web pages (public/play.html, public/remote.html,
//      public/admin.html and their CSS/JS).
//
//   2. Uses Socket.IO to connect a TV screen (/play) to a phone remote
//      (/remote) that both know the same short "room code". Whichever
//      messages one side sends, the server passes on to the other side.
//      The server does NOT understand the game rules at all - all game
//      logic lives in the browser (public/js/play.js). This keeps the
//      server tiny and safe.
//
//   3. Keeps a few ANONYMOUS counters in memory (and a small JSON file on
//      disk so they survive a restart) for the private admin dashboard.
//      No names, no locations, no photos - just counts.
//
// Nothing here ever touches a camera, microphone, GPS, or file system
// beyond this one small analytics file.
// ============================================================================

const path = require('path');
const fs = require('fs');
const os = require('os');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Simple shared "password" for the admin dashboard. This is a prototype-only
// protection (not real security) - see README for how to change it.
const ADMIN_KEY = process.env.WIGGLEWAGGLE_ADMIN_KEY || 'wigglewaggle-admin';

// ----------------------------------------------------------------------------
// Serve everything in /public as-is (HTML, CSS, JS, images).
// ----------------------------------------------------------------------------
app.use(express.static(__dirname));
app.use(express.json());

// Friendly root redirect so people landing on "/" get pointed somewhere useful.
app.get('/', (req, res) => {
  res.redirect('/play');
});

// Explicit routes for the three pages, so people can type clean URLs like
// /play and /remote instead of /play.html.
app.get('/play', (req, res) => res.sendFile(path.join(__dirname, 'play.html')));
app.get('/remote', (req, res) => res.sendFile(path.join(__dirname, 'remote.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));

// ----------------------------------------------------------------------------
// Anonymous analytics store
// ----------------------------------------------------------------------------
// This is intentionally VERY simple: a single JSON file with counters.
// It never stores a name, an IP address, a location, or anything that
// identifies a specific child or family.
// ----------------------------------------------------------------------------
const ANALYTICS_FILE = path.join(__dirname, 'analytics-data.json');

function loadAnalytics() {
  try {
    const raw = fs.readFileSync(ANALYTICS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    // No file yet, or it's corrupt - start fresh.
    return {
      totalVisits: 0,
      adventuresStarted: 0,
      scenesPlayed: {},      // { sceneId: count }
      outsideModeStarts: 0,
      completedMissions: 0,
      dropOff: {},           // { sceneId: count } - last scene seen before disconnect
      deviceTypes: {},       // { "tv" or "remote": count }
      errors: 0
    };
  }
}

let analytics = loadAnalytics();
let saveTimer = null;

function saveAnalyticsSoon() {
  // Debounce disk writes so lots of quick events don't hammer the disk.
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fs.writeFile(ANALYTICS_FILE, JSON.stringify(analytics, null, 2), () => {});
  }, 500);
}

function bumpCounter(obj, key) {
  obj[key] = (obj[key] || 0) + 1;
}

// ----------------------------------------------------------------------------
// Admin API - read-only, protected by a simple shared key.
// A real product would use proper auth; this is enough for a private
// prototype dashboard that only the game owner uses.
// ----------------------------------------------------------------------------
app.get('/api/admin/stats', (req, res) => {
  if (req.query.key !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Wrong or missing admin key.' });
  }
  res.json(analytics);
});

app.post('/api/admin/reset', (req, res) => {
  if (req.query.key !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Wrong or missing admin key.' });
  }
  analytics = {
    totalVisits: 0,
    adventuresStarted: 0,
    scenesPlayed: {},
    outsideModeStarts: 0,
    completedMissions: 0,
    dropOff: {},
    deviceTypes: {},
    errors: 0
  };
  saveAnalyticsSoon();
  res.json({ ok: true });
});

// ----------------------------------------------------------------------------
// Room management for the TV <-> Remote connection
// ----------------------------------------------------------------------------
// rooms: { "1234": { tvSocketId: "...", remoteSocketIds: Set, lastState: {...} } }
// ----------------------------------------------------------------------------
const rooms = {};

function makeRoomCode() {
  // A short, easy-to-read 4 digit code a parent can type on a phone.
  let code;
  do {
    code = String(Math.floor(1000 + Math.random() * 9000));
  } while (rooms[code]);
  return code;
}

io.on('connection', (socket) => {
  analytics.totalVisits += 1;
  saveAnalyticsSoon();

  // The TV asks the server for a fresh room code when /play loads.
  socket.on('tv:create-room', () => {
    const code = makeRoomCode();
    rooms[code] = {
      tvSocketId: socket.id,
      remoteSocketIds: new Set(),
      lastState: null
    };
    socket.join(code);
    socket.data.role = 'tv';
    socket.data.roomCode = code;
    bumpCounter(analytics.deviceTypes, 'tv');
    saveAnalyticsSoon();
    socket.emit('tv:room-created', { code });
  });

  // The phone remote tries to join a room using the code the parent typed.
  socket.on('remote:join-room', ({ code }) => {
    const room = rooms[code];
    if (!room) {
      socket.emit('remote:join-error', { message: 'That code was not found. Double check the TV screen.' });
      return;
    }
    socket.join(code);
    room.remoteSocketIds.add(socket.id);
    socket.data.role = 'remote';
    socket.data.roomCode = code;
    bumpCounter(analytics.deviceTypes, 'remote');
    saveAnalyticsSoon();

    socket.emit('remote:joined', { code, state: room.lastState });
    io.to(room.tvSocketId).emit('tv:remote-connected');
  });

  // Remote -> TV: a button press on the phone.
  socket.on('remote:button', (payload) => {
    const code = socket.data.roomCode;
    const room = rooms[code];
    if (!room) return;
    io.to(room.tvSocketId).emit('tv:remote-button', payload);
  });

  // Remote -> TV: the completed Parent Setup form.
  socket.on('remote:parent-setup', (data) => {
    const code = socket.data.roomCode;
    const room = rooms[code];
    if (!room) return;
    io.to(room.tvSocketId).emit('tv:parent-setup', data);
  });

  // TV -> Remote(s): "here is what's on screen now, here are the buttons
  // you should show". Also doubles as our analytics heartbeat.
  socket.on('tv:state', (state) => {
    const code = socket.data.roomCode;
    const room = rooms[code];
    if (!room) return;
    room.lastState = state;
    socket.to(code).emit('remote:state', state);

    if (state && state.sceneId) {
      bumpCounter(analytics.scenesPlayed, state.sceneId);
      if (state.sceneId === 'outside' && state.justEntered) {
        analytics.outsideModeStarts += 1;
      }
      // 'arrival' is the adventure-redesign welcome scene; 'home'/'map'
      // kept for older clients.
      if (state.justStartedAdventure &&
          (state.sceneId === 'arrival' || state.sceneId === 'home' || state.sceneId === 'map')) {
        analytics.adventuresStarted += 1;
      }
      saveAnalyticsSoon();
    }
  });

  // TV reports a completed mission (Outside mode) - anonymous count only.
  socket.on('tv:mission-complete', () => {
    analytics.completedMissions += 1;
    saveAnalyticsSoon();
  });

  // Any side can report a soft error for the admin dashboard (no personal
  // data, just "something broke").
  socket.on('client:error', () => {
    analytics.errors += 1;
    saveAnalyticsSoon();
  });

  socket.on('disconnect', () => {
    const code = socket.data.roomCode;
    const role = socket.data.role;
    if (!code || !rooms[code]) return;

    if (role === 'tv') {
      // Record where the child was when the TV disconnected, then close
      // the room - the remote(s) are told the adventure ended.
      const lastScene = rooms[code].lastState && rooms[code].lastState.sceneId;
      if (lastScene) {
        bumpCounter(analytics.dropOff, lastScene);
        saveAnalyticsSoon();
      }
      io.to(code).emit('remote:tv-disconnected');
      delete rooms[code];
    } else if (role === 'remote') {
      rooms[code].remoteSocketIds.delete(socket.id);
      io.to(rooms[code].tvSocketId).emit('tv:remote-disconnected');
    }
  });
});

// Find this computer's local network IP address(es) - the address a phone
// on the same Wi-Fi can use to reach this server. Skips internal/loopback
// addresses (127.0.0.1, etc).
function getLocalNetworkIps() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

server.listen(PORT, () => {
  const lanIps = getLocalNetworkIps();
  console.log('');
  console.log('  WiggleWaggle is running!');
  console.log('  Move. Play. Learn.');
  console.log('');
  console.log(`  On THIS computer, open the TV screen:`);
  console.log(`    http://localhost:${PORT}/play`);
  console.log('');
  if (lanIps.length) {
    console.log('  On your PHONE (same Wi-Fi network), open the remote:');
    lanIps.forEach(ip => console.log(`    http://${ip}:${PORT}/remote`));
  } else {
    console.log('  Could not detect a Wi-Fi/LAN address automatically.');
    console.log('  Find your computer\'s local IP manually and use:');
    console.log(`    http://<your-computer-ip>:${PORT}/remote`);
  }
  console.log('');
  console.log(`  Admin panel:   http://localhost:${PORT}/admin`);
  console.log('');
});
