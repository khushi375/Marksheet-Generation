/**
 * Mobile-Optimized Student Info Component
 */

const StudentInfoMobile = ({ studentInfoData }) => {
  const {
    studentName,
    enrollmentNumber,
    examination,
    semester,
    seatNumber,
    branch,
  } = studentInfoData || {};

  return (
    <div className="space-y-3">
      {/* Student Name */}
      <div className="bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg p-4 border-2 border-blue-300 shadow-sm">
        <div className="text-xs text-blue-700 font-bold mb-2 uppercase tracking-wide">👤 Student Name</div>
        <div className="text-lg font-bold text-gray-900">
          MR./MS. {studentName}
        </div>
      </div>

      {/* Key Information Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-3 border-2 border-indigo-200 shadow-sm">
          <div className="text-xs text-indigo-700 font-bold mb-1.5 uppercase tracking-wide">🎓 Enrollment Number</div>
          <div className="text-base font-bold text-gray-900">{enrollmentNumber}</div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-3 border-2 border-purple-200 shadow-sm">
          <div className="text-xs text-purple-700 font-bold mb-1.5 uppercase tracking-wide">📅 Semester</div>
          <div className="text-base font-bold text-gray-900">{semester}</div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-3 border-2 border-green-200 shadow-sm">
          <div className="text-xs text-green-700 font-bold mb-1.5 uppercase tracking-wide">📋 Examination</div>
          <div className="text-sm font-bold text-gray-900">{examination}</div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg p-3 border-2 border-orange-200 shadow-sm">
          <div className="text-xs text-orange-700 font-bold mb-1.5 uppercase tracking-wide">🪑 Seat Number</div>
          <div className="text-base font-bold text-gray-900">{seatNumber || "-"}</div>
        </div>
      </div>

      {/* Course Info */}
      <div className="bg-gradient-to-r from-purple-100 to-indigo-100 rounded-lg p-4 border-2 border-purple-300 shadow-sm">
        <div className="text-xs text-purple-700 font-bold mb-2 uppercase tracking-wide">🎯 Course & Branch</div>
        <div className="text-base font-bold text-gray-900">Diploma in {branch}</div>
      </div>
    </div>
  );
};

export default StudentInfoMobile;

