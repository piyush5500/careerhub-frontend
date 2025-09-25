import React, { useEffect, useState } from "react";
import Navbar from "../components_lite/Navbar";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { useNavigate } from "react-router-dom";
import { RadioGroup } from "../ui/radio-group";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { USER_API_ENDPOINT } from "@/utils/data.js";
import { useDispatch, useSelector } from "react-redux";
import { setLoading, setUser } from "@/redux/authSlice";

const Login = () => {
  const [input, setInput] = useState({
    email: "",
    password: "",
    role: "",
  });
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, user } = useSelector((store) => store.auth);

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      dispatch(setLoading(true));
      const res = await axios.post(`${USER_API_ENDPOINT}/login`, input, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });
      console.log("Login API response:", JSON.stringify(res.data, null, 2)); // Detailed debug
      if (res.data.success) {
        // Handle potential response structure variations
        const userData = res.data.user || res.data.userData || res.data.data;
        if (!userData) {
          console.error("No user data in login response");
          toast.error("No user data returned. Please contact support.");
          return;
        }
        console.log("Login dispatching setUser with:", JSON.stringify(userData, null, 2)); // Debug
        dispatch(setUser(userData));
        if (res.data.token) {
          localStorage.setItem("token", res.data.token);
          console.log("Token saved:", res.data.token); // Debug
        } else {
          console.warn("No token in login response");
          toast.warning("No token received. Authentication may not persist.");
        }
        navigate("/");
        toast.success(res.data.message || "Logged in successfully");
      } else {
        console.error("Login failed:", res.data.message);
        toast.error(res.data.message || "Login failed");
      }
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      dispatch(setLoading(false));
    }
  };

  // // Optional: Test with mock user (uncomment to test)
  // const submitHandler = async (e) => {
  //   e.preventDefault();
  //   try {
  //     dispatch(setLoading(true));
  //     const mockUser = {
  //       fullname: "Test User",
  //       role: "Student",
  //       profile: { bio: "Test Bio", profilePhoto: "https://example.com/avatar.jpg" }
  //     };
  //     console.log("Using mock user:", JSON.stringify(mockUser, null, 2));
  //     dispatch(setUser(mockUser));
  //     localStorage.setItem("token", "mock-token");
  //     navigate("/");
  //     toast.success("Logged in with mock user");
  //   } catch (error) {
  //     console.error("Mock login error:", error);
  //     toast.error("Mock login failed");
  //   } finally {
  //     dispatch(setLoading(false));
  //   }
  // };

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      console.log("Login checking token:", token); // Debug
      if (token && !user) {
        try {
          const res = await axios.get(`${USER_API_ENDPOINT}/me`, {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          });
          console.log("Login fetch user response:", JSON.stringify(res.data, null, 2)); // Debug
          const userData = res.data.user || res.data.userData || res.data.data;
          if (res.data.success && userData) {
            console.log("Login dispatching setUser with:", JSON.stringify(userData, null, 2)); // Debug
            dispatch(setUser(userData));
          } else {
            console.error("No user data in /me response:", JSON.stringify(res.data, null, 2));
            localStorage.removeItem("token");
            toast.error("Invalid session. Please log in again.");
          }
        } catch (error) {
          console.error("Login fetch user error:", error.response?.data || error.message);
          localStorage.removeItem("token");
          toast.error("Failed to fetch user data. Please log in again.");
        }
      } else {
        console.log("No token or user already set in Login useEffect");
      }
    };
    fetchUser();
  }, [dispatch, user]);

  return (
    <div>
      <Navbar />
      <div className="flex items-center justify-center max-w-7xl mx-auto">
        <form
          onSubmit={submitHandler}
          className="w-1/2 border border-gray-500 rounded-md p-4 my-10"
        >
          <h1 className="font-bold text-xl mb-5 text-center text-blue-600">
            Login
          </h1>
          <div className="my-2">
            <Label>Email</Label>
            <Input
              type="email"
              value={input.email}
              name="email"
              onChange={changeEventHandler}
              placeholder="johndoe@gmail.com"
            />
          </div>
          <div className="my-2">
            <Label>Password</Label>
            <Input
              type="password"
              value={input.password}
              name="password"
              onChange={changeEventHandler}
              placeholder="********"
            />
          </div>

          <div className="flex items-center justify-between">
            <RadioGroup className="flex items-center gap-4 my-5">
              <div className="flex items-center space-x-2">
                <Input
                  type="radio"
                  name="role"
                  value="Student"
                  checked={input.role === "Student"}
                  onChange={changeEventHandler}
                  className="cursor-pointer"
                />
                <Label htmlFor="r1">Student</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Input
                  type="radio"
                  name="role"
                  value="Recruiter"
                  checked={input.role === "Recruiter"}
                  onChange={changeEventHandler}
                  className="cursor-pointer"
                />
                <Label htmlFor="r2">Recruiter</Label>
              </div>
            </RadioGroup>
          </div>

          {loading ? (
            <div className="flex items-center justify-center my-10">
              <div className="spinner-border text-blue-600" role="status">
                <span className="sr-only">Loading...</span>
              </div>
            </div>
          ) : (
            <button
              type="submit"
              className="w-3/4 py-3 my-3 text-white flex items-center justify-center max-w-7xl mx-auto bg-blue-600 hover:bg-blue-800/90 rounded-md"
            >
              Login
            </button>
          )}

          <div>
            <p className="text-gray-700 text-center my-2">
              Create new Account{" "}
              <Link to="/register" className="text-blue-700">
                <button className="w-1/2 py-3 my-3 text-white flex items-center justify-center max-w-7xl mx-auto bg-green-600 hover:bg-green-800/90 rounded-md">
                  Register
                </button>
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;