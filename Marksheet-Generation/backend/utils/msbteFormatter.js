// utils/msbteFormatter.js

function formatMax(value) {
  if (!value || value === 0) return "-";
  return value.toString().padStart(3, "0");
}

function resolveTotalStatus(statuses = []) {
  if (statuses.includes("AB")) return "AB";
  if (statuses.includes("AB")) return "AA";
  if (statuses.includes("EX")) return "EX";
  if (statuses.includes("*")) return "*";
  if (statuses.includes("#")) return "#";
  if (statuses.includes("@")) return "@";
  return "OK";
}

function formatObt(marks, status) {
  if (marks === 0 && (status === "AB" || status === "EX" || status === "AA")) {
    return status;
  }

  if (!marks || marks === 0) {
    return "-";
  }

  if (["@", "#", "*"].includes(status)) {
    return `${marks}${status}`;
  }

  return marks.toString().padStart(3, "0");
}

function formatTotalObt(totalMarks, componentStatuses = []) {
  const finalStatus = resolveTotalStatus(componentStatuses);

  if (finalStatus === "AB" || finalStatus === "EX") {
    return finalStatus;
  }

  if (!totalMarks || totalMarks === 0) {
    return "-";
  }

  if (["@", "#", "*"].includes(finalStatus)) {
    return `${totalMarks}${finalStatus}`;
  }

  return totalMarks.toString().padStart(3, "0");
}

export function mapSubjectsWithMaxMarks(resultSubjects, branchSubject) {
  return resultSubjects
    .map((sub) => {
      const master = branchSubject.subjects.find(
        (m) => m.subjectCode === sub.subjectCode
      );

      if (!master) return null;

      return buildMSBTESubject(
        {
          theory: {
            faMarks: sub.theory?.fa?.marks ?? 0,
            faStatus: sub.theory?.fa?.status ?? "",
            saMarks: sub.theory?.sa?.marks ?? 0,
            saStatus: sub.theory?.sa?.status ?? "",
            totalMarks: sub.theory?.total?.marks ?? 0,
          },
          practical: {
            faMarks: sub.practical?.fa?.marks ?? 0,
            faStatus: sub.practical?.fa?.status ?? "",
            saMarks: sub.practical?.sa?.marks ?? 0,
            saStatus: sub.practical?.sa?.status ?? "",
            totalMarks: sub.practical?.total?.marks ?? 0,
          },
          slaMarks: sub.sla?.total ?? 0,
          slaStatus: sub.sla?.status ?? "",
        },
        {
          name: master.subjectName,
          credits: master.credits,
          theory: {
            faMax: master.maxMarks.theory.fa,
            saMax: master.maxMarks.theory.sa,
            totalMax: master.maxMarks.theory.total,
          },
          practical: {
            faMax: master.maxMarks.practical.fa,
            saMax: master.maxMarks.practical.sa,
            totalMax: master.maxMarks.practical.total,
          },
          slaMax: master.maxMarks.sla.total,
        }
      );
    })
    .filter(Boolean)
    .sort((a, b) => (a.title || "").localeCompare(b.title || ""));
}

/**
 * MAIN SUBJECT BUILDER (THIS IS WHAT YOU USE)
 */
export function buildMSBTESubject(subjectData, subjectMaster) {
  return {
    title: subjectMaster.name,

    theory: {
      fa: {
        max: formatMax(subjectMaster.theory.faMax),
        obt: formatObt(subjectData.theory.faMarks, subjectData.theory.faStatus),
      },
      sa: {
        max: formatMax(subjectMaster.theory.saMax),
        obt: formatObt(subjectData.theory.saMarks, subjectData.theory.saStatus),
      },
      total: {
        max: formatMax(subjectMaster.theory.totalMax),
        obt: formatTotalObt(subjectData.theory.totalMarks, [
          subjectData.theory.faStatus,
          subjectData.theory.saStatus,
        ]),
      },
    },

    practical: {
      fa: {
        max: formatMax(subjectMaster.practical.faMax),
        obt: formatObt(
          subjectData.practical.faMarks,
          subjectData.practical.faStatus
        ),
      },
      sa: {
        max: formatMax(subjectMaster.practical.saMax),
        obt: formatObt(
          subjectData.practical.saMarks,
          subjectData.practical.saStatus
        ),
      },
      total: {
        max: formatMax(subjectMaster.practical.totalMax),
        obt: formatTotalObt(subjectData.practical.totalMarks, [
          subjectData.practical.faStatus,
          subjectData.practical.saStatus,
        ]),
      },
    },

    sla: {
      max: formatMax(subjectMaster.slaMax),
      obt: formatObt(subjectData.slaMarks, subjectData.slaStatus),
    },

    credits: subjectMaster.credits.toString().padStart(2, "0"),
  };
}

export function formatIndianDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}
