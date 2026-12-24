import type { ReactNode } from "react";
import {
    CCard,
    CCardBody,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from "@coreui/react";

interface DataTableColumn<T> {
    key: string;
    label: string;
    render: (row: T) => ReactNode;
    className?: string;
}

interface DataTableProps<T> {
    columns: DataTableColumn<T>[];
    rows: T[];
    rowKey: (row: T) => string | number;
    empty: ReactNode;
}

export function DataTable<T>({
    columns,
    rows,
    rowKey,
    empty,
}: DataTableProps<T>) {
    return (
        <CCard className="border-0 shadow-sm">
            <CCardBody className="p-0">
                {rows.length === 0 ? (
                    empty
                ) : (
                    <CTable hover responsive className="align-middle mb-0">
                        <CTableHead>
                            <CTableRow>
                                {columns.map((column) => (
                                    <CTableHeaderCell
                                        key={column.key}
                                        className={column.className}
                                    >
                                        {column.label}
                                    </CTableHeaderCell>
                                ))}
                            </CTableRow>
                        </CTableHead>
                        <CTableBody>
                            {rows.map((row) => (
                                <CTableRow key={rowKey(row)}>
                                    {columns.map((column) => (
                                        <CTableDataCell
                                            key={column.key}
                                            className={column.className}
                                        >
                                            {column.render(row)}
                                        </CTableDataCell>
                                    ))}
                                </CTableRow>
                            ))}
                        </CTableBody>
                    </CTable>
                )}
            </CCardBody>
        </CCard>
    );
}
