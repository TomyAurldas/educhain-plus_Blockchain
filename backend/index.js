import dotenv from "dotenv";
import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs";
import { ethers } from "ethers";
import { pinFile, pinJson } from "./pin.js";
import { generatePdfWithQr } from "./pdfHelper.js";

dotenv.config();

const upload = multer({ dest: "uploads/" });
const app = express();
app.use(cors());
app.use(express.json());

// 🧩 Blockchain setup
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const contractAbi = ["function issueCertificate(bytes32,string) external"];
const contract = new ethers.Contract(process.env.CONTRACT_ADDR, contractAbi, wallet);

// 🪶 Upload + Issue certificate
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const { name, course, grade } = req.body;
    const filePath = req.file.path;

    console.log(`📄 Received file: ${req.file.originalname}`);
    console.log(`👤 Student: ${name}, Course: ${course}, Grade: ${grade}`);

    // 1️⃣ Upload original file to IPFS
    const fileRes = await pinFile(filePath);
    console.log(`✅ File uploaded to IPFS: ${fileRes.IpfsHash}`);

    const fileBytes = fs.readFileSync(filePath);
    const docHash = ethers.keccak256(fileBytes);
    console.log(`🔐 Generated document hash: ${docHash}`);

    // 2️⃣ Generate PDF with embedded QR
    const pdfPath = await generatePdfWithQr({
      name,
      course,
      grade,
      docHash,
    });

    // 3️⃣ Upload generated PDF to IPFS
    const pdfRes = await pinFile(pdfPath);
    console.log(`📄 PDF uploaded to IPFS: ${pdfRes.IpfsHash}`);

    // 4️⃣ Create metadata JSON (includes pdfCid + docCid)
    const metadata = {
      name,
      course,
      grade,
      issuedBy: "EduChain+",
      issuedAt: Math.floor(Date.now() / 1000),
      docCid: fileRes.IpfsHash,   // Original document
      docHash,
      pdfCid: pdfRes.IpfsHash,    // Added for verifier download
    };

    // 5️⃣ Upload metadata JSON to IPFS
    const metaRes = await pinJson(metadata);
    console.log(`🧾 Metadata uploaded to IPFS: ${metaRes.IpfsHash}`);

    // 6️⃣ Issue certificate on blockchain (store metadata CID)
    console.log("⛓️  Sending blockchain transaction...");
    const tx = await contract.issueCertificate(docHash, metaRes.IpfsHash);
    await tx.wait();
    console.log(`✅ Certificate recorded on blockchain. Tx: ${tx.hash}`);

    // 🧹 Clean up temporary files safely
    try {
      fs.unlinkSync(filePath);
      fs.unlinkSync(pdfPath);
    } catch (cleanupErr) {
      console.warn("⚠️ Cleanup warning:", cleanupErr.message);
    }

    // 7️⃣ Return response
    res.json({
      message: "✅ Certificate Issued Successfully!",
      metadataCid: metaRes.IpfsHash,
      fileCid: fileRes.IpfsHash,
      pdfCid: pdfRes.IpfsHash,
      docHash,
      tx: tx.hash,
    });

  } catch (err) {
    console.error("❌ Error issuing certificate:", err);
    res.status(500).send("Certificate issuance failed: " + err.message);
  }
});

// 🚀 Start backend server
app.listen(process.env.PORT || 3001, () =>
  console.log(`✅ EduChain+ Backend running on port ${process.env.PORT || 3001}`)
);
