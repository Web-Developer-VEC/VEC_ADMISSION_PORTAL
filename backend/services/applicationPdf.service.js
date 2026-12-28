const path = require("path");
const fs = require("fs");
const PDFDocument = require("pdfkit");

const ASSETS_DIR = path.join(__dirname, "..", "assets");

const LOGO_FILES = {
  vec: path.join(ASSETS_DIR, "VEC_Logo.png"),
  naac: path.join(ASSETS_DIR, "NAAC.png"),
  nba: path.join(ASSETS_DIR, "NBA.png"),
  iso: path.join(ASSETS_DIR, "ISO.png"),
};

// A4 dimensions in points (72 pt = 1 inch)
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 28;
const MARGIN_TOP = 26;
const MARGIN_BOTTOM = 24;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2; // 539.28 pt
const MAX_Y = PAGE_HEIGHT - MARGIN_BOTTOM;

const BORDER_COLOR = "#222222";
const LINE_WIDTH = 0.6;
const TEXT_COLOR = "#111111";
const MUTED_COLOR = "#555555";
const BRAND_MAROON = "#7A1E12";

const FONT_REGULAR = "Helvetica";
const FONT_BOLD = "Helvetica-Bold";
const FONT_SERIF_BOLD = "Times-Bold";
const FONT_SERIF_ITALIC = "Times-Italic";

const BASE_FONT_SIZE = 7.6;
const HEADER_FONT_SIZE = 8.4;
const SUBHEADER_FONT_SIZE = 7.9;
const PAD_X = 4.5;
const PAD_Y = 3.5;

const cleanText = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).trim();
};

const upperText = (value) => cleanText(value).toUpperCase();

const formatDate = (value) => {
  const raw = cleanText(value);
  if (!raw) return "";

  // Match YYYY-MM-DD (optionally followed by ISO time)
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  }

  // Already DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) {
    return raw;
  }

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, "0");
    const mm = String(parsed.getMonth() + 1).padStart(2, "0");
    const yyyy = parsed.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  return raw;
};

const formatYesNo = (value) => {
  if (value === true) return "YES";
  if (value === false) return "NO";
  const normalized = cleanText(value).toLowerCase();
  if (normalized === "yes" || normalized === "true" || normalized === "1") return "YES";
  if (normalized === "no" || normalized === "false" || normalized === "0") return "NO";
  return upperText(value);
};

const formatDocUploaded = (fileValue) => {
  if (!fileValue) return "NO";
  if (typeof fileValue === "string") return fileValue.trim() !== "" ? "YES" : "NO";
  if (typeof fileValue === "object") return "YES";
  return "NO";
};

const formatQualification = (value) => {
  const normalized = cleanText(value).toUpperCase();
  if (!normalized) return "";
  if (normalized === "HSC" || normalized === "XII" || normalized === "12TH") {
    return "CLASS XII/HSC";
  }
  return normalized;
};

const computeColWidths = (fractions) => {
  const total = fractions.reduce((sum, f) => sum + f, 0);
  return fractions.map((f) => (f / total) * CONTENT_WIDTH);
};

