"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logoutAdmin } from "@/components/auth/adminAuth";
import { useAdminAuthenticated } from "@/components/auth/useAdminAuthenticated";
import Button from "@/components/ui/Button";
import Image from "next/image";
import { useRef } from "react";
import { Menu, X } from "lucide-react";

export type NavbarItem = {
  label: string;
  href: string;
};

export type NavbarProps = {
  logo?: string;
  items?: NavbarItem[];
};

const defaultItems: NavbarItem[] = [
  { label: "Inicio", href: "/" },
  { label: "Propiedades", href: "/propiedades" },
  { label: "Servicios", href: "/servicios" },
  { label: "Conocénos", href: "/conocenos" },
  { label: "Contacto", href: "/contacto" },
];

export default function Navbar({
  logo = "Medde Paddilla",
  items = defaultItems,
}: NavbarProps) {
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const authenticated = useAdminAuthenticated();

  function closeMenu() {
    if (mobileMenu.current) mobileMenu.current.open = false;
  }

  const links = (
    <>
      {[
        ...items.filter((item) => authenticated || !/^\/admin(?:\/|$)/.test(item.href)),
        ...(authenticated && !items.some((item) => item.href === "/admin/propiedades")
          ? [{ label: "Administrar propiedades", href: "/admin/propiedades" }]
          : []),
      ].map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.href === pathname ? "page" : undefined}
          className={`rounded px-4 py-2.5 text-base font-medium lg:px-2 lg:text-sm xl:px-4 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B71C1C] ${item.href === pathname ? "text-[#B71C1C]" : "text-black hover:text-[#B71C1C]"}`}
          onClick={closeMenu}
        >
          {item.label}
        </Link>
      ))}
      {authenticated && (
        <Button
          type="button"
          size="md"
          className="w-full lg:w-auto"
          onClick={() => {
            logoutAdmin();
            closeMenu();
            router.replace("/");
          }}
        >
          Cerrar sesión
        </Button>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-[55] border-b border-black/10 bg-white shadow-sm lg:z-50">
      <nav
        aria-label="Navegacion principal"
        className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8"
      >
        <Link
          href="/"
          className="px-0 py-1 transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B71C1C]"
          onClick={closeMenu}
        >
          <Image
            src="/logo/logoprincipal.png"
            alt={logo}
            width={2172}
            height={724}
            sizes="(min-width: 1024px) 216px, (min-width: 640px) 180px, 144px"
            className="h-auto w-36 sm:w-45 lg:w-54"
            priority
          />
        </Link>

        <details ref={mobileMenu} className="group lg:hidden">
          <summary
            aria-label="Menú principal"
            aria-controls="main-navigation"
            className="flex h-11 w-11 cursor-pointer list-none items-center justify-center touch-manipulation rounded-md text-black transition hover:bg-black/5 hover:text-[#B71C1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B71C1C] [&::-webkit-details-marker]:hidden"
          >
            <Menu aria-hidden="true" className="h-6 w-6 group-open:hidden" strokeWidth={1.8} />
            <X aria-hidden="true" className="hidden h-6 w-6 group-open:block" strokeWidth={1.8} />
          </summary>
          <div id="main-navigation" className="absolute left-0 right-0 top-full z-10 flex max-h-[calc(100dvh-4.5rem)] flex-col gap-1 overflow-y-auto border-b border-black/10 bg-white px-6 py-4 shadow-sm">
            {links}
          </div>
        </details>

        <div className="hidden lg:flex lg:items-center lg:gap-1 xl:gap-4">
          {links}
        </div>
      </nav>
    </header>
  );
}
