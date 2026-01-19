/**
 * Map parsed MSBTE Excel result to StudentResult schema format
 */
export function mapParsedResultToDBFormat(parsedData) {
  const branchSubjects = []; // optional, if you want to save branch/subject snapshot
  const studentResults = [];

  for (const branchData of parsedData) {
    const { branchMeta, results } = branchData;
    const {
      branch,
      branchCode,
      scheme,
      subjects: branchSubj,
      columnMap,
    } = branchMeta;

    branchSubjects.push({
      branch,
      branchCode,
      scheme,
      semester: results[0]?.semester || "N/A",
      examination: results[0]?.examination || "N/A",
      subjects: branchSubj.map((s) => ({
        subjectCode: s.subjectCode,
        subjectName: s.subjectName,
        credits: s.credits,
        maxMarks: s.maxMarks,
      })),
    });

    for (const r of results) {
      const formattedSubjects = r.subjects.map((s) => ({
        subjectCode: s.subjectCode,
        subjectName: s.subjectName,
        credits: s.credits,
        theory: {
          fa: {
            marks: s.theory?.fa?.marks ?? 0,
            status: ["OK", "AB", "EX", "AA", "@", "#", "*"].includes(
              s.theory?.fa?.status
            )
              ? s.theory.fa.status
              : "OK",
          },
          sa: {
            marks: s.theory?.sa?.marks ?? 0,
            status: ["OK", "AB", "EX", "AA", "@", "#", "*"].includes(
              s.theory?.sa?.status
            )
              ? s.theory.sa.status
              : "OK",
          },
          total: { marks: s.theory?.total?.marks ?? 0 },
        },
        practical: {
          fa: {
            marks: s.practical?.fa?.marks ?? 0,
            status: ["OK", "AB", "EX", "AA", "@", "#", "*"].includes(
              s.practical?.fa?.status
            )
              ? s.practical.fa.status
              : "OK",
          },
          sa: {
            marks: s.practical?.sa?.marks ?? 0,
            status: ["OK", "AB", "EX", "AA", "@", "#", "*"].includes(
              s.practical?.sa?.status
            )
              ? s.practical.sa.status
              : "OK",
          },
          total: { marks: s.practical?.total?.marks ?? 0 },
        },
        sla: {
          total: s.sla?.total?.marks ?? 0,
          status: ["OK", "AB", "EX", "AA", "@", "#", "*"].includes(
            s.sla?.status
          )
            ? s.sla.status
            : "OK",
        },
      }));

      // Map resultStatus to enum in schema
      let resultStatusEnum = r.resultStatus.toUpperCase();

      switch (resultStatusEnum) {
        case "FIRST CLASS WITH DISTINCTION":
          resultStatusEnum = "FIRST CLASS WITH DISTINCTION";
          break;

        case "FIRST CLASS":
        case "F.C":
          resultStatusEnum = "FIRST CLASS";
          break;

        case "SECOND CLASS":
        case "SECOND":
          resultStatusEnum = "SECOND CLASS";
          break;

        case "PASS":
        case "PASS CLASS":
          resultStatusEnum = "PASS CLASS";
          break;

        case "FAIL":
          resultStatusEnum = "FAIL";
          break;

        case "ATKT":
          resultStatusEnum = "ATKT";
          break;

        default:
          resultStatusEnum = "NOT FOUND";
      }

      studentResults.push({
        studentName: r.studentName,
        enrollmentNumber: r.enrollmentNumber,
        seatNumber: columnMap.fixed.seatNumber ? r.seatNumber ?? null : null,
        branch,
        branchCode,
        scheme,
        semester: r.semester,
        examination: r.examination,
        subjects: formattedSubjects,
        totals: {
          maxMarks: r.totals.maxMarks ?? 0,
          obtainedMarks: r.totals.obtainedMarks ?? 0,
          obtainedCredits: r.totals.obtainedCredits ?? 0,
          percentage: r.totals.percentage ?? 0,
        },
        resultStatus: resultStatusEnum,

        declaredOn: r.declaredOn ?? new Date(),
      });
    }
  }

  return { branchSubjects, studentResults };
}
