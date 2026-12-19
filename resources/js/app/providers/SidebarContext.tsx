import { createContext, useContext, useState, type ReactNode } from 'react';

interface SidebarContextValue {
    sidebarShow: boolean;
    sidebarUnfoldable: boolean;
    setSidebarShow: (show: boolean) => void;
    toggleSidebarShow: () => void;
    toggleSidebarUnfoldable: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
    const [sidebarShow, setSidebarShow] = useState(true);
    const [sidebarUnfoldable, setSidebarUnfoldable] = useState(false);

    return (
        <SidebarContext.Provider
            value={{
                sidebarShow,
                sidebarUnfoldable,
                setSidebarShow,
                toggleSidebarShow: () => setSidebarShow((prev) => !prev),
                toggleSidebarUnfoldable: () =>
                    setSidebarUnfoldable((prev) => !prev),
            }}
        >
            {children}
        </SidebarContext.Provider>
    );
}

export function useSidebar(): SidebarContextValue {
    const context = useContext(SidebarContext);
    if (!context) {
        throw new Error('useSidebar harus digunakan di dalam SidebarProvider.');
    }

    return context;
}
