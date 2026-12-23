const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require("@whiskeysockets/baileys");
const pino = require("pino");

const phoneNumber = "94767512679";
let pairingRequested = false;

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth");
  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false,
    logger: pino({ level: "silent" })
  });

  if (!sock.authState.creds.registered && !pairingRequested) {
    pairingRequested = true;
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(phoneNumber);
        console.log("PAIRING CODE:", code);
        console.log("Indha code-a use pannu, pudhu code varaadhu");
      } catch (e) {
        console.log("Pairing error:", e.message);
      }
    }, 3000);
  }

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === "open") console.log("SAIMON X HACK Connected!");
    if (connection === "close") {
      const code = lastDisconnect.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) return;
      if (sock.authState.creds.registered) {
        setTimeout(startBot, 3000);
      } else {
        console.log("Code enter panna wait pannudhu...");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || "";
    if (text.toLowerCase() === "ping") {
      await sock.sendMessage(msg.key.remoteJid, { text: "Pong! SAIMON X HACK Online 🔥" });
    }
  });
}

startBot();
