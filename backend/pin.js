import pinataSDK from '@pinata/sdk';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

// ✅ Initialize Pinata SDK
const pinata = new pinataSDK({
  pinataApiKey: process.env.PINATA_KEY,
  pinataSecretApiKey: process.env.PINATA_SECRET,
});

// 📦 Upload file to IPFS
export async function pinFile(filePath) {
  const stream = fs.createReadStream(filePath);
  const result = await pinata.pinFileToIPFS(stream, {
    pinataMetadata: { name: 'EduChainPlus File Upload' },
  });
  return result; // { IpfsHash, PinSize, Timestamp }
}

// 🧾 Upload metadata JSON to IPFS
export async function pinJson(json) {
  const result = await pinata.pinJSONToIPFS(json, {
    pinataMetadata: { name: 'EduChainPlus Metadata' },
  });
  return result; // { IpfsHash, PinSize, Timestamp }
}
