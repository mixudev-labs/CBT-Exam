import { useEffect, useRef, useState } from "react";
import { Link, router } from "@inertiajs/react";
import CIcon from "@coreui/icons-react";
import {
    cilAccountLogout,
    cilBell,
    cilContrast,
    cilEnvelopeOpen,
    cilList,
    cilMenu,
    cilMoon,
    cilSettings,
    cilSun,
    cilTask,
    cilUser,
} from "@coreui/icons";
import {
    CAvatar,
    CBadge,
    CContainer,
    CDropdown,
    CDropdownDivider,
    CDropdownHeader,
    CDropdownItem,
    CDropdownMenu,
    CDropdownToggle,
    CFormInput,
    CHeader,
    CHeaderNav,
    CHeaderToggler,
    CListGroup,
    CListGroupItem,
    CModal,
    CModalBody,
    CModalHeader,
    CModalTitle,
    CNavItem,
    CNavLink,
    CSearchButton,
    useColorModes,
} from "@coreui/react";
import avatar8 from "@/assets/coreui/images/avatars/8.jpg";
import { useSidebar } from "@/app/providers/SidebarContext";
import type {
    BreadcrumbItem,
    SharedAuthUser,
} from "@/app/navigation/roleNavigation";
import { AppBreadcrumb } from "@/shared/ui/coreui/AppBreadcrumb";
import { ConfirmDialog } from "@/shared/ui/coreui/ConfirmDialog";

interface AppHeaderProps {
    user: SharedAuthUser | null;
    breadcrumbs?: BreadcrumbItem[];
    activeAcademicYear?: string | null;
}

