 export interface SidebarLink {
  name: string;
  href: string;
  isActive?: boolean;
}

export interface SidebarProps {
  links: SidebarLink[];
  isSidebarOpen: boolean;
  onClose: () => void; 
}
