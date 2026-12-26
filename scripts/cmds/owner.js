"use strict";

const fs = require("fs-extra");
const axios = require("axios");
const path = require("path");

module.exports = {
  config: {
    name: "owner",
    version: "2.0.0",
    author: "Sumon",
    role: 0,
    shortDescription: "Owner information with image",
    category: "Information",
    guide: {
      en: "{pn}"
    }
  },

  onStart: async function ({ api, event }) {
    const ownerText = 
`╭─ 👑 Oᴡɴᴇʀ Iɴғᴏ 👑 ─╮
│ 👤 Nᴀᴍᴇ       : Jannat
│ 🧸 Nɪᴄᴋ       : Jannat
│ 🎂 Aɢᴇ        : 18+
│ 💘 Rᴇʟᴀᴛɪᴏɴ   : Mingle
│ 🎓 Pʀᴏғᴇssɪᴏɴ : Sᴛᴜᴅᴇɴᴛ
│ 📚 Eᴅᴜᴄᴀᴛɪᴏɴ  : Iɴᴛᴇʀ 1sᴛ Yᴇᴀʀ
│ 🏡 Lᴏᴄᴀᴛɪᴏɴ   : Chattogram - Bohoddarhat
├─ 🔗 Cᴏɴᴛᴀᴄᴛ ─╮
│ 📘 Facebook  : fb.com/Pretty Blassoom bbz
│ 💬 Messenger : m.me/61596080491412
│ 📞 WhatsApp  : Whatsapp chalai na-!
╰────────────────────╯`;

    const cacheDir = path.join(__dirname, "cache");
    const imgPath = path.join(cacheDir, `owner_${Date.now()}.jpg`);

    try {
      await fs.ensureDir(cacheDir);

      const imgLink = "https://files.catbox.moe/w2s9fr.jpg";

      const response = await axios.get(imgLink, {
        responseType: "stream",
        timeout: 15000
      });

      const writer = fs.createWriteStream(imgPath);

      response.data.pipe(writer);

      await new Promise((resolve, reject) => {
        writer.on("finish", resolve);
        writer.on("error", reject);
        response.data.on("error", reject);
      });

      api.sendMessage(
        {
          body: ownerText,
          attachment: fs.createReadStream(imgPath)
        },
        event.threadID,
        async (err) => {
          await fs.remove(imgPath).catch(() => {});

          if (err) {
            console.error("Owner message error:", err);
          }
        },
        event.messageID
      );

    } catch (error) {
      console.error("Owner command error:", error);

      api.sendMessage(
        ownerText,
        event.threadID,
        event.messageID
      );

      await fs.remove(imgPath).catch(() => {});
    }
  }
};
