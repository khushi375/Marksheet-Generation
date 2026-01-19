const MarksTable = ({ subjects = [] }) => {
  return (
    <div className="overflow-x-auto max-w-[1024px] mx-auto">
      <table className="w-full table-auto border-collapse text-sm sm:text-base">
        <thead>
          <tr>
            <th rowSpan="3" className="border px-1 py-1 text-left break-words max-w-[180px]">
              TITLE OF SUBJECTS
            </th>
            <th colSpan="6" className="border px-1 py-1">THEORY</th>
            <th colSpan="4" className="border px-1 py-1">PRACTICALS</th>
            <th colSpan="2" rowSpan="2" className="border px-1 py-1">SLA</th>
            <th rowSpan="3" className="border px-1 py-1">CREDITS</th>
          </tr>

          <tr>
            <th colSpan="2" className="border px-1 py-1">FA-TH</th>
            <th colSpan="2" className="border px-1 py-1">SA-TH</th>
            <th colSpan="2" className="border px-1 py-1">TOTAL</th>

            <th colSpan="2" className="border px-1 py-1">FA-PR</th>
            <th colSpan="2" className="border px-1 py-1">SA-PR</th>
          </tr>

          <tr>
            {Array.from({ length: 12 }).map((_, i) => (
              <th key={i} className="border px-1 py-1">{i % 2 === 0 ? "MAX" : "OBT"}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {subjects.map((subj, idx) => (
            <tr key={idx}>
              <td className="border px-1 py-1 text-left break-words max-w-[180px]">{subj.title}</td>

              {/* THEORY */}
              <td className="border px-1 py-1">{subj.theory.fa.max}</td>
              <td className="border px-1 py-1">{subj.theory.fa.obt}</td>
              <td className="border px-1 py-1">{subj.theory.sa.max}</td>
              <td className="border px-1 py-1">{subj.theory.sa.obt}</td>
              <td className="border px-1 py-1">{subj.theory.total.max}</td>
              <td className="border px-1 py-1">{subj.theory.total.obt}</td>

              {/* PRACTICAL */}
              <td className="border px-1 py-1">{subj.practical.fa.max}</td>
              <td className="border px-1 py-1">{subj.practical.fa.obt}</td>
              <td className="border px-1 py-1">{subj.practical.sa.max}</td>
              <td className="border px-1 py-1">{subj.practical.sa.obt}</td>

              {/* SLA */}
              <td className="border px-1 py-1">{subj.sla.max}</td>
              <td className="border px-1 py-1">{subj.sla.obt}</td>

              {/* CREDITS */}
              <td className="border px-1 py-1">{subj.credits}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MarksTable;
