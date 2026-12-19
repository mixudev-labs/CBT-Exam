export function CbtBrandMark({ compact = false }: { compact?: boolean }) {
    return (
        <span className="d-inline-flex align-items-center gap-2 text-decoration-none">
            <svg
                width="30"
                height="30"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <rect width="36" height="36" rx="9" fill="#0f766e" />
                <path
                    d="M10 13.5C10 12.1193 11.1193 11 12.5 11H23.5C24.8807 11 26 12.1193 26 13.5V22.5C26 23.8807 24.8807 25 23.5 25H12.5C11.1193 25 10 23.8807 10 22.5V13.5Z"
                    stroke="#ffffff"
                    strokeWidth="2"
                />
                <path
                    d="M14.5 18L17 20.5L22 15.5"
                    stroke="#5eead4"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
            {!compact && (
                <span className="d-flex flex-column lh-1">
                    <span className="fw-bold text-white fs-6">CBT Sekolah</span>
                    <span
                        className="text-white-50"
                        style={{ fontSize: '0.68rem', letterSpacing: '0.02em' }}
                    >
                        Evaluasi Belajar SMA
                    </span>
                </span>
            )}
        </span>
    );
}
