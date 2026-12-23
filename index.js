import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys'
import pino from 'pino'
import qrcode from 'qrcode-terminal'

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('session')
  
  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false
  })

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update
    if (qr) {
      console.log('QR code scan pannu:')
      qrcode.generate(qr, { small: true })
    }
    if (connection === 'open') {
      console.log('ꜱᴀɪᴍᴏɴ-𝐗-ʜᴀᴄᴋ Bot Connect Aayiduchu!')
    }
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      if (shouldReconnect) startBot()
    }
  })

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return
    
    const from = msg.key.remoteJid
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || ''
    const command = text.toLowerCase().trim()

    if (command === 'hi' || command === '.hi') {
      await sock.sendMessage(from, { text: 'Hi da! Naan ꜱᴀɪᴍᴏɴ-𝐗-ʜᴀᴄᴋ Bot 🤖\n\n.menu nu type pannu' })
    }
    if (command === '.menu') {
      await sock.sendMessage(from, { text: '╭─「 ꜱᴀɪᴍᴏɴ-𝐗-ʜᴀᴄᴋ 」\n│ .hi\n│ .menu\n│ .ping\n│ .owner\n╰────────────' })
    }
    if (command === '.ping') {
      await sock.sendMessage(from, { text: 'Pong! Bot work aagudhu ⚡' })
    }
    if (command === '.owner') {
      await sock.sendMessage(from, { text: 'Owner: SAIMON X HACK' })
    }
  })
}

startBot()
