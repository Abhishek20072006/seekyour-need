const fs = require("fs");
const JSZip = require("jszip");

async function docxText(file) {
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const xml = await zip.file("word/document.xml").async("string");
  const matches = [...xml.matchAll(/<w:t(?:[^>]*)>([^<]*)<\/w:t>/g)];
  fs.writeFileSync("docx-extraction.txt", matches.map((m) => m[1]).join(" ").replace(/\s+/g, " "));
}

async function pptText(file) {
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const slides = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b) => Number(a.match(/(\d+)/)[1])-Number(b.match(/(\d+)/)[1]));
  let out = `PPTX ${slides.length} slides\n`;
  for (const [i, name] of slides.entries()) {
    const xml = await zip.file(name).async("string");
    const text = [...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]).join(" | ");
    out += `${i+1}: ${text}\n`;
  }
  fs.writeFileSync("pptx-extraction.txt", out);
}

(async () => {
  await docxText("SeekYourNeed_Project_Synopsis.docx");
  await pptText("SeekYourNeed_Project_Presentation.pptx");
})();
