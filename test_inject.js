const PDFDocument = require('pdfkit');
const { spawnSync } = require('child_process');
const { writeFileSync } = require('fs');

function makeDoc(injectAfterContent) {
  return new Promise((resolve) => {
    const chunks = [];
    const doc = new PDFDocument({ size: 'A4', margin: 0, bufferPages: true });
    doc.on('data', c => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    
    doc.font('Helvetica').fontSize(12).text('Page 1', 50, 50);
    
    if (injectAfterContent) {
      const range = doc.bufferedPageRange();
      for (let i = 0; i < range.count; i++) {
        doc.switchToPage(range.start + i);
        doc.save();
        doc.fillColor('white').fontSize(8).font('Helvetica')
          .text('Page ' + (i+1) + ' / ' + range.count, 50, 800, { lineBreak: false });
        doc.restore();
      }
    }
    
    doc.end();
  });
}

(async () => {
  for (const inject of [false, true]) {
    const buf = await makeDoc(inject);
    const f = '/tmp/test_inject_' + inject + '.pdf';
    writeFileSync(f, buf);
    const r = spawnSync('pdfinfo', [f], { encoding: 'utf8' });
    const m = r.stdout.match(/Pages:\s*(\d+)/);
    console.log('inject=' + inject + ': ' + (m ? m[1] : '?') + ' page(s)');
  }
})();