export function AppHeader({
    user,
    breadcrumbs = [],
    activeAcademicYear,
}: AppHeaderProps) {
    const headerRef = useRef<HTMLDivElement>(null);
    const { toggleSidebarShow } = useSidebar();
    const { colorMode, setColorMode } = useColorModes(
        "coreui-free-react-admin-template-theme",
    );
    const [searchVisible, setSearchVisible] = useState(false);
    const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            headerRef.current?.classList.toggle(
                "shadow-sm",
                document.documentElement.scrollTop > 0,
            );
        };
        document.addEventListener("scroll", handleScroll);
        return () => document.removeEventListener("scroll", handleScroll);
    }, []);

    const handleLogout = () => {
        setLogoutDialogVisible(true);
    };

    const confirmLogout = () => {
        router.post(
            "/logout",
            {},
            {
                onFinish: () => setLogoutDialogVisible(false),
            },
        );
    };

    const effectiveBreadcrumbs =
        breadcrumbs.length > 0 ? breadcrumbs : [{ label: "Dashboard" }];

    return (
        <CHeader position="sticky" className="mb-4 p-0" ref={headerRef}>
            <CContainer className="border-bottom px-4" fluid>
                <CHeaderToggler
                    onClick={toggleSidebarShow}
                    style={{ marginInlineStart: "-14px" }}
                    aria-label="Toggle navigation"
                >
                    <CIcon icon={cilMenu} size="lg" />
                </CHeaderToggler>

                <CSearchButton
                    onTrigger={() => setSearchVisible(true)}
                    aria-label="Open search dialog"
                    aria-controls="app-header-search-modal"
                />

                <CModal
                    id="app-header-search-modal"
                    visible={searchVisible}
                    onClose={() => setSearchVisible(false)}
                    aria-labelledby="app-header-search-modal-title"
                >
                    <CModalHeader>
                        <CModalTitle
                            id="app-header-search-modal-title"
                            className="w-100"
                        >
                            <CFormInput
                                type="search"
                                placeholder="Cari menu CBT (Bank Soal, Ujian, Siswa...)"
                                aria-label="Search"
                            />
                        </CModalTitle>
                    </CModalHeader>
                    <CModalBody>
                        <p className="text-body-secondary small mb-2">
                            Akses cepat
                        </p>
                        <CListGroup flush>
                            <CListGroupItem
                                as={Link}
                                href="/questions"
                                onClick={() => setSearchVisible(false)}
                                className="d-flex justify-content-between align-items-center text-decoration-none"
                            >
                                Bank Soal
                                <CBadge color="secondary" shape="rounded-pill">
                                    Buka
                                </CBadge>
                            </CListGroupItem>
                            <CListGroupItem
                                as={Link}
                                href="/question-imports"
                                onClick={() => setSearchVisible(false)}
                                className="d-flex justify-content-between align-items-center text-decoration-none"
                            >
                                Unggah Soal (Word/Excel)
                                <CBadge color="secondary" shape="rounded-pill">
                                    Buka
                                </CBadge>
                            </CListGroupItem>
                            <CListGroupItem
                                as={Link}
                                href="/exams"
                                onClick={() => setSearchVisible(false)}
                                className="d-flex justify-content-between align-items-center text-decoration-none"
                            >
                                Ujian &amp; Jadwal
                                <CBadge color="secondary" shape="rounded-pill">
                                    Buka
                                </CBadge>
                            </CListGroupItem>
                        </CListGroup>
                    </CModalBody>
                </CModal>

                {activeAcademicYear && (
                    <CBadge
                        color="primary"
                        shape="rounded-pill"
                        className="ms-3 d-none d-xl-inline-block"
                    >
                        {activeAcademicYear}
                    </CBadge>
                )}

                <CHeaderNav className="ms-auto">
                    <CNavItem>
                        <CNavLink as={Link} href="/proctoring">
                            <CIcon icon={cilBell} size="lg" />
                        </CNavLink>
                    </CNavItem>
                    <CNavItem>
                        <CNavLink as={Link} href="/exams">
                            <CIcon icon={cilList} size="lg" />
                        </CNavLink>
                    </CNavItem>
                    <CNavItem>
                        <CNavLink as={Link} href="/grading">
                            <CIcon icon={cilEnvelopeOpen} size="lg" />
                        </CNavLink>
                    </CNavItem>
                </CHeaderNav>

                <CHeaderNav>
                    <li className="nav-item py-1">
                        <div className="vr h-100 mx-2 text-body text-opacity-75"></div>
                    </li>
                    <CDropdown variant="nav-item" placement="bottom-end">
                        <CDropdownToggle
                            caret={false}
                            aria-label="Switch color theme"
                        >
                            {colorMode === "dark" ? (
                                <CIcon icon={cilMoon} size="lg" />
                            ) : colorMode === "auto" ? (
                                <CIcon icon={cilContrast} size="lg" />
                            ) : (
                                <CIcon icon={cilSun} size="lg" />
                            )}
                        </CDropdownToggle>
                        <CDropdownMenu>
                            <CDropdownItem
                                active={colorMode === "light"}
                                className="d-flex align-items-center"
                                as="button"
                                type="button"
                                onClick={() => setColorMode("light")}
                            >
                                <CIcon
                                    className="me-2"
                                    icon={cilSun}
                                    size="lg"
                                />{" "}
                                Light
                            </CDropdownItem>
                            <CDropdownItem
                                active={colorMode === "dark"}
                                className="d-flex align-items-center"
                                as="button"
                                type="button"
                                onClick={() => setColorMode("dark")}
                            >
                                <CIcon
                                    className="me-2"
                                    icon={cilMoon}
                                    size="lg"
                                />{" "}
                                Dark
                            </CDropdownItem>
                            <CDropdownItem
                                active={colorMode === "auto"}
                                className="d-flex align-items-center"
                                as="button"
                                type="button"
                                onClick={() => setColorMode("auto")}
                            >
                                <CIcon
                                    className="me-2"
                                    icon={cilContrast}
                                    size="lg"
                                />{" "}
                                Auto
                            </CDropdownItem>
                        </CDropdownMenu>
                    </CDropdown>
                    <li className="nav-item py-1">
                        <div className="vr h-100 mx-2 text-body text-opacity-75"></div>
                    </li>
                    <CDropdown variant="nav-item">
                        <CDropdownToggle
                            className="py-0 pe-0"
                            caret={false}
                            aria-label="User menu"
                        >
                            <CAvatar src={avatar8} size="md" />
                        </CDropdownToggle>
                        <CDropdownMenu className="pt-0">
                            <CDropdownHeader className="bg-body-secondary fw-semibold mb-2">
                                {user?.name ?? "Account"}
                                {user?.role_label && (
                                    <div className="small fw-normal text-body-secondary">
                                        {user.role_label}
                                    </div>
                                )}
                            </CDropdownHeader>
                            <CDropdownItem as={Link} href="/questions">
                                <CIcon icon={cilTask} className="me-2" />
                                Bank Soal
                            </CDropdownItem>
                            <CDropdownItem as={Link} href="/exams">
                                <CIcon icon={cilList} className="me-2" />
                                Ujian &amp; Jadwal
                            </CDropdownItem>
                            <CDropdownHeader className="bg-body-secondary fw-semibold my-2">
                                Settings
                            </CDropdownHeader>
                            <CDropdownItem disabled>
                                <CIcon icon={cilUser} className="me-2" />
                                {user?.email ?? "Profil"}
                            </CDropdownItem>
                            <CDropdownItem as={Link} href="/help">
                                <CIcon icon={cilSettings} className="me-2" />
                                Panduan &amp; Bantuan
                            </CDropdownItem>
                            <CDropdownDivider />
                            <CDropdownItem
                                as="button"
                                type="button"
                                className="text-danger"
                                onClick={handleLogout}
                            >
                                <CIcon
                                    icon={cilAccountLogout}
                                    className="me-2"
                                />
                                Keluar (Logout)
                            </CDropdownItem>
                        </CDropdownMenu>
                    </CDropdown>
                </CHeaderNav>
            </CContainer>
            <CContainer className="px-4" fluid>
                <AppBreadcrumb items={effectiveBreadcrumbs} />
            </CContainer>
            <ConfirmDialog
                visible={logoutDialogVisible}
                title="Keluar dari sistem?"
                message="Sesi Anda akan ditutup dan Anda perlu masuk kembali untuk mengakses dashboard."
                confirmLabel="Ya, keluar"
                onCancel={() => setLogoutDialogVisible(false)}
                onConfirm={confirmLogout}
            />
        </CHeader>
    );
}