const createTableHelper = (doc) => {
  let y = MARGIN_TOP;

  const ensureSpace = (neededHeight) => {
    if (y + neededHeight > MAX_Y) {
      doc.addPage({ size: "A4", margin: 0 });
      y = MARGIN_TOP;
    }
  };

  /**
   * Draws a single row of bordered cells with automatic word wrapping and
   * vertical centering.
   *
   * Each cell: {
   *   text: string,
   *   width: number,
   *   bold?: boolean,
   *   align?: 'left' | 'center' | 'right',
   *   fontSize?: number,
   *   color?: string,
   *   padX?: number,
   *   padY?: number,
   * }
   */
  const drawRow = (cells, options = {}) => {
    const {
      minHeight = 19,
      fontSize = BASE_FONT_SIZE,
      padX = PAD_X,
      padY = PAD_Y,
      bgColor = null,
      valign = "center",
    } = options;

    let maxContentHeight = 0;
    const measured = cells.map((cell) => {
      const text = cell.text !== undefined && cell.text !== null ? String(cell.text) : "";
      const fSize = cell.fontSize || fontSize;
      const font = cell.bold ? FONT_BOLD : FONT_REGULAR;
      const cPadX = cell.padX !== undefined ? cell.padX : padX;
      const cPadY = cell.padY !== undefined ? cell.padY : padY;
      const textWidth = Math.max(4, cell.width - cPadX * 2);

      doc.font(font).fontSize(fSize);
      const textHeight = text
        ? doc.heightOfString(text, { width: textWidth, align: cell.align || "left", lineGap: 1 })
        : fSize;

      const totalHeight = textHeight + cPadY * 2;
      if (totalHeight > maxContentHeight) {
        maxContentHeight = totalHeight;
      }

      return { ...cell, text, font, fSize, cPadX, cPadY, textWidth, textHeight };
    });

    const rowHeight = Math.max(minHeight, maxContentHeight);
    ensureSpace(rowHeight);

    let x = MARGIN_X;
    for (const cell of measured) {
      if (bgColor || cell.bgColor) {
        doc
          .save()
          .rect(x, y, cell.width, rowHeight)
          .fill(cell.bgColor || bgColor)
          .restore();
      }

      doc
        .lineWidth(LINE_WIDTH)
        .strokeColor(BORDER_COLOR)
        .rect(x, y, cell.width, rowHeight)
        .stroke();

      if (cell.text) {
        let textY;
        if (valign === "top") {
          textY = y + cell.cPadY;
        } else {
          textY = y + (rowHeight - cell.textHeight) / 2;
        }

        doc
          .font(cell.font)
          .fontSize(cell.fSize)
          .fillColor(cell.color || TEXT_COLOR)
          .text(cell.text, x + cell.cPadX, textY, {
            width: cell.textWidth,
            align: cell.align || "left",
            lineGap: 1,
          });
      }

      x += cell.width;
    }

    y += rowHeight;
    return rowHeight;
  };

  const drawBanner = (title, options = {}) => {
    const {
      align = "center",
      fontSize = HEADER_FONT_SIZE,
      minHeight = 16.5,
      padY = 2.5,
      bgColor = null,
    } = options;

    return drawRow(
      [
        {
          text: title,
          width: CONTENT_WIDTH,
          bold: true,
          align,
          fontSize,
          padY,
        },
      ],
      { minHeight, padY, bgColor }
    );
  };

  const drawSubBanner = (title) =>
    drawBanner(title, {
      align: "left",
      fontSize: SUBHEADER_FONT_SIZE,
      minHeight: 15.5,
      padY: 2.5,
    });

  const gap = (pts) => {
    y += pts;
  };

  const getY = () => y;
  const setY = (nextY) => {
    y = nextY;
  };

  return { drawRow, drawBanner, drawSubBanner, ensureSpace, gap, getY, setY };
};

const drawHeader = (doc, table, applicationNo) => {
  const startY = MARGIN_TOP;
  const logoH = 38;

  // Group positioned slightly left-of-center to leave space for the photograph box
  let cursorX = MARGIN_X + 74;

  if (fs.existsSync(LOGO_FILES.vec)) {
    doc.image(LOGO_FILES.vec, cursorX, startY, { height: logoH });
    cursorX += logoH + 5;
  }

  // College title block
  const titleW = 104;
  doc
    .font(FONT_SERIF_BOLD)
    .fontSize(14.5)
    .fillColor(BRAND_MAROON)
    .text("VELAMMAL", cursorX, startY + 5, { width: titleW, align: "center", lineBreak: false });

  doc
    .font(FONT_SERIF_BOLD)
    .fontSize(7.1)
    .fillColor(BRAND_MAROON)
    .text("ENGINEERING COLLEGE", cursorX, startY + 20, { width: titleW, align: "center", lineBreak: false });

  doc
    .font(FONT_SERIF_ITALIC)
    .fontSize(5.7)
    .fillColor(BRAND_MAROON)
    .text("The Wheel of Knowledge rolls on!", cursorX, startY + 29, {
      width: titleW,
      align: "center",
      lineBreak: false,
    });

  cursorX += titleW + 6;

  // Accreditation logos: NAAC, NBA, ISO
  if (fs.existsSync(LOGO_FILES.naac)) {
    doc.image(LOGO_FILES.naac, cursorX, startY, { height: 37 });
    cursorX += 44;
  }
  if (fs.existsSync(LOGO_FILES.nba)) {
    doc.image(LOGO_FILES.nba, cursorX, startY, { height: 37 });
    cursorX += 36;
  }
  if (fs.existsSync(LOGO_FILES.iso)) {
    doc.image(LOGO_FILES.iso, cursorX, startY, { height: 37 });
  }

  // Top-right passport photograph note
  const photoBoxW = 92;
  const photoBoxX = PAGE_WIDTH - MARGIN_X - photoBoxW - 6;
  doc
    .font(FONT_REGULAR)
    .fontSize(6.6)
    .fillColor(MUTED_COLOR)
    .text("Paste Your Recent\nPassport Size\nPhotograph\nHere", photoBoxX, startY + 6, {
      width: photoBoxW,
      align: "center",
      lineGap: 1.5,
    });

  // Form Title + Application Number
  const titleTopY = startY + 49;
  doc
    .font(FONT_BOLD)
    .fontSize(10.5)
    .fillColor(TEXT_COLOR)
    .text("Application Form", MARGIN_X, titleTopY, { width: CONTENT_WIDTH, align: "center" });

  doc
    .font(FONT_BOLD)
    .fontSize(10)
    .fillColor(TEXT_COLOR)
    .text(`Application no: ${cleanText(applicationNo) || "-"}`, MARGIN_X, titleTopY + 13, {
      width: CONTENT_WIDTH,
      align: "center",
    });

  table.setY(titleTopY + 31);
};

