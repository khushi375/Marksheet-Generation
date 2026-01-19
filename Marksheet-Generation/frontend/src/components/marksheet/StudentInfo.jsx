const StudentInfo = ({ studentInfoData }) => {
  const {
    studentName,
    enrollmentNumber,
    examination,
    semester,
    seatNumber,
    branch,
  } = studentInfoData || {};

  return (
    <div className="info-box">
      <div className="row">
        <div>
          <b>MR./MS.</b> {studentName}
        </div>
      </div>

      <div className="divider"></div>

      <div className="row multi">
        <div>
          <b>ENROLLMENT NO.</b> {enrollmentNumber}
        </div>
        <div>
          <b>EXAMINATION</b> {examination}
        </div>
        <div>
          <b>SEAT NO.</b> {seatNumber || "-"}
        </div>
        <div>
          <b>{semester} SEMESTER</b>
        </div>
      </div>

      <div className="divider"></div>

      <div className="row">
        <div>
          <b>COURSE</b> Diploma In {branch}
        </div>
      </div>

      <div className="divider"></div>
    </div>
  );
};

export default StudentInfo;
