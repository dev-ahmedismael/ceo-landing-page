"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Menu, X, LogOut, User as UserIcon, LayoutDashboard } from "lucide-react";
import LanguageSwitch from "../common/LanguageSwitch";
import ThemeSwitch from "../common/ThemeSwitch";
import NotificationsButton from "../common/NotificationsButton";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { getAuthenticatedUser, logout } from "@/actions/workspace/user.actions";
import { useAppStore } from "@/providers/StoreProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Navbar() {
  const t = useTranslations();
  const locale = useLocale();

  const setUserStore = useAppStore((state) => state.setUser);
  const clearUserStore = useAppStore((state) => state.clearUser);
  const user = useAppStore((state) => state.user);
  const settings = useAppStore((state) => state.settings);

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const setting = settings?.[0];
  const logoUrl = setting?.logo_url;
  const siteTitle = setting?.title?.[locale] || setting?.title?.["en"] || "CEO App";

  React.useEffect(() => {
    const fetchUser = async () => {
      const result = await getAuthenticatedUser();
      if (result.success) {
        setUserStore(result.data);
      } else {
        clearUserStore();
      }
    };

    fetchUser();
  }, [setUserStore, clearUserStore]);

  const handleLogout = async () => {
    await logout();
    clearUserStore();
    window.location.href = `${process.env.NEXT_PUBLIC_AUTH_URL}`;
  };

  const userFallback = user?.first_name
    ? user.first_name.slice(0, 1).toUpperCase() +
    (user.last_name?.slice(0, 1).toUpperCase() || "")
    : "US";

  const dashboardUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL;
  const authUrl = process.env.NEXT_PUBLIC_AUTH_URL;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-4 md:px-8">
        {/* Start: Logo and Site Name */}
        <a href={`/${locale}`} className="flex items-center gap-2">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={siteTitle}
              className="h-8 w-8 object-contain rounded"
            />
          ) : (
            <div className="h-8 w-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
              C
            </div>
          )}
          <span className="font-bold text-lg tracking-tight hidden sm:block">
            {siteTitle}
          </span>
        </a>

        {/* End: Navigation Actions */}
        <div className="flex items-center gap-4">
          {/* Notifications stays visible on all screens */}
          <NotificationsButton />

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
            <LanguageSwitch />
            <ThemeSwitch />

            {user && Array.isArray(user.tenants) && user.tenants.length > 0 && (
              <Button variant="outline" size="sm">
                <a href={`${dashboardUrl}/${locale}`} className="flex items-center gap-2">
                  <LayoutDashboard className="h-4 w-4" />
                  <span>{locale === "ar" ? "لوحة التحكم" : "Control Panel"}</span>
                </a>
              </Button>
            )}

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="cursor-pointer outline-none">
                  <Avatar className="h-9 w-9 border transition hover:opacity-90">
                    {user?.avatar && (
                      <AvatarImage
                        src={user.avatar}
                        alt={user.first_name || "User Avatar"}
                      />
                    )}
                    <AvatarFallback className="bg-muted text-xs">
                      {userFallback}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {user.first_name} {user.last_name}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer">
                    <a href={`${dashboardUrl}/${locale}/profile`} className="flex w-full items-center gap-2">
                      <UserIcon className="h-4 w-4" />
                      <span>{t("common.profile") || "Profile"}</span>
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer text-destructive focus:text-destructive flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{t("common.logout") || "Logout"}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost">
                  <a href={`${authUrl}/${locale}/login`}>
                    {t("common.login") || "Login"}
                  </a>
                </Button>
                <Button>
                  <a href={`${authUrl}/${locale}/register`}>
                    {t("common.register") || "Register"}
                  </a>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer/Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b bg-background px-4 py-4 space-y-4 shadow-lg animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between py-2 border-b">
            <span className="text-sm font-medium text-muted-foreground">
              {t("common.preferences") || "Preferences"}
            </span>
            <div className="flex gap-2">
              <LanguageSwitch />
              <ThemeSwitch />
            </div>
          </div>

          {user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 px-1">
                <Avatar className="h-10 w-10 border">
                  {user?.avatar && (
                    <AvatarImage
                      src={user.avatar}
                      alt={user.first_name || "User Avatar"}
                    />
                  )}
                  <AvatarFallback className="bg-muted text-sm">
                    {userFallback}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                {user && Array.isArray(user.tenants) && user.tenants.length > 0 && (
                  <Button variant="outline" className="w-full justify-start gap-2 col-span-2">
                    <a href={`${dashboardUrl}/${locale}`} className="flex w-full items-center gap-2">
                      <LayoutDashboard className="h-4 w-4" />
                      <span>{locale === "ar" ? "لوحة التحكم" : "Control Panel"}</span>
                    </a>
                  </Button>
                )}
                <Button variant="outline" className="w-full justify-start gap-2">
                  <a href={`${dashboardUrl}/${locale}/profile`} className="flex w-full items-center gap-2">
                    <UserIcon className="h-4 w-4" />
                    <span>{t("common.profile") || "Profile"}</span>
                  </a>
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleLogout}
                  className="w-full justify-start gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t("common.logout") || "Logout"}</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Button variant="outline" className="w-full">
                <a href={`${authUrl}/${locale}/login`} className="w-full text-center">
                  {t("common.login") || "Login"}
                </a>
              </Button>
              <Button className="w-full">
                <a href={`${authUrl}/${locale}/register`} className="w-full text-center">
                  {t("common.register") || "Register"}
                </a>
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
