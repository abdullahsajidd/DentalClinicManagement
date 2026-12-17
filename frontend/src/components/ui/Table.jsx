function getColumnHeader(column) {
  return typeof column === "string" ? column : column.label;
}

function getColumnKey(column, index) {
  return typeof column === "string" ? column : column.key ?? index;
}

function getColumnAlign(column) {
  return typeof column === "object" && column.align === "right"
    ? "right"
    : undefined;
}

export default function Table({
  columns = [],
  rows = [],
  keyField = "id",
  renderRow,
  emptyMessage = "No records to show.",
}) {
  const renderCells = (row) => {
    if (typeof renderRow === "function") {
      return renderRow(row);
    }

    return columns.map(
      (column) => row[typeof column === "string" ? column : column.key] ?? "—"
    );
  };

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column, index) => {
              const align = getColumnAlign(column);
              return (
                <th
                  key={getColumnKey(column, index)}
                  scope="col"
                  className={align === "right" ? "cell--right" : undefined}
                >
                  {getColumnHeader(column)}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                className="table-empty"
                colSpan={Math.max(columns.length, 1)}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row[keyField]}>
                {renderCells(row).map((cell, cellIndex) => {
                  const align = getColumnAlign(columns[cellIndex]);
                  return (
                    <td
                      key={cellIndex}
                      className={align === "right" ? "cell--right" : undefined}
                    >
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
