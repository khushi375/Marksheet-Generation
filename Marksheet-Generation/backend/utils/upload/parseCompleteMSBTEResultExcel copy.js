import xlsx from "xlsx";

/**
 * Parse complete MSBTE Excel safely (multi-sheet, repeated headers)
 * OLD LOGIC: UNCHANGED
 * NEW FEATURE: invalidRows for frontend validation
 */
export function parseCompleteMSBTEResultExcel(
  excelFilePath,
  semester,
  examination
) {
  const workbook = xlsx.readFile(excelFilePath);
  const finalOutput = [];

  /* ===============================
     BASIC HELPERS
  =============================== */
  const colToLetter = (col) => {
    let s = "";
    while (col >= 0) {
      s = String.fromCharCode((col % 26) + 65) + s;
      col = Math.floor(col / 26) - 1;
    }
    return s;
  };

  const getCell = (sheet, r, c) =>
    sheet?.[`${colToLetter(c)}${r + 1}`]?.v?.toString().trim() ?? "";

  const isRowEmpty = (sheet, r, max = 60) => {
    for (let c = 0; c < max; c++) if (getCell(sheet, r, c)) return false;
    return true;
  };

  /* ===============================
     MARK PARSER (OLD)
  =============================== */
  const parseMarks = (v = "") => {
    if (!v) return { marks: 0, status: "OK" };
    const t = v.toString().toUpperCase().trim();

    for (const s of ["AB", "EX", "@", "#", "*"]) {
      if (t.includes(s)) {
        const numMatch = t.match(/(\d+)/);
        return { marks: numMatch ? Number(numMatch[1]) : 0, status: s };
      }
    }

    const n = Number(t.replace(/^0+/, ""));
    return { marks: isNaN(n) ? 0 : n, status: "OK" };
  };

  /* ===============================
     RESULT NORMALIZER (OLD)
  =============================== */
  const normalizeResultStatus = (v = "") => {
    const t = v.toString().toUpperCase().replace(/\s+/g, " ").trim();
    if (/DISTINCTION/.test(t)) return "FIRST CLASS WITH DISTINCTION";
    if (/FIRST\s*CLASS|F\.C/.test(t)) return "FIRST CLASS";
    if (/SECOND/.test(t)) return "SECOND CLASS";
    if (/ATKT/.test(t)) return "ATKT";
    if (/FAIL/.test(t)) return "FAIL";
    return "PASS";
  };

  /* ===============================
     ENHANCED HEADER DETECTOR (CASE INSENSITIVE REGEX)
  =============================== */
  const isHeaderRow = (sheet, r) => {
    const cell0 = getCell(sheet, r, 0).toLowerCase();
    const cell1 = getCell(sheet, r, 1).toLowerCase();
    const cell2 = getCell(sheet, r, 2).toLowerCase();

    // Enhanced case insensitive regex matching for headers
    return /\b(sr|serial|s\.no|sno|sl\.no|slno)\b/i.test(cell0) &&
           /\b(enroll|enrollment|roll|enrollno|enrollmentno)\b/i.test(cell1) &&
           /\b(name|student|studname|studentname)\b/i.test(cell2);
  };

  /* ===============================
     SUBJECT HEADER PARSER (OLD)
  =============================== */
  const parseSubjectHeader = (text = "") => {
    const clean = text.replace(/\s+/g, " ").trim();
    const subjectCode = clean.match(/\(\s*([A-Z0-9]+)\s*\)/i)?.[1] || "";
    const credits = Number(clean.match(/\[\s*(\d+)\s*CR\s*\]/i)?.[1]) || 0;
    const subjectName = clean
      .replace(/\(.*?\)/g, "")
      .replace(/\[.*?\]/g, "")
      .replace(/\d+\s*[mM]/g, "")
      .trim();
    return { subjectName, subjectCode, credits };
  };

  /* ===============================
     NEW: MERGED ROW DETECTOR
  =============================== */
  const isLargeMergedRow = (rowIndex, merges) =>
    merges.some((m) => m.s.r === rowIndex && m.e.c - m.s.c + 1 > 10);

  /* ===============================
     DUPLICATE MANAGEMENT
  =============================== */
  const processedEnrollments = new Set();
  const duplicateEnrollments = new Set();

  /* ===============================
     SHEET LOOP
  =============================== */
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet || !sheet["!ref"]) continue;

    const totalRows = Number(sheet["!ref"].match(/\d+$/)[0]);
    const merges = sheet["!merges"] || [];
    let r = 0;

    while (r < totalRows) {
      if (!isHeaderRow(sheet, r)) {
        r++;
        continue;
      }

      /* ===============================
         BRANCH INFO (OLD)
      =============================== */
      const branchRaw = getCell(sheet, r, 3);
      let branch = "",
        branchCode = "",
        scheme = "";

      const bm = branchRaw.match(
        /^(.*?)\s*\(\s*(\d+)\s*\)\s*\[\s*([A-Z])\s*\]/i
      );
      if (bm) {
        branch = bm[1].trim();
        branchCode = bm[2];
        scheme = bm[3];
      } else branch = branchRaw;

      /* ===============================
         COLUMN MAP (OLD)
      =============================== */
      const columnMap = {
        subjects: [],
        fixed: {
          percentage: null,
          result: null,
          seatNumber: null,
          totalMarks: null,
        },
      };

      for (let c = 0; c < 60; c++) {
        const h = getCell(sheet, r, c).toLowerCase();
        if (!h) continue;

        // Enhanced case insensitive regex for column detection
        if (/\b(%|percent|percentage|perc)\b/i.test(h)) columnMap.fixed.percentage = c;
        if (/\b(result|pass|status|grade|finalresult|resultstatus)\b/i.test(h)) columnMap.fixed.result = c;
        if (/\b(seat|seatno|seat_no|seatnumber|seat num)\b/i.test(h)) columnMap.fixed.seatNumber = c;
        if (/\b(total|marks|obtained|totalmarks|obtainedmarks)\b/i.test(h) && !/\b(max|maximum|total.*max|max.*total)\b/i.test(h)) columnMap.fixed.totalMarks = c;
      }

      /* ===============================
         SUBJECT HEADERS (OLD)
      =============================== */
      const subjects = [];
      const subjectMerges = merges.filter(
        (m) => m.s.r === r && m.e.r === r && m.e.c - m.s.c + 1 >= 2
      );

      for (const m of subjectMerges) {
        const header = getCell(sheet, r, m.s.c);
        const { subjectName, subjectCode, credits } =
          parseSubjectHeader(header);
        if (!subjectCode) continue;

        const maxMarks = {
          theory: { fa: 0, sa: 0, total: 0 },
          practical: { fa: 0, sa: 0, total: 0 },
          sla: { total: 0 },
        };

        const cols = {
          theory: { fa: null, sa: null, total: null },
          practical: { fa: null, sa: null, total: null },
          sla: { total: null },
        };

        for (let c = m.s.c; c <= m.e.c; c++) {
          const h = getCell(sheet, r + 1, c).toLowerCase();
          const max = Number(h.match(/\d+/)?.[0] || 0);

          // Case insensitive regex for subject column detection
          if (/\bth\b|\btheory\b/i.test(h)) {
            if (/\bfa\b|\bformative\b/i.test(h)) (cols.theory.fa = c), (maxMarks.theory.fa = max);
            else if (/\bsa\b|\bsummative\b/i.test(h))
              (cols.theory.sa = c), (maxMarks.theory.sa = max);
          }

          if (/\bpr\b|\bpractical\b/i.test(h)) {
            if (/\bfa\b|\bformative\b/i.test(h))
              (cols.practical.fa = c), (maxMarks.practical.fa = max);
            else if (/\bsa\b|\bsummative\b/i.test(h))
              (cols.practical.sa = c), (maxMarks.practical.sa = max);
          }

          if (/\bsla\b|\btw\b|\boral\b|\btermwork\b/i.test(h)) {
            cols.sla.total = c;
            maxMarks.sla.total = max;
          }
        }

        maxMarks.theory.total = maxMarks.theory.fa + maxMarks.theory.sa;
        maxMarks.practical.total =
          maxMarks.practical.fa + maxMarks.practical.sa;

        subjects.push({ subjectCode, subjectName, credits, maxMarks });
        columnMap.subjects.push({ subjectCode, cols });
      }

      /* ===============================
         STUDENTS
      =============================== */
      const results = [];
      const invalidRows = [];
      let sr = r + 2;

      while (sr < totalRows && !isHeaderRow(sheet, sr)) {
        if (isRowEmpty(sheet, sr)) {
          sr++;
          continue;
        }

        const enrollmentNumber = getCell(sheet, sr, 1);
        const studentName = getCell(sheet, sr, 2);

        // Check for duplicate enrollment numbers
        if (enrollmentNumber && processedEnrollments.has(enrollmentNumber)) {
          duplicateEnrollments.add(enrollmentNumber);
          invalidRows.push({
            rowNumber: sr + 1,
            enrollmentNumber: enrollmentNumber,
            branch,
            errorText: `Duplicate enrollment: ${enrollmentNumber}`,
            reason: "Duplicate enrollment number found - only first occurrence will be processed",
          });
          sr++;
          continue;
        }

        if (enrollmentNumber) {
          processedEnrollments.add(enrollmentNumber);
        }

        // Enhanced seat number detection: if only one field after name, treat as seat number
        let seatNumber = null;
        if (columnMap.fixed.seatNumber !== null) {
          seatNumber = getCell(sheet, sr, columnMap.fixed.seatNumber);
        } else {
          // Check if there's a field after name that could be seat number
          const nameCol = 2;
          let nextNonEmptyCol = -1;
          for (let c = nameCol + 1; c < 60; c++) {
            if (getCell(sheet, sr, c).trim()) {
              nextNonEmptyCol = c;
              break;
            }
          }

          // If only one field after enrollment and name, and it's numeric, treat as seat number
          if (nextNonEmptyCol !== -1) {
            const potentialSeatNumber = getCell(sheet, sr, nextNonEmptyCol);
            if (/^\d+$/.test(potentialSeatNumber.trim()) && potentialSeatNumber.length >= 6) {
              seatNumber = potentialSeatNumber.trim();
            }
          }
        }

        const rowText = Array.from({ length: 15 })
          .map((_, i) => getCell(sheet, sr, i))
          .join(" ")
          .toUpperCase();

        let invalidReason = null;

        if (isLargeMergedRow(sr, merges)) {
          invalidReason = "Merged DD / remark row (not a student result)";
        }

        if (/\bDD\b|REMARK|NOTE|ERROR/.test(rowText)) {
          invalidReason = "DD or remark entry found in row";
        }

        if (enrollmentNumber && subjects.length) {
          const hasAnyMarks = columnMap.subjects.some((s) =>
            Object.values(s.cols.theory).some(
              (c) => c !== null && getCell(sheet, sr, c)
            )
          );
          if (!hasAnyMarks) {
            invalidReason = "Enrollment found but no subject marks present";
          }
        }

        if (invalidReason) {
          invalidRows.push({
            rowNumber: sr + 1,
            enrollmentNumber: enrollmentNumber || "N/A",
            branch,
            errorText: rowText.slice(0, 60),
            reason: invalidReason,
          });
          sr++;
          continue;
        }

        /* ===============================
           OLD RESULT LOGIC CONTINUES
        =============================== */

        let calculatedObtainedMarks = 0;
        let calculatedMaxMarks = 0;
        let obtainedCredits = 0;
        let hasFail = false;
        const subjectResults = [];

        for (const s of subjects) {
          const map = columnMap.subjects.find(
            (x) => x.subjectCode === s.subjectCode
          );
          if (!map) continue;

          const tf =
            map.cols.theory.fa !== null
              ? parseMarks(getCell(sheet, sr, map.cols.theory.fa))
              : { marks: 0, status: "OK" };
          const ts =
            map.cols.theory.sa !== null
              ? parseMarks(getCell(sheet, sr, map.cols.theory.sa))
              : { marks: 0, status: "OK" };
          const pf =
            map.cols.practical.fa !== null
              ? parseMarks(getCell(sheet, sr, map.cols.practical.fa))
              : { marks: 0, status: "OK" };
          const ps =
            map.cols.practical.sa !== null
              ? parseMarks(getCell(sheet, sr, map.cols.practical.sa))
              : { marks: 0, status: "OK" };
          const sla =
            map.cols.sla.total !== null
              ? parseMarks(getCell(sheet, sr, map.cols.sla.total))
              : { marks: 0, status: "OK" };

          const thTotal = tf.marks + ts.marks;
          const prTotal = pf.marks + ps.marks;
          const slaTotal = sla.marks;

          const obtained = thTotal + prTotal + slaTotal;
          const max =
            s.maxMarks.theory.total +
            s.maxMarks.practical.total +
            s.maxMarks.sla.total;

          calculatedObtainedMarks += obtained;
          calculatedMaxMarks += max;

          if (max && obtained < max * 0.4) hasFail = true;
          if (!hasFail) obtainedCredits += s.credits;

          subjectResults.push({
            subjectCode: s.subjectCode,
            subjectName: s.subjectName,
            credits: s.credits,
            theory: { fa: tf, sa: ts, total: { marks: thTotal } },
            practical: { fa: pf, sa: ps, total: { marks: prTotal } },
            sla: { total: sla },
          });
        }

        const excelTotal =
          columnMap.fixed.totalMarks !== null
            ? Number(getCell(sheet, sr, columnMap.fixed.totalMarks)) || 0
            : 0;

        const percentage =
          columnMap.fixed.percentage !== null
            ? Number(getCell(sheet, sr, columnMap.fixed.percentage)) || 0
            : 0;

        const resultStatus =
          columnMap.fixed.result !== null
            ? normalizeResultStatus(getCell(sheet, sr, columnMap.fixed.result))
            : hasFail
            ? "FAIL"
            : "PASS";

        results.push({
          studentName: studentName.toUpperCase(),
          enrollmentNumber,
          seatNumber, // Enhanced seat number detection
          branch,
          branchCode,
          scheme,
          semester,
          examination,
          subjects: subjectResults,
          totals: {
            obtainedMarks:
              excelTotal > 0 ? excelTotal : calculatedObtainedMarks,
            maxMarks: calculatedMaxMarks,
            obtainedCredits,
            percentage,
          },
          resultStatus,
          declaredOn: new Date(),
        });

        sr++;
      }

      finalOutput.push({
        branchMeta: { branch, branchCode, scheme, subjects, columnMap },
        results,
        invalidRows, // 👈 NEW FOR FRONTEND
        duplicates: Array.from(duplicateEnrollments), // 👈 DUPLICATE MANAGEMENT
      });

      r = sr;
    }
  }

  return finalOutput;
}
