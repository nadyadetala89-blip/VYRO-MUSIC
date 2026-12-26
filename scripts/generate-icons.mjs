import sharp from "sharp";

const source = "public/icon.svg";
for (const size of [180, 192, 512]) {
  await sharp(source).resize(size, size).png().toFile(`public/icon-${size}.png`);
}
console.log("Generated VYRO Music PWA icons.");
