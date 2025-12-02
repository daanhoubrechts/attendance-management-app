const QRCode = require("qrcode");
const { createCanvas, loadImage } = require("canvas");
const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

// Initialize Supabase client
const supabaseUrl = process.env.EXPO_PUBLIC_API_URL;
const supabaseServiceKey = process.env.EXPO_PUBLIC_API_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing Supabase environment variables");
  console.error(
    "Make sure EXPO_PUBLIC_API_URL and EXPO_PUBLIC_API_KEY are set in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function generateQRCodes() {
  try {
    const { data: classrooms, error } = await supabase
      .from("classrooms")
      .select("*")
      .order("name");

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    if (!classrooms || classrooms.length === 0) {
      console.log("No classrooms found in database");
      return;
    }

    const outputDir = path.join(process.cwd(), "qr-codes");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    for (const classroom of classrooms) {
      await generateQRCodeForClassroom(classroom, outputDir);
    }

    console.log("QR codes generated successfully");
  } catch (error) {
    console.error("Error generating QR codes:", error.message);
    process.exit(1);
  }
}

async function generateQRCodeForClassroom(classroom, outputDir) {
  try {
    const canvas = createCanvas(400, 400);
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const qrCodeDataUrl = await QRCode.toDataURL(classroom.qr_code, {
      width: 300,
      margin: 2,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    });

    const qrImage = await loadImage(qrCodeDataUrl);

    const qrX = (canvas.width - 300) / 2;
    const qrY = 20;
    ctx.drawImage(qrImage, qrX, qrY, 300, 300);

    ctx.fillStyle = "black";
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "center";
    ctx.fillText(classroom.name, canvas.width / 2, 360);

    const filename = `${classroom.name}.png`;
    const filepath = path.join(outputDir, filename);

    const buffer = canvas.toBuffer("image/png");
    fs.writeFileSync(filepath, buffer);
  } catch (error) {
    console.error(
      `Error generating QR code for ${classroom.name}:`,
      error.message
    );
  }
}

// Run the script
if (require.main === module) {
  generateQRCodes();
}

module.exports = { generateQRCodes };
