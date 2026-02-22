import PDFDocument from 'pdfkit';
import fs from 'fs';
import QRCode from 'qrcode';

export async function generatePdfWithQr(metadata) {
  const outPath = `uploads/certificate-${Date.now()}.pdf`;
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  const stream = fs.createWriteStream(outPath);
  doc.pipe(stream);

  doc.fontSize(22).text('Certificate of Achievement', { align: 'center' });
  doc.moveDown(1.5);

  doc.fontSize(14).text(`This certifies that`, { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(20).text(`${metadata.name}`, { align: 'center', underline: true });
  doc.moveDown(0.5);
  doc.fontSize(14).text(`has successfully completed`, { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(16).text(`${metadata.course}`, { align: 'center' });
  doc.moveDown(1);

  doc.fontSize(12).text(`Grade: ${metadata.grade}`, { align: 'center' });
  doc.moveDown(2);

  const verifierUrl = `${process.env.VERIFIER_BASE_URL || 'http://localhost:3000'}/index.html?hash=${encodeURIComponent(metadata.docHash)}`;
  const qrDataUrl = await QRCode.toDataURL(verifierUrl, { margin: 1 });
  const qrImage = Buffer.from(qrDataUrl.split(',')[1], 'base64');
  doc.image(qrImage, doc.page.width / 2 - 60, doc.y, { width: 120 });

  doc.moveDown(6);
  doc.fontSize(10).text(
    `Issued by EduChain+ on ${new Date(metadata.issuedAt * 1000).toLocaleString()}`,
    { align: 'center' }
  );

  doc.end();
  await new Promise((resolve) => stream.on('finish', resolve));
  return outPath;
}
