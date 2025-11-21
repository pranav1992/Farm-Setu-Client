const HEADER_LABELS = {
  year: "Year",
  jan: "Jan",
  feb: "Feb",
  mar: "Mar",
  apr: "Apr",
  may: "May",
  jun: "Jun",
  jul: "Jul",
  aug: "Aug",
  sep: "Sep",
  oct: "Oct",
  nov: "Nov",
  dec: "Dec",
  annual: "Annual",
  win: "Winter",
  spr: "Spring",
  sum: "Summer",
  aut: "Autumn",
};

const formatHeader = (key) =>
  HEADER_LABELS[key] ||
  key
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export default function ClimateTable({ data, headers = [] }) {
  const displayHeaders =
    headers.length > 0 ? headers : data.length ? Object.keys(data[0]) : [];

  return (
    <table className="w-full border mt-6 border-gray-400">
      <thead className="bg-gradient-to-r from-sky-50 via-emerald-50 to-amber-50">
        <tr>
          {displayHeaders.map((key) => (
            <th
              className="border border-gray-300 p-2 text-sm font-semibold text-slate-800"
              key={key}
            >
              {formatHeader(key)}
            </th>
          ))}
        </tr>
      </thead>

      <tbody>
        {data.map((row, index) => {
          const rowKey = row.id ?? row[displayHeaders[0]] ?? index;

          return (
            <tr key={rowKey}>
              {displayHeaders.map((key) => (
                <td className="border p-2 text-center" key={key}>
                  {row[key] ?? "-"}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