const buildPdfData = (application = {}) => {
  const personal = application.personalDetails || {};
  const basic = personal.basicInfo || {};
  const father = personal.father || {};
  const mother = personal.mother || {};
  const guardian = personal.guardian || {};
  const address = personal.address || {};
  const corr = address.correspondence || {};
  const sameAddress = Boolean(address.sameAddress);
  const perm = sameAddress ? corr : address.permanent || {};

  const academics = application.academics || {};
  const tenth = academics.tenth || {};
  const twelfth = academics.twelfth || {};
  const diploma = academics.diploma || {};
  const graduation = academics.graduation || {};

  const preferences = application.preferences || {};
  const cutoffDetails = preferences.cutoffDetails || {};
  const entranceExams = Array.isArray(preferences.entranceExams) ? preferences.entranceExams : [];

  const docs = application.docs || {};
  const files = docs.files || {};
  const declaration = docs.declaration || {};

  const familyIncome = upperText(guardian.familyIncome);
  const applicantFullName =
    upperText(declaration.applicantName) ||
    upperText([basic.firstName, basic.lastName].filter(Boolean).join(" "));
  const parentName =
    upperText(declaration.parentName) || upperText(father.name) || upperText(mother.name);

  return {
    applicationNo: cleanText(application.applicationNo),
    basicDetails: {
      program: upperText(preferences.program),
      preference1: upperText(preferences.preference1),
      preference2:
        upperText(preferences.preference2) === "NONE" ? "" : upperText(preferences.preference2),
      preference3:
        upperText(preferences.preference3) === "NONE" ? "" : upperText(preferences.preference3),
      lateralEntry: formatYesNo(preferences.lateralEntry),
      collegeName: upperText(preferences.collegeName),
      twelfthBoard: upperText(twelfth.board),
      cutoff: upperText(cutoffDetails.cutoff),
    },
    personal: {
      title: upperText(basic.title),
      firstName: upperText(basic.firstName),
      lastName: upperText(basic.lastName),
      email: upperText(basic.email),
      mobile: upperText(basic.mobile),
      alternateMobile: upperText(basic.alternateMobile),
      gender: upperText(basic.gender),
      dob: formatDate(basic.dob),
      bloodGroup: upperText(basic.bloodGroup),
      religion: upperText(basic.religion),
      nationality: upperText(basic.nationality),
      category: upperText(basic.category),
      aadhaar: upperText(basic.aadhaar),
      pan: upperText(basic.pan),
    },
    father: {
      title: upperText(father.title),
      name: upperText(father.name),
      mobile: upperText(father.mobile),
      email: upperText(father.email),
      occupation: upperText(father.occupation),
      familyIncome: upperText(father.familyIncome) || familyIncome,
    },
    mother: {
      title: upperText(mother.title),
      name: upperText(mother.name),
      mobile: upperText(mother.mobile),
      email: upperText(mother.email),
      occupation: upperText(mother.occupation),
      familyIncome: upperText(mother.familyIncome) || familyIncome,
    },
    guardian: {
      title: upperText(guardian.title),
      name: upperText(guardian.name),
      mobile: upperText(guardian.mobile),
      email: upperText(guardian.email),
      occupation: upperText(guardian.occupation),
      relationship: upperText(guardian.relationship),
      familyIncome,
    },
    correspondence: {
      country: upperText(corr.country),
      state: upperText(corr.state),
      district: upperText(corr.district),
      city: upperText(corr.city),
      address1: upperText(corr.address1),
      address2: upperText(corr.address2),
      pincode: upperText(corr.pincode),
      sameAddress: address.sameAddress === undefined ? "" : formatYesNo(address.sameAddress),
    },
    permanent: {
      country: upperText(perm.country),
      state: upperText(perm.state),
      district: upperText(perm.district),
      city: upperText(perm.city),
      address1: upperText(perm.address1),
      address2: upperText(perm.address2),
      pincode: upperText(perm.pincode),
    },
    academics: {
      qualification: formatQualification(academics.qualification),
      tenth: {
        school: upperText(tenth.school),
        board: upperText(tenth.board),
        year: upperText(tenth.year),
        scheme: upperText(tenth.scheme),
        marks: upperText(tenth.marks),
      },
      twelfth: {
        school: upperText(twelfth.school),
        board: upperText(twelfth.board),
        year: upperText(twelfth.year),
        status: upperText(twelfth.status),
        scheme: upperText(twelfth.scheme),
        marks: upperText(twelfth.marks),
      },
      diploma: {
        institute: upperText(diploma.institute),
        board: upperText(diploma.board),
        year: upperText(diploma.year),
        status: upperText(diploma.status),
        scheme: upperText(diploma.scheme),
        marks: upperText(diploma.marks),
      },
      graduation: {
        university: upperText(graduation.university),
        degree: upperText(graduation.degree),
        year: upperText(graduation.year),
        status: upperText(graduation.status),
        scheme: upperText(graduation.scheme),
        marks: upperText(graduation.marks),
      },
    },
    entrance: {
      given: formatYesNo(preferences.entranceGiven),
      exams: entranceExams.map((exam) => ({
        name: upperText(exam?.name),
        year: upperText(exam?.year),
        percentile: upperText(exam?.percentile),
        rank: upperText(exam?.rank),
      })),
    },
    uploads: {
      aadhaarCard: formatDocUploaded(files.aadhaarCard),
      tenthMarksheet: formatDocUploaded(files.tenthMarksheet),
      twelfthMarksheet: formatDocUploaded(files.twelfthMarksheet),
      graduationMarksheet: formatDocUploaded(files.graduationMarksheet),
      diplomaMarksheet: formatDocUploaded(files.diplomaMarksheet),
      entranceScorecard: formatDocUploaded(files.entranceScorecard),
      experienceCertificates: formatDocUploaded(files.experienceCertificates),
    },
    declaration: {
      accepted: Boolean(declaration.accepted),
      applicantName: applicantFullName,
      parentName,
      date: formatDate(declaration.date),
      place: upperText(declaration.place),
    },
  };
};

