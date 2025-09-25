import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Avatar, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { LogOut } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { setUser } from "@/redux/authSlice";

const Navbar = () => {
  const { user } = useSelector((store) => store.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logoutHandler = () => {
    dispatch(setUser(null));
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    navigate("/login");
    toast.success("Logged out successfully");
  };

  return (
    <div className="bg-white">
      <div className="flex items-center justify-between mx-auto max-w-7xl h-16">
        {/* Logo */}
        <h1 className="text-2xl font-bold">
          <span className="text-[#6B3AC2]"> Career </span>
          <span className="text-[#FA4F09]">Hub</span>
        </h1>

        <div className="flex items-center gap-10">
          {/* Nav links */}
          <ul className="flex font-medium items-center gap-6">
            {user?.role === "Recruiter" ? (
              <>
                <li><Link to="/admin/companies">Companies</Link></li>
                <li><Link to="/admin/jobs">Jobs</Link></li>
              </>
            ) : (
              <>
                <li><Link to="/Home">Home</Link></li>
                <li><Link to="/Browse">Browse</Link></li>
                <li><Link to="/Jobs">Jobs</Link></li>
              </>
            )}
          </ul>

          {/* Auth section */}
          {!user ? (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="outline">Login</Button>
              </Link>
              <Link to="/register">
                <Button className="bg-red-600 hover:bg-red-700">Register</Button>
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <Avatar className="cursor-pointer">
                <AvatarImage
                  src={user?.profile?.profilePhoto || ""}
                  alt={user?.fullname || "User Avatar"}
                />
              </Avatar>

              {/* Logout button always visible */}
              <Button
                onClick={logoutHandler}
                className="flex items-center gap-2 bg-blue-500 text-white hover:bg-blue-600"
              >
                <LogOut className="w-4 h-4" /> Logout
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
