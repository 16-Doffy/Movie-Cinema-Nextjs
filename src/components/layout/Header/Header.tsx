// import React, { useState } from "react";
// import Link from "next/link";
// import Image from "next/image";
// import { useRouter } from "next/router";
// import { HeaderProps } from "./Header.types";
// import { headerStyles } from "./Header.styles";
// import {
//   Bars3Icon as MenuIcon,
//   XMarkIcon as XIcon,
// } from "@heroicons/react/24/outline";

// const Header: React.FC<HeaderProps> = ({
//   user,
//   isAuthenticated,
//   onLogout,
//   onProfileClick,
//   onLoginClick,
//   onRegisterClick,
// }) => {
//   const router = useRouter();
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

//   const navigation = [
//     { name: "Home", href: "/" },
//     { name: "Flights", href: "/flights" },
//     { name: "Bookings", href: "/bookings" },
//     { name: "About", href: "/about" },
//   ];

//   const toggleMobileMenu = () => {
//     setIsMobileMenuOpen(!isMobileMenuOpen);
//   };

//   const toggleUserMenu = () => {
//     setIsUserMenuOpen(!isUserMenuOpen);
//   };

//   return (
//     <header className={headerStyles.container}>
//       <div className={headerStyles.content}>
//         <nav className={headerStyles.nav}>
//           <div className="flex items-center">
//             <Link href="/" className={headerStyles.logo}>
//               <span className={headerStyles.logoText}>FlightBooker</span>
//             </Link>
//           </div>

//           {/* Desktop Navigation */}
//           <div className={headerStyles.menu}>
//             {navigation.map((item) => (
//               <Link
//                 key={item.name}
//                 href={item.href}
//                 className={`${headerStyles.menuItem} ${
//                   router.pathname === item.href
//                     ? headerStyles.activeMenuItem
//                     : ""
//                 }`}
//               >
//                 {item.name}
//               </Link>
//             ))}
//           </div>

//           {/* User Menu */}
//           <div className="flex items-center">
//             {isAuthenticated ? (
//               <div className={headerStyles.userMenu}>
//                 <button
//                   onClick={toggleUserMenu}
//                   className={headerStyles.userMenuButton}
//                 >
//                   {user?.avatar ? (
//                     <Image
//                       src={user.avatar}
//                       alt={user.name}
//                       width={32}
//                       height={32}
//                       className={headerStyles.userAvatar}
//                     />
//                   ) : (
//                     <div className={headerStyles.userAvatar}>
//                       {user?.name.charAt(0).toUpperCase()}
//                     </div>
//                   )}
//                 </button>

//                 {isUserMenuOpen && (
//                   <div className={headerStyles.userMenuItems}>
//                     <button
//                       onClick={onProfileClick}
//                       className={headerStyles.userMenuItem}
//                     >
//                       Your Profile
//                     </button>
//                     {user?.role === "admin" && (
//                       <Link href="/admin" className={headerStyles.userMenuItem}>
//                         Admin Dashboard
//                       </Link>
//                     )}
//                     <button
//                       onClick={onLogout}
//                       className={headerStyles.userMenuItem}
//                     >
//                       Sign out
//                     </button>
//                   </div>
//                 )}
//               </div>
//             ) : (
//               <div className={headerStyles.authButtons}>
//                 <button
//                   onClick={onLoginClick}
//                   className={headerStyles.authButton}
//                 >
//                   Sign in
//                 </button>
//                 <button
//                   onClick={onRegisterClick}
//                   className={headerStyles.authButton}
//                 >
//                   Register
//                 </button>
//               </div>
//             )}

//             {/* Mobile menu button */}
//             <button
//               onClick={toggleMobileMenu}
//               className={headerStyles.mobileMenuButton}
//             >
//               {isMobileMenuOpen ? (
//                 <XIcon className="h-6 w-6" />
//               ) : (
//                 <MenuIcon className="h-6 w-6" />
//               )}
//             </button>
//           </div>
//         </nav>

//         {/* Mobile menu */}
//         {isMobileMenuOpen && (
//           <div className={headerStyles.mobileMenu}>
//             {navigation.map((item) => (
//               <Link
//                 key={item.name}
//                 href={item.href}
//                 className={headerStyles.mobileMenuItem}
//               >
//                 {item.name}
//               </Link>
//             ))}
//           </div>
//         )}
//       </div>
//     </header>
//   );
// };

// export default Header;
