import { Link, useLocation } from "react-router-dom";
import { Heart, CalendarIcon, LogIn, LogOut, User, Shield, Building2, PlusCircle, Search, Trophy, LayoutDashboard, Calculator, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const TopNav = () => {
  const { user, profile, roles, signOut } = useAuth();
  const location = useLocation();

  const isHospitalAdmin = roles.includes("hospital_admin");
  const isSuperAdmin = roles.includes("super_admin");

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 glass"
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-primary shadow-lg shadow-primary/20 transition-transform group-hover:scale-105">
            <Heart className="h-4.5 w-4.5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground tracking-tight">
            Health<span className="text-primary">-Link</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <Button variant="ghost" size="sm" asChild className="hidden md:flex">
            <Link to="/doctors" className="flex items-center gap-1.5">
              <Search className="h-4 w-4" />
              <span>Doctors</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild className="hidden md:flex">
            <Link to="/rankings" className="flex items-center gap-1.5">
              <Trophy className="h-4 w-4" />
              <span>Rankings</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild className="hidden md:flex">
            <Link to="/fee-estimator" className="flex items-center gap-1.5">
              <Calculator className="h-4 w-4" />
              <span>Fees</span>
            </Link>
          </Button>
          {user && (
            <>
              <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                <Link to="/dashboard" className="flex items-center gap-1.5">
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                <Link to="/appointments" className="flex items-center gap-1.5">
                  <CalendarIcon className="h-4 w-4" />
                  <span>Appointments</span>
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                <Link to="/messages" className="flex items-center gap-1.5">
                  <MessageCircle className="h-4 w-4" />
                  <span>Messages</span>
                </Link>
              </Button>
              {isHospitalAdmin && (
                <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                  <Link to="/admin" className="flex items-center gap-1.5">
                    <Building2 className="h-4 w-4" />
                    <span>Admin</span>
                  </Link>
                </Button>
              )}
              {isSuperAdmin && (
                <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                  <Link to="/super-admin" className="flex items-center gap-1.5">
                    <Shield className="h-4 w-4" />
                    <span>Super Admin</span>
                  </Link>
                </Button>
              )}
            </>
          )}

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 pl-2">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                      {(profile?.full_name || user.email || "U").charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline text-sm font-medium">
                    {profile?.full_name || user.email?.split("@")[0]}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{profile?.full_name || "User"}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/dashboard"><LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="sm:hidden">
                  <Link to="/appointments"><CalendarIcon className="mr-2 h-4 w-4" /> Appointments</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="md:hidden">
                  <Link to="/doctors"><Search className="mr-2 h-4 w-4" /> Find Doctors</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="md:hidden">
                  <Link to="/rankings"><Trophy className="mr-2 h-4 w-4" /> Rankings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/register-hospital"><PlusCircle className="mr-2 h-4 w-4" /> Register Hospital</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/onboarding"><User className="mr-2 h-4 w-4" /> Health Profile</Link>
                </DropdownMenuItem>
                {isHospitalAdmin && (
                  <DropdownMenuItem asChild className="sm:hidden">
                    <Link to="/admin"><Building2 className="mr-2 h-4 w-4" /> Admin</Link>
                  </DropdownMenuItem>
                )}
                {isSuperAdmin && (
                  <DropdownMenuItem asChild className="sm:hidden">
                    <Link to="/super-admin"><Shield className="mr-2 h-4 w-4" /> Super Admin</Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm" className="font-semibold">
              <Link to="/auth">
                <LogIn className="mr-2 h-4 w-4" /> Sign in
              </Link>
            </Button>
          )}
        </nav>
      </div>
    </motion.header>
  );
};

export default TopNav;
