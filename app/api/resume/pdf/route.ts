import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export const runtime = "nodejs";

const PAGE_W = 612; // US Letter
const PAGE_H = 792;
const MARGIN = 54;
const PURPLE = rgb(0x7c / 255, 0x3a / 255, 0xed / 255);
const DARK = rgb(0.11, 0.11, 0.18);
const BODY = rgb(0.18, 0.18, 0.18);

export async function POST(req: NextRequest) {
  try {
    const { resumeText } = await req.json();
    if (!resumeText) return NextResponse.json({ error: "resumeText is required." }, { status: 400 });

    const pdfDoc = await PDFDocument.create();
    const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    let y = PAGE_H - MARGIN;
    const maxWidth = PAGE_W - MARGIN * 2;

    function newPageIfNeeded(lineHeight: number) {
      if (y - lineHeight < MARGIN) {
        page = pdfDoc.addPage([PAGE_W, PAGE_H]);
        y = PAGE_H - MARGIN;
      }
    }

    function wrapText(text: string, font: any, size: number): string[] {
      const words = text.split(" ");
      const lines: string[] = [];
      let current = "";
      for (const w of words) {
        const test = current ? `${current} ${w}` : w;
        if (font.widthOfTextAtSize(test, size) > maxWidth) {
          if (current) lines.push(current);
          current = w;
        } else {
          current = test;
        }
      }
      if (current) lines.push(current);
      return lines;
    }

    const lines = resumeText.trim().split("\n");
    let i = 0;

    // Name (first non-empty line)
    while (i < lines.length && !lines[i].trim()) i++;
    if (i < lines.length) {
      const name = lines[i].trim();
      const size = 20;
      const w = bold.widthOfTextAtSize(name, size);
      page.drawText(name, { x: (PAGE_W - w) / 2, y, size, font: bold, color: DARK });
      y -= size + 6;
      i++;
    }

    // Contact lines until a blank/uppercase section header
    const contact: string[] = [];
    while (i < lines.length && lines[i].trim() && lines[i].trim() !== lines[i].trim().toUpperCase()) {
      contact.push(lines[i].trim());
      i++;
    }
    if (contact.length) {
      const line = contact.join("  |  ");
      const size = 9;
      const w = regular.widthOfTextAtSize(line, size);
      page.drawText(line, { x: Math.max(MARGIN, (PAGE_W - w) / 2), y, size, font: regular, color: rgb(0.33, 0.33, 0.33) });
      y -= size + 10;
    }

    page.drawLine({ start: { x: MARGIN, y }, end: { x: PAGE_W - MARGIN, y }, thickness: 1.5, color: PURPLE });
    y -= 14;

    for (; i < lines.length; i++) {
      const raw = lines[i];
      const line = raw.trim();
      newPageIfNeeded(16);

      if (!line) {
        y -= 6;
      } else if (line === line.toUpperCase() && line.length > 2 && /[A-Z]/.test(line)) {
        y -= 6;
        newPageIfNeeded(20);
        page.drawText(line, { x: MARGIN, y, size: 11, font: bold, color: PURPLE });
        y -= 14;
        page.drawLine({ start: { x: MARGIN, y }, end: { x: PAGE_W - MARGIN, y }, thickness: 0.5, color: rgb(0.88, 0.83, 1) });
        y -= 10;
      } else if (/^[•\-*]/.test(line)) {
        const text = `•  ${line.replace(/^[•\-*]\s*/, "")}`;
        for (const wrapped of wrapText(text, regular, 9.5)) {
          newPageIfNeeded(14);
          page.drawText(wrapped, { x: MARGIN + 8, y, size: 9.5, font: regular, color: BODY });
          y -= 13;
        }
      } else if (line.includes("|")) {
        page.drawText(line, { x: MARGIN, y, size: 10, font: bold, color: DARK });
        y -= 13;
      } else {
        for (const wrapped of wrapText(line, regular, 9.5)) {
          newPageIfNeeded(14);
          page.drawText(wrapped, { x: MARGIN, y, size: 9.5, font: regular, color: BODY });
          y -= 13;
        }
      }
    }

    const bytes = await pdfDoc.save();
    return new NextResponse(Buffer.from(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=improved_resume.pdf",
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to generate PDF." }, { status: 500 });
  }
}
