import React, { useEffect, useState } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarRail,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarMenuAction,
} from "@/components/animate-ui/components/radix/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/animate-ui/primitives/radix/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/animate-ui/components/radix/dropdown-menu";
import {
  ChevronRight,
  ChevronsUpDown,
  Folder,
  Forward,
  MoreHorizontal,
  Plus,
  Trash2,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useIsMobile } from "@/hooks/use-mobile";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import sourceCode from "@/config";
import { setPageMeta } from "@/utils/pageMeta";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import { ThemeToggle } from "@/theme/theme-toggle";
import logo from "../img/logo.svg";
import { useProfile } from "@/context/profileContext";
import { useNavigate } from "react-router-dom";
import ImageWithFallback from "@/components/FallbackImage/ImageWithFallback.jsx";
import NotificationPanel from "@/components/header/NotificationPanel";

function DashboardLayout() {
  const isMobile = useIsMobile();
  const location = useLocation();
  const [activeTeam, setActiveTeam] = useState(
    sourceCode?.sidebarData?.teams[0],
  );
  const navigate = useNavigate();

  const { profile, isLoading, error, refetch, clearCache } = useProfile();

  if (!activeTeam) return null;
  useEffect(() => {
    if (sourceCode) {
      setPageMeta({
        title: sourceCode?.projectName,
        description: sourceCode?.projectDescription,
      });
    }
  }, [sourceCode]); // 👈 depend on cfg

  const handleLogout = (e) => {
    e.preventDefault();

    localStorage.clear(); // Clear all localStorage data
    clearCache(); // Clear React Query cache
    console.log("Logout successful");
    navigate("/login", { replace: true });
    console.log("Navigated to login page");
  };

  const isPathActive = (path) => {
    if (!path) return false;
    if (path === "/") return location.pathname === "/";

    return (
      location.pathname === path || location.pathname.startsWith(`${path}/`)
    );
  };

  const isMenuSectionActive = (item) =>
    item?.items?.some((subItem) => isPathActive(subItem.url));

  const sidebarMenuItemClassName =
    "  border-l-transparent text-[var(--foreground)] transition-all duration-200 ease-out hover:bg-white/10 hover:text-white data-[active=true]:border-l-white  data-[active=true]:text-white data-[active=true]:font-bold";

  const sidebarMenuSubItemClassName =
    "  border-l-transparent text-[var(--foreground)] transition-all duration-200 ease-out hover:bg-white/10 hover:text-white data-[active=true]:border-l-white data-[active=true]:bg-sidebar-accent data-[active=true]:text-white data-[active=true]:font-bold";

  return (
    <Zoom>
      <SidebarProvider
        className="glass"
        style={{
          "--sidebar": "transprent",
          "--sidebar-foreground": "var(--foreground)",
          "--sidebar-primary": "var(--foreground)",
          "--sidebar-primary-foreground": "var(--primary)",
          // "--sidebar-accent": "color-mix(in srgb, var(--primary) 84%, black)",
          "--sidebar-accent-foreground": "var(--foreground)",
          // "--sidebar-border": "color-mix(in srgb, var(--foreground) 16%, transparent)",
          "--sidebar-ring": "var(--foreground)",
        }}
      >
        <Sidebar collapsible="icon">
          <SidebarHeader>
            {/* Team Switcher */}
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton
                      size="lg"
                      // className="text-white border-radious:none transition-all duration-200 ease-out hover:bg-white/10 hover:text-white data-[state=open]:bg-white/10 data-[state=open]:text-white"
                      className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                    >
                      <div className="flex aspect-square size-8 items-center justify-center   text-primary-foreground">
                        {/* <activeTeam.logo className="size-4" /> */}
                        <img src={logo} className="w-8 h-8" />
                      </div>

                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold">
                          {sourceCode?.projectName}
                        </span>
                        <span className="truncate text-xs">
                          {activeTeam.plan}
                        </span>
                      </div>
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                    align="start"
                    side={isMobile ? "bottom" : "right"}
                    sideOffset={4}
                  >
                    <DropdownMenuLabel className="text-xs text-muted-foreground">
                      Teams
                    </DropdownMenuLabel>
                    {sourceCode?.sidebarData?.teams.map((team, index) => (
                      <DropdownMenuItem
                        key={team.name}
                        onClick={() => setActiveTeam(team)}
                        className="gap-2 p-2"
                      >
                        <div className="flex size-6 items-center justify-center rounded-sm border">
                          <team.logo className="size-4 shrink-0" />
                        </div>
                        {team.name}
                        <DropdownMenuShortcut>
                          ⌘{index + 1}
                        </DropdownMenuShortcut>
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="gap-2 p-2">
                      <div className="flex size-6 items-center justify-center rounded-md border bg-background">
                        <Plus className="size-4" />
                      </div>
                      <div className="font-medium text-muted-foreground">
                        Add team
                      </div>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <SidebarContent>
            {/* Main Nav */}
            <SidebarGroup>
              <SidebarGroupLabel className="text-white/70">
                Platform
              </SidebarGroupLabel>
              <SidebarMenu>
                {sourceCode?.sidebarData?.navMain.map((item) => (
                  <Collapsible
                    key={`${item.title}-${location.pathname}`}
                    asChild
                    defaultOpen={isMenuSectionActive(item)}
                    className="group/collapsible"
                  >
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          isActive={isMenuSectionActive(item)}
                          className={sidebarMenuItemClassName}
                        >
                          {item.icon && <item.icon className="!w-5 !h-5" />}
                          <span>{item.title}</span>
                          <ChevronRight className="ml-auto transition-transform duration-300 group-data-[state=open]/collapsible:rotate-90" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.items?.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.title}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={isPathActive(subItem.url)}
                                className={sidebarMenuSubItemClassName}
                              >
                                <NavLink
                                  to={subItem.url}
                                  className="hover:no-underline"
                                >
                                  <span>{subItem.title}</span>
                                </NavLink>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                ))}
              </SidebarMenu>
              <SidebarMenu>
                {sourceCode?.sidebarData?.projects.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      asChild
                      isActive={isPathActive(item.url)}
                      className={sidebarMenuItemClassName}
                    >
                      <NavLink to={item.url} className="hover:no-underline">
                        <item.icon className="!w-5 !h-5" />
                        <span>{item.name}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                {sourceCode?.sidebarData?.logout.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      asChild
                      className={sidebarMenuItemClassName}
                    >
                      {item.action === "logout" ? (
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 text-left"
                        >
                          <item.icon />
                          <span>{item.name}</span>
                        </button>
                      ) : (
                        <a href={item.url} className="hover:no-underline">
                          <item.icon />
                          <span>{item.name}</span>
                        </a>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>

            {/* Projects */}
            {/* <SidebarGroup className="group-data-[collapsible=icon]:hidden">
                            <SidebarGroupLabel>Projects</SidebarGroupLabel>

                        </SidebarGroup> */}
          </SidebarContent>
          <div className="flex justify-center mb-3"></div>
          <SidebarFooter >
            {/* User */}
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton
                      size="lg"
                      className="cursor-pointer text-white transition-all duration-200 ease-out hover:bg-white/10 hover:text-white data-[state=open]:bg-white/10 data-[state=open]:text-white"
                      onClick={() => navigate("/profile")}
                    >
                      {/* <Avatar className="h-8 w-8 rounded-lg">
                        <AvatarImage
                          src={profile?.image}
                          alt={sourceCode?.sidebarData?.user.name}
                        />
                        <AvatarFallback className="rounded-lg">
                          CN
                        </AvatarFallback>
                      </Avatar> */}

                      <ImageWithFallback
                        src={profile?.image}
                        name={sourceCode?.sidebarData?.user.name}
                        size={32}
                        alt={sourceCode?.sidebarData?.user.name}
                        className="rounded-lg"
                        fallbackSrc="/images/profile.jpg"
                      />
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold">
                          {profile?.name}
                        </span>
                        <span className="truncate text-xs">
                          {profile?.email}
                        </span>
                      </div>
                      <ChevronsUpDown className="ml-auto size-4" />
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>

        <SidebarInset className="flex flex-col h-screen ">
          <header className="flex h-16 shrink-0 items-center justify-between gap-2 sticky top-0 z-50 glass  !rounded-none" style={{
            boxShadow: "0 5px 15px #acacac40"
          }}>
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              {/* <Breadcrumb>
                                <BreadcrumbList>
                                    <BreadcrumbItem className="hidden md:block">
                                        <BreadcrumbLink href="#">
                                            {sourceCode?.breadcrumbData?.title}
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator className="hidden md:block" />
                                    <BreadcrumbItem>
                                        <BreadcrumbPage>{sourceCode?.breadcrumbData?.page}</BreadcrumbPage>
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb> */}
            </div>
            <div className="pr-2 flex items-center justify-between">
              <NotificationPanel />
              <ThemeToggle />
            </div>
          </header>
          <div className="flex flex-1 flex-col gap-4   pt-0">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </Zoom>
  );
}

export default DashboardLayout;
