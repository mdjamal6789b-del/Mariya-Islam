const fs = require("fs-extra");
const axios = require("axios");
const { loadImage, createCanvas } = require("canvas");

const TEMPLATE_SINGLE = "https://i.ibb.co/VYppLxcF/hack-template-single.jpg";
const TEMPLATE_MULTI = "https://i.ibb.co/HpqstvKZ/hack-template-multi.jpg";

module.exports = {
  config: {
    name: "hack",
    version: "5.0.0",
    author: "EryXenX",
    countDown: 5,
    role: 0,
    shortDescription: "Fake FB login screenshot",
    longDescription: "1 mention = save-login screenshot, 2-3 mentions = account list screenshot.",
    category: "fun",
    guide: {
      en: "{pn} @mention (1-3 jon)"
    }
  },

  onStart: async function ({ event, message, usersData }) {
    const outPath = __dirname + "/cache/hack_" + Date.now() + ".jpg";
    try {
      let ids = Object.keys(event.mentions || {});
      if (!ids.length) ids = [event.messageReply?.senderID || event.senderID];
      ids = ids.slice(0, 3);

      const users = [];
      for (const id of ids) {
        let name = null;
        try { name = await usersData.getName(id); } catch (_) {}
        if (!name) name = (event.mentions && event.mentions[id]) || "Facebook User";
        users.push({
          name: String(name).replace(/^@+/, ""),
          avatar: await fetchAvatar(id)
        });
      }

      const img = await makeHackImage(users);
      await fs.ensureDir(__dirname + "/cache");
      fs.writeFileSync(outPath, img);

      await message.reply({
        attachment: fs.createReadStream(outPath)
      });
    } catch (err) {
      console.error(err);
      message.reply("❌ Something went wrong!");
    } finally {
      setTimeout(() => {
        try { fs.unlinkSync(outPath); } catch (_) {}
      }, 60000).unref?.();
    }
  },

  makeHackImage
};

function drawStatusBar(ctx, width) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, 54);
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
  let h = now.getHours();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  const time = h + ":" + String(now.getMinutes()).padStart(2, "0") + " " + ampm;
  ctx.fillStyle = "#1c1e21";
  ctx.font = "bold 25px Arial";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(time, 30, 28);

  const battery = 15 + Math.floor(Math.random() * 81);
  ctx.font = "bold 23px Arial";
  ctx.textAlign = "right";
  ctx.fillText(battery + "%", width - 28, 28);
  const pctW = ctx.measureText(battery + "%").width;
  const bx = width - 28 - pctW - 58, by = 17;
  ctx.strokeStyle = "#1c1e21";
  ctx.lineWidth = 2;
  rr(ctx, bx, by, 46, 22, 6);
  ctx.stroke();
  ctx.fillStyle = battery <= 20 ? "#e41e3f" : "#1c1e21";
  ctx.fillRect(bx + 3, by + 3, 40 * battery / 100, 16);
  ctx.fillStyle = "#1c1e21";
  ctx.fillRect(bx + 48, by + 6, 4, 10);

  ctx.strokeStyle = "#1c1e21";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  [22, 15, 8].forEach((r) => {
    ctx.beginPath();
    ctx.arc(bx - 78, 35, r, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
  });
  ctx.fillStyle = "#1c1e21";
  ctx.beginPath();
  ctx.arc(bx - 78, 35, 3.5, 0, Math.PI * 2);
  ctx.fill();
  const sx = bx - 52;
  for (let i = 0; i < 4; i++) {
    const bh = 6 + i * 5;
    ctx.fillRect(sx + i * 12, 39 - bh, 8, bh);
  }
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawAvatar(ctx, img, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  if (img) ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
  else {
    ctx.fillStyle = "#ccd0d5";
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.restore();
}

async function loadTemplate(multi) {
  const url = multi ? TEMPLATE_MULTI : TEMPLATE_SINGLE;
  const cachePath =
    __dirname + "/cache/" +
    (multi ? "hack_template_multi.jpg" : "hack_template_single.jpg");
  try {
    if (fs.existsSync(cachePath)) return await loadImage(cachePath);
  } catch (_) {}
  const res = await axios.get(url, {
    responseType: "arraybuffer",
    timeout: 20000
  });
  const buf = Buffer.from(res.data);
  try {
    await fs.ensureDir(__dirname + "/cache");
    fs.writeFileSync(cachePath, buf);
  } catch (_) {}
  return await loadImage(buf);
}

async function makeHackImage(users) {
  const multi = users.length > 1;
  const tpl = await loadTemplate(multi);
  const canvas = createCanvas(tpl.width, tpl.height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(tpl, 0, 0);
  drawStatusBar(ctx, tpl.width);

  if (!multi) {
    const u = users[0];
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(140, 530, 520, 60);
    drawAvatar(ctx, u.avatar, 90, 559, 37);
    ctx.fillStyle = "#1877f2";
    ctx.beginPath();
    ctx.arc(116, 586, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";
    ctx.fillText("f", 116, 592);
    ctx.textAlign = "left";
    ctx.fillStyle = "#1c1e21";
    ctx.font = "30px Arial";
    ctx.fillText(u.name.slice(0, 28), 145, 570);
  } else {
    const rows = [{ cy: 564 }, { cy: 731 }, { cy: 897 }];
    rows.forEach((row, i) => {
      const u = users[i];
      if (!u) {
        ctx.fillStyle = "#ffffff";
        rr(ctx, 28, row.cy - 72, 664, 144, 18);
        ctx.fill();
        return;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(172, row.cy - 32, 460, 64);
      drawAvatar(ctx, u.avatar, 107, row.cy, 51);
      ctx.fillStyle = "#1c1e21";
      ctx.font = "30px Arial";
      ctx.fillText(u.name.slice(0, 26), 178, row.cy + 11);
    });
  }

  return canvas.toBuffer("image/jpeg", { quality: 0.92 });
}

async function fetchAvatar(id) {
  try {
    const res = await axios.get(
      "https://graph.facebook.com/" + id +
        "/picture?width=720&height=720&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662",
      { responseType: "arraybuffer", timeout: 15000 }
    );
    return await loadImage(Buffer.from(res.data));
  } catch (_) {
    return null;
  }
}
