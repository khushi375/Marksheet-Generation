const ResultSummary = ({ totals = {}, resultStatus = "", declaredOn = "" }) => {
  return (
    <div className="result-summary-wrapper">
      <table className="result-summary">
        <tbody>
          <tr>
            <td rowSpan="3" colSpan="2" className="left">
              <b>DATE : &nbsp;&nbsp;</b>
              {declaredOn}
            </td>

            <td rowSpan="3" colSpan="2" className="center">
              This Marksheet is Downloaded from Internet
            </td>

            <td className="center">
              <b>
                TOTAL MAX.
                <br />
                MARKS
              </b>
            </td>
            <td className="center">
              <b>
                TOTAL MARKS
                <br />
                OBTAINED
              </b>
            </td>
            <td className="center">
              <b>
                PERCENTAGE
                <br />%
              </b>
            </td>
            <td className="center">
              <b>TOTAL CREDIT</b>
            </td>
          </tr>

          <tr>
            <td className="center">{totals.maxMarks}</td>
            <td className="center">{totals.obtainedMarks}</td>
            <td className="center">{totals.percentage}</td>
            <td className="center">{totals.obtainedCredits}</td>
          </tr>

          <tr>
            <td colSpan="4" className="center bold">
              {resultStatus}
            </td>
          </tr>

          <tr>
            <td colSpan="8" className="center bold">
              INSTRUCTIONS
            </td>
          </tr>

          <tr>
            <td colSpan="4" className="left">
              1. Report Discrepancy in this certificate to Head of the
              institution.
            </td>
            <td colSpan="4" className="left">
              2. This certificate of marks is issued as per prevailing rules and
              regulations of MSBTE at the time of this exam.
            </td>
          </tr>

          <tr>
            <td colSpan="4" className="left">
              3. Eligibility for III semester is based on total number of
              failure subjects in I & II semesters taken together.
            </td>
            <td colSpan="4" className="left">
              4. Candidate is eligible for admission to V/VII Semester only if
              he/she is fully passed in I & II / III & IV semesters & availed
              benefit of A.T.K.T./PASS at III & IV / V & VI semesters taken
              together respectively.
            </td>
          </tr>

          <tr>
            <td colSpan="8" className="left">
              5. Class awarded for Diploma is based on aggregate marks obtained
              in pre-final & final semester.
            </td>
          </tr>

          <tr>
            <td colSpan="8" className="center bold">
              ABBREVIATION DETAILS
            </td>
          </tr>

          <tr>
            <td className="left" colSpan="2">
              TH - Theory
            </td>
            <td className="left" colSpan="2">
              MAX - Maximum Marks
            </td>
            <td className="left" colSpan="2">
              AB - Absent
            </td>
            <td colSpan="2" className="left">
              WFLS - With Held On account of Lower Semester Pending
            </td>
          </tr>

          <tr>
            <td className="left" colSpan="2">
              PR - Practical
            </td>
            <td className="left" colSpan="2">
              OBT - Obtained Marks
            </td>
            <td className="left" colSpan="2">
              EX - Exemption
            </td>
            <td colSpan="2" className="left">
              WFLY - With Held On account of Lower Year Pending
            </td>
          </tr>

          <tr>
            <td className="left" colSpan="2">
              FA - Formative Assessment
            </td>
            <td className="left" colSpan="2">
              @ - Condoned Marks
            </td>
            <td className="left" colSpan="2">
              LSP - Lower Semester Pending
            </td>
            <td colSpan="2" className="left">
              CON - Condoned
            </td>
          </tr>

          <tr>
            <td className="left" colSpan="2">
              SA - Summative Assessment
            </td>
            <td className="left" colSpan="2">
              * - Failure Marks
            </td>
            <td className="left" colSpan="2">
              PLY - Pending Lower Year
            </td>
            <td colSpan="2" className="left">
              % - Percentage of Marks
            </td>
          </tr>

          <tr>
            <td className="left" colSpan="2">
              SLA - Self Learning Assessment
            </td>
            <td className="left" colSpan="2">
              # - Carry Forward Marks
            </td>
            <td colSpan="4" className="left">
              A.T.K.T. - Allowed to Keep Term
            </td>
          </tr>

          <tr>
            <td colSpan="8" className="left">
              Minimum 40% of Maximum marks required to pass in respective
              passing head separately
            </td>
          </tr>

          <tr>
            <td colSpan="8" className="left">
              Result Declared On : &nbsp;&nbsp;{declaredOn}
              <br />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default ResultSummary;