const drawPage1 = (doc, table, d) => {
  drawHeader(doc, table, d.applicationNo);

  const p1PadY = 2.6;

  // --- BASIC DETAILS ---
  table.drawBanner("Basic Details", { minHeight: 15.5, padY: 2 });
  table.drawSubBanner("Program Details");

  const basicCols = computeColWidths([16.0, 12.0, 20.0, 22.8, 17.0, 12.2]);
  table.drawRow(
    [
      { text: "Program", width: basicCols[0], bold: true },
      { text: d.basicDetails.program, width: basicCols[1] },
      { text: "Course Preference 1", width: basicCols[2], bold: true },
      { text: d.basicDetails.preference1, width: basicCols[3] },
      { text: "Course Preference 2", width: basicCols[4], bold: true },
      { text: d.basicDetails.preference2, width: basicCols[5] },
    ],
    { minHeight: 24, padY: p1PadY }
  );

  table.drawRow(
    [
      { text: "Course Preference 3", width: basicCols[0], bold: true },
      { text: d.basicDetails.preference3, width: basicCols[1] },
      { text: "Have you appeared for Lateral\nEntry?", width: basicCols[2], bold: true },
      { text: d.basicDetails.lateralEntry, width: basicCols[3] },
      { text: "College Name", width: basicCols[4], bold: true },
      { text: d.basicDetails.collegeName, width: basicCols[5] },
    ],
    { minHeight: 22, padY: p1PadY }
  );

  table.drawSubBanner("Cut off Marks");

  const cutoffCols = computeColWidths([28.0, 25.0, 17.5, 29.5]);
  table.drawRow(
    [
      { text: "12th board", width: cutoffCols[0], bold: true },
      { text: d.basicDetails.twelfthBoard, width: cutoffCols[1] },
      { text: "Total Cut off Mark", width: cutoffCols[2], bold: true },
      { text: d.basicDetails.cutoff, width: cutoffCols[3] },
    ],
    { minHeight: 22, padY: p1PadY }
  );

  // Spacer matching reference layout between Basic Details and Personal Details
  table.gap(10);

  // --- PERSONAL DETAILS ---
  table.drawBanner("Personal Details", { minHeight: 15.5, padY: 2 });

  const pCols = computeColWidths([13.2, 26.2, 16.5, 16.0, 14.3, 13.8]);
  const pRow = (pairs, minHeight = 16.5) => {
    const cells = [];
    for (let i = 0; i < 3; i++) {
      const [label, value] = pairs[i] || ["", ""];
      cells.push({ text: label, width: pCols[i * 2], bold: true });
      cells.push({ text: value, width: pCols[i * 2 + 1], bold: false });
    }
    table.drawRow(cells, { minHeight, padY: p1PadY });
  };

  pRow([
    ["Title", d.personal.title],
    ["First Name", d.personal.firstName],
    ["Last Name", d.personal.lastName],
  ]);

  pRow(
    [
      ["Email Address", d.personal.email],
      ["Mobile Number", d.personal.mobile],
      ["Alternate Mobile\nNumber", d.personal.alternateMobile],
    ],
    22
  );

  pRow([
    ["Gender", d.personal.gender],
    ["Date Of Birth", d.personal.dob],
    ["Blood Group", d.personal.bloodGroup],
  ]);

  // Religion & Nationality row (third column pair spans empty)
  table.drawRow(
    [
      { text: "Religion", width: pCols[0], bold: true },
      { text: d.personal.religion, width: pCols[1] },
      { text: "Nationality", width: pCols[2], bold: true },
      { text: d.personal.nationality, width: pCols[3] + pCols[4] + pCols[5] },
    ],
    { minHeight: 16.5, padY: p1PadY }
  );

  pRow([
    ["Category", d.personal.category],
    ["Aadhaar Number", d.personal.aadhaar],
    ["Pan Card Number", d.personal.pan],
  ]);

  // --- PARENT'S DETAILS ---
  table.drawBanner("Parent's Details", { minHeight: 15.5, padY: 2 });

  const parCols = computeColWidths([13.2, 26.2, 16.5, 16.0, 14.3, 13.8]);
  const parRow = (pairs, minHeight = 20.5) => {
    const cells = [];
    for (let i = 0; i < 3; i++) {
      const [label, value] = pairs[i] || ["", ""];
      cells.push({ text: label, width: parCols[i * 2], bold: true });
      cells.push({ text: value, width: parCols[i * 2 + 1], bold: false });
    }
    table.drawRow(cells, { minHeight, padY: p1PadY });
  };

  table.drawSubBanner("Father's Details");
  parRow([
    ["Father's Title", d.father.title],
    ["Father's Name", d.father.name],
    ["Father's Mobile\nNumber", d.father.mobile],
  ]);
  parRow([
    ["Father's Email\nAddress", d.father.email],
    ["Father's Occupation", d.father.occupation],
    ["Family Annual\nIncome", d.father.familyIncome],
  ]);

  table.drawSubBanner("Mother's Details");
  parRow([
    ["Mother's Title", d.mother.title],
    ["Mother's Name", d.mother.name],
    ["Mother's Mobile\nNumber", d.mother.mobile],
  ]);
  parRow([
    ["Mother's Email\nAddress", d.mother.email],
    ["Mother's Occupation", d.mother.occupation],
    ["Family Annual\nIncome", d.mother.familyIncome],
  ]);

  table.drawSubBanner("Guardian's Details");
  parRow([
    ["Guardian's\nTitle", d.guardian.title],
    ["Guardian's Name", d.guardian.name],
    ["Guardian's\nMobile Number", d.guardian.mobile],
  ]);
  parRow([
    ["Guardian's\nEmail Address", d.guardian.email],
    ["Guardian's\nOccupation", d.guardian.occupation],
    ["Relationship with\nthe Student", d.guardian.relationship],
  ]);
  table.drawRow(
    [
      { text: "Family Annual\nIncome", width: parCols[0], bold: true },
      { text: d.guardian.familyIncome, width: parCols[1] },
      { text: "", width: parCols[2] + parCols[3] + parCols[4] + parCols[5] },
    ],
    { minHeight: 20.5, padY: p1PadY }
  );

  // --- ADDRESS DETAILS ---
  table.drawBanner("Address Details", { minHeight: 15.5, padY: 2 });

  const aCols = computeColWidths([13.2, 26.2, 16.5, 16.0, 14.3, 13.8]);
  const aRow = (pairs, minHeight = 16.5) => {
    const cells = [];
    for (let i = 0; i < 3; i++) {
      const [label, value] = pairs[i] || ["", ""];
      cells.push({ text: label, width: aCols[i * 2], bold: true });
      cells.push({ text: value, width: aCols[i * 2 + 1], bold: false });
    }
    table.drawRow(cells, { minHeight, padY: p1PadY });
  };

  table.drawSubBanner("Address for Correspondence");
  aRow([
    ["Country", d.correspondence.country],
    ["State", d.correspondence.state],
    ["District", d.correspondence.district],
  ]);
  aRow([
    ["City", d.correspondence.city],
    ["Address Line 1", d.correspondence.address1],
    ["Address Line 2", d.correspondence.address2],
  ]);
  table.drawRow(
    [
      { text: "Pincode", width: aCols[0], bold: true },
      { text: d.correspondence.pincode, width: aCols[1] },
      {
        text: "Is Permanent\nAddress Same As\nAddress For\nCorrespondence?",
        width: aCols[2],
        bold: true,
      },
      { text: d.correspondence.sameAddress, width: aCols[3] },
      { text: "", width: aCols[4] + aCols[5] },
    ],
    { minHeight: 34, padY: p1PadY }
  );

  table.drawSubBanner("Permanent Address");
  aRow([
    ["Country", d.permanent.country],
    ["State", d.permanent.state],
    ["District", d.permanent.district],
  ]);
  aRow([
    ["City", d.permanent.city],
    ["Address Line 1", d.permanent.address1],
    ["Address Line 2", d.permanent.address2],
  ]);
  table.drawRow(
    [
      { text: "Pincode", width: aCols[0], bold: true },
      { text: d.permanent.pincode, width: aCols[1] + aCols[2] + aCols[3] + aCols[4] + aCols[5] },
    ],
    { minHeight: 16.5, padY: p1PadY }
  );
};

