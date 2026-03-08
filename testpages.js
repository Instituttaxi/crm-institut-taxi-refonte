import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const PDFDoc = require('./node_modules/pdfkit');
const chunks = [];
const doc = new PDFDoc({ size: 'A4', margin: 0, bufferPages: true, autoFirstPage: true });
doc.on('data', c => chunks.push(c));
doc.on('end', () => {
  const buf = Buffer.concat(chunks);
  const str = buf.toString('binary');
  const pages = (str.match(/\/Type \/Page[^s]/g) || []).length;
  console.log('Pages:', pages);
});
// header
doc.rect(0, 0, 595, 100).fill('#1a2744');
doc.fillColor('#fff').fontSize(12).font('Helvetica-Bold').text('Institut Taxi', 50, 14, { lineBreak: false });
doc._y = 110;
// contenu
doc.fillColor('#333').fontSize(10).text('Contenu', 50, 120, { lineBreak: false });
// signature à y=680
doc.rect(50, 680, 220, 60).stroke('#ccc');
doc.rect(325, 680, 220, 60).stroke('#ccc');
// footer
const footerY = 842 - 55;
if (doc._y > footerY - 10) doc._y = footerY - 10;
doc.save();
doc.rect(0, footerY, 595, 55).fill('#1a2744');
doc.fillColor('#fff').fontSize(8).text('Institut Taxi', 50, footerY + 10, { width: 495, align: 'center', lineBreak: false });
doc.restore();
doc.end();
