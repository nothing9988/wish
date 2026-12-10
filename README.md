# Sunlit Memory Wall Birthday Website ✨📷

A mobile-first **React + TypeScript + Three.js (`@react-three/fiber`) + Framer Motion** birthday experience styled like a warm sunlit studio wall with taped Polaroids, 3D metallic foil confetti, and smooth mood transitions—ready to deploy automatically to **GitHub Pages**.

## ✨ Features
- **3-Second Countdown & 3D Foil Confetti Cannon**: Animated `3 → 2 → 1` countdown with rotating brushed-gold 3D rings, turning on warm overhead fairy lights and bursting 3D metallic foil confetti ribbons across the room.
- **Mood-Shifting Sunlit Memory Wall**: Background light shifts naturally across chapters (`opening` → `morning sunbeam` → `golden hour` → `sunset` → `evening fairy lights`) with dappled window leaf shadows and floating 3D dust motes.
- **Flicker-Free 4-Stage Polaroid Reveal**: Textured Polaroid frame moves into place → translucent masking/glue tape attaches across the top → dark film shutter smoothly clears to reveal the photo → handwritten caption and message appear below.

---

## 🛠️ Personalizing Name, Messages & Photos
Edit [`src/config/birthdayConfig.ts`](src/config/birthdayConfig.ts) to set `friendName`, `slides` text, `mood`, and photo paths under `public/assets/images/`.

## 🚀 Deploy Live on GitHub Pages
1. Push this repo to GitHub (`main` branch).
2. In your GitHub repo, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) automatically builds and publishes your live link on every push.