const drawPage2 = (doc, table, d) => {
  doc.addPage({ size: "A4", margin: 0 });
  table.setY(MARGIN_TOP);

  // --- ACADEMIC DETAILS / CLASS Xth/SSC ---
  table.drawBanner("Academic Details");
  table.drawSubBanner("Class Xth/SSC Details");

  const tenthCols = computeColWidths([12.0, 11.2, 35.0, 13.5, 13.8, 14.5]);
  table.drawRow(
    [
      { text: "", width: tenthCols[0] },
      { text: "School Name", width: tenthCols[1], bold: true, align: "center" },
      { text: "Board", width: tenthCols[2], bold: true, align: "center" },
      { text: "Year of Passing", width: tenthCols[3], bold: true, align: "center" },
      { text: "Marking Scheme", width: tenthCols[4], bold: true, align: "center" },
      { text: "Percentage/CGPA", width: tenthCols[5], bold: true, align: "center" },
    ],
    { minHeight: 18 }
  );
  table.drawRow(
    [
      { text: "Class Xth/SSC", width: tenthCols[0], bold: true },
      { text: d.academics.tenth.school, width: tenthCols[1] },
      { text: d.academics.tenth.board, width: tenthCols[2] },
      { text: d.academics.tenth.year, width: tenthCols[3] },
      { text: d.academics.tenth.scheme, width: tenthCols[4] },
      { text: d.academics.tenth.marks, width: tenthCols[5] },
    ],
    { minHeight: 19 }
  );

  table.gap(12);

  // --- AFTER Xth/SSC QUALIFICATION ---
  const qualCols = computeColWidths([49.0, 31.8, 19.2]);
  table.drawRow(
    [
      { text: "After Xth/SSC Qualification", width: qualCols[0], bold: true },
      { text: d.academics.qualification, width: qualCols[1] },
      { text: "", width: qualCols[2] },
    ],
    { minHeight: 18 }
  );
  table.drawBanner("Class XIIth/HSC Details");

  table.gap(12);

  // --- CLASS XIIth/HSC DETAILS ---
  const twelfthCols = computeColWidths([13.2, 11.4, 22.8, 12.6, 12.6, 12.6, 14.8]);
  table.drawRow(
    [
      { text: "", width: twelfthCols[0] },
      { text: "School Name", width: twelfthCols[1], bold: true, align: "center" },
      { text: "Board", width: twelfthCols[2], bold: true, align: "center" },
      { text: "Year of\nPassing", width: twelfthCols[3], bold: true, align: "center" },
      { text: "Result Status", width: twelfthCols[4], bold: true, align: "center" },
      { text: "Marking\nScheme", width: twelfthCols[5], bold: true, align: "center" },
      { text: "Percentage/CGPA", width: twelfthCols[6], bold: true, align: "center" },
    ],
    { minHeight: 26 }
  );
  table.drawRow(
    [
      { text: "Class XIIth/HSC", width: twelfthCols[0], bold: true },
      { text: d.academics.twelfth.school, width: twelfthCols[1] },
      { text: d.academics.twelfth.board, width: twelfthCols[2] },
      { text: d.academics.twelfth.year, width: twelfthCols[3] },
      { text: d.academics.twelfth.status, width: twelfthCols[4] },
      { text: d.academics.twelfth.scheme, width: twelfthCols[5] },
      { text: d.academics.twelfth.marks, width: twelfthCols[6] },
    ],
    { minHeight: 26 }
  );

  table.gap(16);

  // --- DIPLOMA DETAILS ---
  table.drawBanner("Diploma Details");
  const dipCols = computeColWidths([7.8, 13.6, 15.0, 15.8, 13.8, 15.2, 18.8]);
  table.drawRow(
    [
      { text: "", width: dipCols[0] },
      { text: "Institute Name", width: dipCols[1], bold: true, align: "center" },
      { text: "Board/University", width: dipCols[2], bold: true, align: "center" },
      { text: "Year of Passing", width: dipCols[3], bold: true, align: "center" },
      { text: "Result Status", width: dipCols[4], bold: true, align: "center" },
      { text: "Marking Scheme", width: dipCols[5], bold: true, align: "center" },
      { text: "Percentage/CGPA", width: dipCols[6], bold: true, align: "center" },
    ],
    { minHeight: 18 }
  );
  table.drawRow(
    [
      { text: "Diploma", width: dipCols[0], bold: true },
      { text: d.academics.diploma.institute, width: dipCols[1] },
      { text: d.academics.diploma.board, width: dipCols[2] },
      { text: d.academics.diploma.year, width: dipCols[3] },
      { text: d.academics.diploma.status, width: dipCols[4] },
      { text: d.academics.diploma.scheme, width: dipCols[5] },
      { text: d.academics.diploma.marks, width: dipCols[6] },
    ],
    { minHeight: 19 }
  );

  table.gap(16);

  // --- GRADUATION DETAILS ---
  table.drawBanner("Graduation Details");
  const gradCols = computeColWidths([6.0, 15.0, 15.0, 14.5, 13.5, 16.0, 20.0]);
  table.drawRow(
    [
      { text: "", width: gradCols[0] },
      { text: "University Name", width: gradCols[1], bold: true, align: "center" },
      { text: "Name of Degree", width: gradCols[2], bold: true, align: "center" },
      { text: "Year of Passing", width: gradCols[3], bold: true, align: "center" },
      { text: "Result Status", width: gradCols[4], bold: true, align: "center" },
      { text: "Marking Scheme", width: gradCols[5], bold: true, align: "center" },
      { text: "Percentage/CGPA", width: gradCols[6], bold: true, align: "center" },
    ],
    { minHeight: 18 }
  );
  table.drawRow(
    [
      { text: "UG", width: gradCols[0], bold: true },
      { text: d.academics.graduation.university, width: gradCols[1] },
      { text: d.academics.graduation.degree, width: gradCols[2] },
      { text: d.academics.graduation.year, width: gradCols[3] },
      { text: d.academics.graduation.status, width: gradCols[4] },
      { text: d.academics.graduation.scheme, width: gradCols[5] },
      { text: d.academics.graduation.marks, width: gradCols[6] },
    ],
    { minHeight: 19 }
  );

  table.gap(16);

  // --- ENTRANCE EXAMINATION DETAILS ---
  table.drawBanner("Entrance Examination Details");
  const entQCols = computeColWidths([60.0, 13.0, 27.0]);
  table.drawRow(
    [
      { text: "Have you given any Entrance Exam?", width: entQCols[0], bold: true },
      { text: d.entrance.given, width: entQCols[1] },
      { text: "", width: entQCols[2] },
    ],
    { minHeight: 18 }
  );
  table.drawBanner("Entrance Examination Details");

  table.gap(10);

  const entCols = computeColWidths([6.0, 27.4, 21.0, 25.8, 19.8]);
  table.drawRow(
    [
      { text: "", width: entCols[0] },
      { text: "Name of Examination", width: entCols[1], bold: true, align: "center" },
      { text: "Year of Passing", width: entCols[2], bold: true, align: "center" },
      { text: "Percentile Obtained", width: entCols[3], bold: true, align: "center" },
      { text: "Rank Obtained", width: entCols[4], bold: true, align: "center" },
    ],
    { minHeight: 18 }
  );

  const examRowCount = Math.max(2, d.entrance.exams.length);
  for (let i = 0; i < examRowCount; i++) {
    const exam = d.entrance.exams[i] || { name: "", year: "", percentile: "", rank: "" };
    table.drawRow(
      [
        { text: `${i + 1}.`, width: entCols[0], bold: true },
        { text: exam.name, width: entCols[1] },
        { text: exam.year, width: entCols[2] },
        { text: exam.percentile, width: entCols[3] },
        { text: exam.rank, width: entCols[4] },
      ],
      { minHeight: 18 }
    );
  }

  table.gap(16);

  // --- UPLOAD DOCUMENTS ---
  table.drawBanner("Upload Documents");
  const docCols = computeColWidths([31.8, 12.6, 16.0, 12.6, 15.2, 11.8]);
  table.drawRow(
    [
      { text: "Aadhaar Card", width: docCols[0], bold: true },
      {
        text: d.uploads.aadhaarCard,
        width: docCols[1] + docCols[2] + docCols[3] + docCols[4] + docCols[5],
      },
    ],
    { minHeight: 18 }
  );
  table.drawRow(
    [
      { text: "Class Xth/SSC Marksheet", width: docCols[0], bold: true },
      { text: d.uploads.tenthMarksheet, width: docCols[1] },
      { text: "Class XIIth/HSC\nMarksheet", width: docCols[2], bold: true },
      { text: d.uploads.twelfthMarksheet, width: docCols[3] },
      { text: "Graduation\nMarksheet", width: docCols[4], bold: true },
      { text: d.uploads.graduationMarksheet, width: docCols[5] },
    ],
    { minHeight: 26 }
  );
  table.drawRow(
    [
      { text: "Diploma Marksheet", width: docCols[0], bold: true },
      { text: d.uploads.diplomaMarksheet, width: docCols[1] },
      { text: "Entrance\nExamination\nScorecard", width: docCols[2], bold: true },
      { text: d.uploads.entranceScorecard, width: docCols[3] },
      { text: "Work Experience\nCertificates", width: docCols[4], bold: true },
      { text: d.uploads.experienceCertificates, width: docCols[5] },
    ],
    { minHeight: 30 }
  );

  // --- DECLARATION ---
  table.drawBanner("Declaration");

  const declText =
    "I hereby declare that the above information is true and complete to the best of my knowledge. " +
    "I am aware that if any information herein is found to be incorrect or incomplete at any stage " +
    "of admission process, my application form will be rejected and my claim for this admission will " +
    "be forfeited.";

  table.drawRow(
    [
      { text: declText, width: docCols[0], bold: true },
      { text: d.declaration.accepted ? "I AGREE" : "", width: docCols[1] },
      { text: "Applicant Name", width: docCols[2], bold: true },
      { text: d.declaration.applicantName, width: docCols[3] },
      { text: "Parent Name", width: docCols[4], bold: true },
      { text: d.declaration.parentName, width: docCols[5] },
    ],
    { minHeight: 82 }
  );

  table.drawRow(
    [
      { text: "Date", width: docCols[0], bold: true },
      { text: d.declaration.date, width: docCols[1] },
      { text: "Place", width: docCols[2], bold: true },
      { text: d.declaration.place, width: docCols[3] },
      { text: "Digital Signature", width: docCols[4], bold: true },
      { text: "", width: docCols[5] },
    ],
    { minHeight: 19 }
  );
};

/**
 * Generates an A4 two-page PDF Buffer of a student's application form.
 * @param {object} application - Application document from MongoDB `Applications` collection.
 * @returns {Promise<Buffer>}
 */
const generateApplicationPdf = (application) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 0,
        bufferPages: true,
        info: {
          Title: `Application Form - ${cleanText(application?.applicationNo) || "VEC"}`,
          Author: "Velammal Engineering College",
          Subject: "Admission Application Form",
        },
      });

      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const data = buildPdfData(application);
      const table = createTableHelper(doc);

      drawPage1(doc, table, data);
      drawPage2(doc, table, data);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generateApplicationPdf,
  buildPdfData,
};
