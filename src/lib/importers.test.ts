import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileToHtml, getExtension, textToHtml, titleFromFilename } from "./importers";

describe("getExtension", () => {
  it("lowercases and handles missing extensions", () => {
    expect(getExtension("Notes.MD")).toBe(".md");
    expect(getExtension("README")).toBe("");
  });
});

describe("textToHtml", () => {
  it("splits blank-line-separated text into paragraphs", () => {
    expect(textToHtml("one\n\ntwo")).toBe("<p>one</p><p>two</p>");
  });

  it("escapes HTML so uploaded text cannot inject markup", () => {
    expect(textToHtml("<script>alert(1)</script>")).toBe(
      "<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>"
    );
  });
});

describe("titleFromFilename", () => {
  it("strips the extension and falls back when empty", () => {
    expect(titleFromFilename("Q1 plan.docx")).toBe("Q1 plan");
    expect(titleFromFilename(".md")).toBe("Imported document");
  });
});

describe("fileToHtml", () => {
  it("converts markdown headings, bold and lists", async () => {
    const html = await fileToHtml("a.md", Buffer.from("# Title\n\n**bold**\n\n- item"));
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<li>item</li>");
  });

  it("converts a real .docx file preserving headings and bold", async () => {
    const buf = readFileSync(join(process.cwd(), "samples", "sample-import.docx"));
    const html = await fileToHtml("sample-import.docx", buf);
    expect(html).toContain("<h1>");
    expect(html).toContain("<strong>");
  });

  it("rejects unsupported file types", async () => {
    await expect(fileToHtml("x.pdf", Buffer.from("x"))).rejects.toThrow(/Unsupported/);
  });
});