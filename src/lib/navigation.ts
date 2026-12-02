import {
  Bell,
  Compass,
  Home,
  MessageCircle,
  Plus,
  User,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const homeNav: NavItem = { label: "Home", href: "/", icon: Home };
const exploreNav: NavItem = { label: "Explore", href: "/explore", icon: Compass };
const notificationsNav: NavItem = {
  label: "Notifications",
  href: "/notifications",
  icon: Bell,
};
const messagesNav: NavItem = {
  label: "Messages",
  href: "/messages",
  icon: MessageCircle,
};
const profileNav: NavItem = { label: "Profile", href: "/profile", icon: User };

export const createNavItem: NavItem = {
  label: "Create",
  href: "/create",
  icon: Plus,
};

/** Desktop navigation keeps Notifications; Create sits beside Explore. */
export const sidebarNav: NavItem[] = [
  homeNav,
  exploreNav,
  createNavItem,
  notificationsNav,
  messagesNav,
  profileNav,
];

/**
 * Mobile bottom navigation. Notifications moved to the top bar, so Create
 * takes its place in the five-tab bar.
 */
export const bottomNav: NavItem[] = [
  homeNav,
  exploreNav,
  createNavItem,
  messagesNav,
  profileNav,
];

/** Returns true when the given route should be highlighted in navigation. */
export function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
