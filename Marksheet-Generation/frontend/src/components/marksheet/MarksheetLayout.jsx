import { useState, useEffect } from "react";
import StudentInfo from "./StudentInfo";
import MarksTable from "./MarksTable";
import ResultSummaryFooter from "./ResultSummaryFooter";
import MarksheetHeader from "./MarksheetHeader";
import MarksheetLayoutMobile from "./MarksheetLayoutMobile";

const MarksheetLayout = ({ result }) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Use mobile layout for screens smaller than 768px
  if (isMobile) {
    return <MarksheetLayoutMobile result={result} />;
  }

  // Desktop layout (original table-based design) - no background, looks like part of page
  return (
    <div className="marksheet bg-transparent shadow-none border-0">
      <MarksheetHeader />
      <StudentInfo studentInfoData={result} />
      <MarksTable subjects={result.subjects} />
      <ResultSummaryFooter
        totals={result.totals}
        resultStatus={result.resultStatus}
        declaredOn={result.declaredOn}
      />
    </div>
  );
};

export default MarksheetLayout;
