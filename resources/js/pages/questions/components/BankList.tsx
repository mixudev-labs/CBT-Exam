import { Link } from '@inertiajs/react';
import { CCard, CCardHeader } from '@coreui/react';
import type { BankItem } from './types';

interface BankListProps {
    banks: BankItem[];
    selectedBankId: number | null;
}

export function BankList({ banks, selectedBankId }: BankListProps) {
    return (
        <CCard className="border-0 shadow-sm">
            <CCardHeader className="bg-transparent fw-semibold small">
                Daftar Bank Soal
            </CCardHeader>
            <div className="list-group list-group-flush">
                {banks.map((bank) => (
                    <Link
                        key={bank.id}
                        href={`/questions?bank_id=${bank.uuid}`}
                        className={`list-group-item list-group-item-action ${
                            selectedBankId === bank.id ? 'active' : ''
                        }`}
                    >
                        <div className="fw-semibold small">{bank.name}</div>
                        <div
                            className={`d-flex justify-content-between small ${
                                selectedBankId === bank.id
                                    ? 'text-white-50'
                                    : 'text-body-secondary'
                            }`}
                        >
                            <span>{bank.subject.name}</span>
                            <span>{bank.questions_count} soal</span>
                        </div>
                    </Link>
                ))}
            </div>
        </CCard>
    );
}
