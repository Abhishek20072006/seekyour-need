

import React, { useEffect, useRef, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import {

  ArrowRight,

  Search,

  MapPin,

  Wrench,

  Zap,

  Sparkles,

  Paintbrush,

  Hammer,

  Laptop,

  Snowflake,

  ShieldCheck,

  Users,

  Clock,

  Star,

  CheckCircle2,

  Menu,

  X,

  UserRound,

  LogOut,

  Handshake,

  CalendarDays,

  BriefcaseBusiness,

  ClipboardList,

  RefreshCw,
  ChevronDown,
} from "lucide-react";

import { getCurrentUser, getMyServiceRequests, logoutUser } from "../lib/auth";
import { KARNATAKA_SERVICE_AREAS } from "../lib/serviceAreas";

import "animate.css";



const services = [

  {

    name: "Plumbing",

    description: "Repairs, leaks and installations",

    icon: Wrench,

    color: "bg-blue-50 text-blue-600",

  },

  {

    name: "Electrical",

    description: "Electrical repairs and wiring",

    icon: Zap,

    color: "bg-amber-50 text-amber-600",

  },

  {

    name: "Home Cleaning",

    description: "Keep your home fresh and clean",

    icon: Sparkles,

    color: "bg-emerald-50 text-emerald-600",

  },

  {

    name: "Painting",

    description: "Professional painting services",

    icon: Paintbrush,

    color: "bg-purple-50 text-purple-600",

  },

  {

    name: "Carpentry",

    description: "Furniture and woodwork services",

    icon: Hammer,

    color: "bg-orange-50 text-orange-600",

  },

  {

    name: "IT Support",

    description: "Computer and technical assistance",

    icon: Laptop,

    color: "bg-indigo-50 text-indigo-600",

  },

  {

    name: "AC Repair",

    description: "Cooling and appliance maintenance",

    icon: Snowflake,

    color: "bg-cyan-50 text-cyan-600",

  },

  {

    name: "Other Services",

    description: "Find help for everyday tasks",

    icon: Handshake,

    color: "bg-pink-50 text-pink-600",

  },

];

function SearchDropdown({ id, value, onChange, options, placeholder, label, icon: Icon }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef(null);
  const listId = `${id}-options`;
  const filteredOptions = options
    .filter((option) =>
      option.toLowerCase().includes(value.trim().toLowerCase())
    )
    .slice(0, 8);

  function chooseOption(option) {
    onChange(option);
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown" && filteredOptions.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((current) =>
        Math.min(current + 1, filteredOptions.length - 1)
      );
    } else if (event.key === "ArrowUp" && filteredOptions.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter" && isOpen && filteredOptions.length > 0) {
      event.preventDefault();
      chooseOption(filteredOptions[activeIndex >= 0 ? activeIndex : 0]);
    } else if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div className="relative">
      <Icon
        size={19}
        aria-hidden="true"
        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-label={label}
        aria-autocomplete="list"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-activedescendant={
          isOpen && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
        }
        autoComplete="off"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setIsOpen(true);
          setActiveIndex(-1);
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-11 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
      />
      <button
        type="button"
        aria-label={`Show ${label.toLowerCase()} suggestions`}
        aria-expanded={isOpen}
        aria-controls={listId}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          if (isOpen) {
            setIsOpen(false);
            inputRef.current?.blur();
          } else {
            setIsOpen(true);
            inputRef.current?.focus();
          }
        }}
        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
      >
        <ChevronDown
          size={18}
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {isOpen && (
        <div
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-1 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <button
                id={`${listId}-${index}`}
                key={option}
                type="button"
                role="option"
                aria-selected={value === option}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => chooseOption(option)}
                className={`block w-full rounded-lg px-3 py-2.5 text-left text-sm text-slate-700 ${
                  activeIndex === index
                    ? "bg-blue-50 text-blue-800"
                    : "hover:bg-slate-50"
                }`}
              >
                {option}
              </button>
            ))
          ) : (
            <p className="px-3 py-2.5 text-sm text-slate-500">
              No matching options
            </p>
          )}
        </div>
      )}
    </div>
  );
}



const Home = () => {

  const navigate = useNavigate();



  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const [location, setLocation] = useState("");
  const [district, setDistrict] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [customerRequests, setCustomerRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState("");
  const userRole = String(
    currentUser?.role || currentUser?.accountType || currentUser?.userType || ""
  ).toLowerCase();
  const accountPath =
    userRole === "worker" ? "/worker-tracking" : "/my-requests";
  const accountLabel =
    userRole === "worker" ? "Worker Dashboard" : "My Requests";



  // Keep the navbar synchronized with login, signup and logout.

  useEffect(() => {

    const updateUser = () => setCurrentUser(getCurrentUser());



    window.addEventListener("seekyourneed-auth-change", updateUser);

    window.addEventListener("storage", updateUser);

    window.addEventListener("focus", updateUser);



    return () => {

      window.removeEventListener("seekyourneed-auth-change", updateUser);

      window.removeEventListener("storage", updateUser);

      window.removeEventListener("focus", updateUser);

    };

  }, []);

  useEffect(() => {
    if (userRole !== "customer" || !currentUser?.id) {
      setCustomerRequests([]);
      setRequestsError("");
      return;
    }

    let isMounted = true;

    async function loadCustomerRequests() {
      setRequestsLoading(true);
      setRequestsError("");
      try {
        const requests = await getMyServiceRequests();
        if (isMounted) {
          setCustomerRequests(Array.isArray(requests) ? requests : []);
        }
      } catch (err) {
        if (isMounted) {
          setRequestsError(err.message || "Unable to load your requests.");
        }
      } finally {
        if (isMounted) setRequestsLoading(false);
      }
    }

    loadCustomerRequests();
    window.addEventListener("focus", loadCustomerRequests);

    return () => {
      isMounted = false;
      window.removeEventListener("focus", loadCustomerRequests);
    };
  }, [currentUser?.id, userRole]);



  const handleLogout = () => {

    logoutUser();

    setCurrentUser(null);

    setMobileMenuOpen(false);

    navigate("/", { replace: true });

  };



  const handleSearch = (event) => {

    event.preventDefault();



    navigate("/workers", {

      state: {

        searchTerm: searchTerm.trim(),

        location: location.trim(),
        district: district.trim(),

      },

    });

  };

  const handleUseCurrentLocation = async () => {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Current location is not available in this browser.");
      return;
    }

    setLocationLoading(true);

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 60000,
        });
      });

      const reverseGeocodeUrl = new URL(
        "https://nominatim.openstreetmap.org/reverse"
      );
      reverseGeocodeUrl.search = new URLSearchParams({
        format: "jsonv2",
        addressdetails: "1",
        zoom: "14",
        lat: String(position.coords.latitude),
        lon: String(position.coords.longitude),
        "accept-language": "en",
      }).toString();

      const response = await fetch(reverseGeocodeUrl, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        throw new Error("The location service could not find your district.");
      }

      const result = await response.json();
      const address = result.address || {};
      const detectedDistrict =
        address.state_district || address.county || address.district || "";
      const area =
        address.neighbourhood ||
        address.suburb ||
        address.quarter ||
        address.village ||
        address.hamlet ||
        "";
      const city =
        address.city ||
        address.town ||
        address.municipality ||
        address.city_district ||
        "";
      const detectedLocation = [
        area,
        city,
        detectedDistrict,
      ]
        .filter((value, index, values) => value && values.indexOf(value) === index)
        .join(", ");

      if (!detectedLocation) {
        throw new Error("No city, area, or district was found for your location.");
      }

      setLocation(detectedLocation);
      setDistrict(detectedDistrict);
    } catch (error) {
      if (error?.code === 1) {
        setLocationError("Location permission was denied. Allow access and try again.");
      } else if (error?.code === 2) {
        setLocationError("Your current location could not be determined.");
      } else if (error?.code === 3) {
        setLocationError("The location request timed out. Please try again.");
      } else {
        setLocationError(error.message || "Unable to detect your current district.");
      }
    } finally {
      setLocationLoading(false);
    }
  };

  const serviceLocationSuggestions = [
    ...new Set(
      Object.entries(KARNATAKA_SERVICE_AREAS).flatMap(([city, areas]) => [
        city,
        ...areas.map((area) => `${area}, ${city}`),
      ])
    ),
  ];



  const navItems = [

    { label: "Home", path: "/" },

    { label: "Find Workers", path: "/workers" },

    { label: "Services", path: "/services" },

    ...(userRole === "customer"
      ? [{ label: "My Requests", path: "/my-requests" }]
      : []),

    { label: "About Us", path: "/about" },

  ];



  const actionButtonClass =

    "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-blue-700";

  function formatRequestDate(date) {
    if (!date) return "Date not selected";
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const [year, month, day] = date.split("-").map(Number);
      return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    }
    const parsed = new Date(date);
    return Number.isNaNaN(parsed.getTime())
      ? date
      : parsed.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
  }

  function getRequestStatusClass(status) {
    if (["Cancelled", "Rejected"].includes(status)) {
      return "bg-red-100 text-red-700";
    }
    if (status === "Completed") return "bg-purple-100 text-purple-700";
    if (status === "In Progress") return "bg-blue-100 text-blue-700";
    if (status === "Accepted") return "bg-green-100 text-green-700";
    return "bg-amber-100 text-amber-800";
  }



  return (

    <div className="min-h-screen overflow-x-hidden bg-white text-slate-900">

      {/* NAVBAR */}

      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">

        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">

          {/* Text-only brand */}

          <Link

            to="/"

            onClick={() => setMobileMenuOpen(false)}

            className="shrink-0 text-xl font-extrabold tracking-tight text-blue-700 sm:text-2xl"

          >

            SeekYourNeed

          </Link>



          {/* Desktop links */}

          <div className="hidden items-center gap-6 lg:flex">

            {navItems.map((item) => (

              <Link

                key={item.path}

                to={item.path}

                className={`text-sm font-medium transition ${

                  item.path === "/"

                    ? "text-blue-700"

                    : "text-slate-600 hover:text-blue-700"

                }`}

              >

                {item.label}

              </Link>

            ))}

          </div>



          {/* Right corner account actions */}

          <div className="hidden items-center gap-3 lg:flex">

            {currentUser ? (

              <>

                <Link

                  to={accountPath}

                  title="Open your dashboard"

                  className="flex max-w-52 items-center gap-2 rounded-full border border-blue-100 bg-blue-50 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"

                >

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">

                    {currentUser.fullName?.charAt(0).toUpperCase() || "U"}

                  </span>



                  <span className="truncate">

                    {currentUser.fullName}

                  </span>

                </Link>



                <button

                  type="button"

                  onClick={handleLogout}

                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"

                >

                  <LogOut size={16} />

                  Logout

                </button>

              </>

            ) : (

              <>

                <Link

                  to="/login"

                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"

                >

                  Login

                </Link>



                <Link
                  to="/admin-login"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                >
                  <ShieldCheck size={16} />
                  Admin Portal
                </Link>

                <Link to="/register" className={actionButtonClass}>

                  Get Started

                  <ArrowRight size={16} />

                </Link>

              </>

            )}

          </div>



          {/* Mobile menu toggle */}

          <button

            type="button"

            onClick={() => setMobileMenuOpen((open) => !open)}

            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}

            aria-expanded={mobileMenuOpen}

            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"

          >

            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}

          </button>

        </nav>



        {/* Mobile menu */}

        {mobileMenuOpen && (

          <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg lg:hidden sm:px-6">

            <div className="mx-auto flex max-w-7xl flex-col gap-1">

              {navItems.map((item) => (

                <Link

                  key={item.path}

                  to={item.path}

                  onClick={() => setMobileMenuOpen(false)}

                  className={`rounded-xl px-4 py-3 text-sm font-medium transition ${

                    item.path === "/"

                      ? "bg-blue-50 text-blue-700"

                      : "text-slate-600 hover:bg-slate-50 hover:text-blue-700"

                  }`}

                >

                  {item.label}

                </Link>

              ))}



              <div className="mt-3 border-t border-slate-100 pt-4">

                {currentUser ? (

                  <div className="space-y-3">

                    <Link

                      to={accountPath}

                      onClick={() => setMobileMenuOpen(false)}

                      className="flex items-center gap-3 rounded-xl bg-blue-50 p-3 text-blue-700"

                    >

                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">

                        {currentUser.fullName?.charAt(0).toUpperCase() || "U"}

                      </span>

                      <span className="min-w-0">

                        <span className="block text-xs text-blue-600">

                          Signed in as

                        </span>

                        <span className="block truncate font-semibold">

                          {currentUser.fullName}

                        </span>

                      </span>

                    </Link>



                    <button

                      type="button"

                      onClick={handleLogout}

                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-red-50 hover:text-red-600"

                    >

                      <LogOut size={17} />

                      Logout

                    </button>

                  </div>

                ) : (

                  <div className="flex flex-col gap-3">

                    <Link

                      to="/login"

                      onClick={() => setMobileMenuOpen(false)}

                      className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700"

                    >

                      Login

                    </Link>



                    <Link
                      to="/admin-login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                    >
                      <ShieldCheck size={17} />
                      Admin Portal
                    </Link>

                    <Link

                      to="/register"

                      onClick={() => setMobileMenuOpen(false)}

                      className={`${actionButtonClass} w-full`}

                    >

                      Get Started

                      <ArrowRight size={16} />

                    </Link>

                  </div>

                )}

              </div>

            </div>

          </div>

        )}

      </header>



      {/* HERO */}

      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/80 via-white to-white">

        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />

        <div className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full bg-indigo-200/25 blur-3xl" />



        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8 lg:py-24">

          <div className="animate__animated animate__fadeInLeft">

            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-medium text-blue-700 shadow-sm">

              <ShieldCheck size={17} />

              Trusted local service connections

            </div>



            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">

              Find the right help,

              <span className="mt-1 block text-blue-600">

                right near you.

              </span>

            </h1>



            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">

              A Reliable Platform to Find Skilled Workers Near You.

              Discover, compare, and connect with local professionals for

              your everyday needs.

            </p>



            {currentUser && (

              <p className="mt-4 text-sm font-medium text-blue-700">

                Welcome back, {currentUser.fullName}!

              </p>

            )}



            <form

              onSubmit={handleSearch}

              className="mt-8 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-200/40 sm:p-4"

            >

              <div className="grid gap-3 sm:grid-cols-2">

                <SearchDropdown
                  id="home-service-search"
                  value={searchTerm}
                  onChange={setSearchTerm}
                  options={services.map((service) => service.name)}
                  placeholder="What service do you need?"
                  label="Search for a service or worker"
                  icon={Search}
                />

                <SearchDropdown
                  id="home-location-search"
                  value={location}
                  onChange={(value) => {
                    setLocation(value);
                    setDistrict("");
                    setLocationError("");
                  }}
                  options={serviceLocationSuggestions}
                  placeholder="Your city or area"
                  label="Your location"
                  icon={MapPin}
                />

              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 px-1">
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={locationLoading}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900 disabled:cursor-wait disabled:opacity-60"
                >
                  <MapPin size={16} />
                  {locationLoading ? "Finding your location..." : "Use my current location"}
                </button>
                <span className="text-xs text-slate-500">
                  Clicking this asks permission and sends coordinates to OpenStreetMap to find your district.
                </span>
                {district && (
                  <span className="text-xs font-semibold text-slate-700">
                    District: {district}
                  </span>
                )}
                {locationError && (
                  <span role="alert" className="w-full text-sm text-red-600">
                    {locationError}
                  </span>
                )}
              </div>



              <button

                type="submit"

                className={`${actionButtonClass} mt-3 w-full`}

              >

                Find Professionals

                <ArrowRight size={17} />

              </button>

            </form>



            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-slate-500">

              <span className="flex items-center gap-2">

                <CheckCircle2 size={17} className="text-emerald-600" />

                Easy to use

              </span>

              <span className="flex items-center gap-2">

                <CheckCircle2 size={17} className="text-emerald-600" />

                Local professionals

              </span>

            </div>

          </div>



          {/* Hero information panel */}

          <div className="animate__animated animate__fadeInRight">

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-blue-100/50 sm:p-7">

              <div className="flex items-center justify-between gap-3">

                <div>

                  <p className="text-sm font-medium text-slate-500">

                    Your local service hub

                  </p>

                  <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">

                    Everything you need

                  </h2>

                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">

                  <Handshake size={26} />

                </div>

              </div>



              <div className="mt-6 grid grid-cols-2 gap-3">

                {services.slice(0, 4).map((service) => {

                  const Icon = service.icon;



                  return (

                    <Link

                      key={service.name}

                      to="/services"

                      className="rounded-2xl border border-slate-100 p-4 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"

                    >

                      <div

                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${service.color}`}

                      >

                        <Icon size={22} />

                      </div>

                      <h3 className="mt-3 font-semibold text-slate-900">

                        {service.name}

                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-500">

                        {service.description}

                      </p>

                    </Link>

                  );

                })}

              </div>



              <Link

                to="/services"

                className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"

              >

                Explore all services

                <ArrowRight size={17} />

              </Link>

            </div>

          </div>

        </div>

      </section>

      {userRole === "customer" && (
        <section className="border-b border-slate-100 bg-slate-50 px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                  Customer dashboard
                </p>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  My Recent Requests
                </h2>
              </div>
              <Link
                to="/my-requests"
                className="inline-flex items-center gap-2 self-start text-sm font-semibold text-blue-700 hover:text-blue-800 sm:self-auto"
              >
                View all requests
                <ArrowRight size={17} />
              </Link>
            </div>

            {requestsError && (
              <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {requestsError}
              </div>
            )}

            {requestsLoading ? (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
                <RefreshCw size={24} className="mx-auto animate-spin text-blue-600" />
                <p className="mt-3 font-medium">Loading your requests...</p>
              </div>
            ) : customerRequests.length === 0 ? (
              <div className="mt-6 flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-5 py-9 text-center shadow-sm">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <ClipboardList size={28} />
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">No requests yet</h3>
                <p className="mt-2 max-w-md text-sm text-slate-500">
                  Find a worker and submit a service request to see it here.
                </p>
                <Link to="/workers" className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">
                  Find Workers
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {customerRequests.slice(0, 6).map((request) => {
                  const status = request.status || "Pending";
                  const bookingDate = request.bookingDate || request.preferredDate || request.scheduledDate || "";
                  const bookingTime = request.bookingTime || request.preferredTime || request.scheduledTime || "";
                  const estimatedPrice = request.estimatedPrice ?? request.price ?? request.amount ?? 0;

                  return (
                    <article key={request.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Service request</p>
                          <h3 className="mt-2 truncate text-lg font-bold text-slate-900">
                            {request.serviceName || request.workerName || "Service Request"}
                          </h3>
                        </div>
                        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${getRequestStatusClass(status)}`}>
                          {status}
                        </span>
                      </div>

                      <div className="mt-5 space-y-3 text-sm text-slate-600">
                        {request.workerName && (
                          <p className="flex items-center gap-2">
                            <BriefcaseBusiness size={16} className="text-slate-400" />
                            {request.workerName}
                          </p>
                        )}
                        <p className="flex items-center gap-2">
                          <CalendarDays size={16} className="text-slate-400" />
                          {formatRequestDate(bookingDate)}{bookingTime ? ` at ${bookingTime}` : ""}
                        </p>
                        {request.location || request.serviceAddress ? (
                          <p className="line-clamp-2 flex items-start gap-2">
                            <MapPin size={16} className="mt-0.5 shrink-0 text-slate-400" />
                            {request.location || request.serviceAddress}
                          </p>
                        ) : null}
                        <p className="font-semibold text-slate-800">
                          Estimated: ₹{Number(estimatedPrice || 0).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}



      {/* SERVICES */}

      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">

        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

            <div>

              <p className="text-sm font-bold uppercase tracking-widest text-blue-600">

                What we offer

              </p>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">

                Services for every need

              </h2>

              <p className="mt-3 max-w-2xl text-slate-500">

                Find skilled professionals for your home, business, and

                everyday tasks.

              </p>

            </div>



            <Link

              to="/services"

              className="inline-flex items-center gap-2 self-start text-sm font-semibold text-blue-700 hover:text-blue-800 sm:self-auto"

            >

              View all services

              <ArrowRight size={17} />

            </Link>

          </div>



          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {services.map((service, index) => {

              const Icon = service.icon;



              return (

                <Link

                  to="/services"

                  key={service.name}

                  style={{ animationDelay: `${index * 70}ms` }}

                  className="animate__animated animate__fadeInUp group rounded-2xl border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-200/50"

                >

                  <div

                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${service.color} transition group-hover:scale-105`}

                  >

                    <Icon size={24} />

                  </div>



                  <h3 className="mt-5 text-lg font-bold text-slate-900">

                    {service.name}

                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">

                    {service.description}

                  </p>



                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">

                    Explore service

                    <ArrowRight

                      size={16}

                      className="transition-transform group-hover:translate-x-1"

                    />

                  </span>

                </Link>

              );

            })}

          </div>

        </div>

      </section>



      {/* BENEFITS */}

      <section className="border-y border-slate-100 bg-slate-50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-3xl text-center">

            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">

              Why SeekYourNeed

            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">

              A simpler way to find skilled workers

            </h2>

            <p className="mt-4 leading-7 text-slate-500">

              Connect with professionals and manage your service needs

              through one convenient platform.

            </p>

          </div>



          <div className="mt-12 grid gap-6 md:grid-cols-3">

            <div className="rounded-2xl border border-slate-200 bg-white p-7">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

                <ShieldCheck size={25} />

              </div>

              <h3 className="mt-5 text-lg font-bold">Trusted connections</h3>

              <p className="mt-3 text-sm leading-6 text-slate-500">

                Browse worker information and choose a professional who

                suits your requirements.

              </p>

            </div>



            <div className="rounded-2xl border border-slate-200 bg-white p-7">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">

                <Clock size={25} />

              </div>

              <h3 className="mt-5 text-lg font-bold">Save time</h3>

              <p className="mt-3 text-sm leading-6 text-slate-500">

                Find relevant services and explore your options in one

                place.

              </p>

            </div>



            <div className="rounded-2xl border border-slate-200 bg-white p-7">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">

                <Users size={25} />

              </div>

              <h3 className="mt-5 text-lg font-bold">Support local workers</h3>

              <p className="mt-3 text-sm leading-6 text-slate-500">

                Help skilled professionals connect with customers looking

                for their services.

              </p>

            </div>

          </div>

        </div>

      </section>



      {/* HOW IT WORKS */}

      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">

        <div className="mx-auto max-w-7xl">

          <div className="text-center">

            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">

              Simple process

            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">

              How it works

            </h2>

          </div>



          <div className="mt-12 grid gap-8 md:grid-cols-3">

            {[

              {

                number: "01",

                title: "Explore services",

                description:

                  "Search for the service you need and explore available professionals.",

              },

              {

                number: "02",

                title: "Compare workers",

                description:

                  "Review worker details and choose someone suitable for your needs.",

              },

              {

                number: "03",

                title: "Get connected",

                description:

                  "Contact a professional and discuss your service requirements.",

              },

            ].map((step) => (

              <div key={step.number} className="relative text-center">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-xl font-extrabold text-white shadow-lg shadow-blue-600/20">

                  {step.number}

                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900">

                  {step.title}

                </h3>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">

                  {step.description}

                </p>

              </div>

            ))}

          </div>

        </div>

      </section>



      {/* CALL TO ACTION */}

      <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">

        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-blue-600 px-6 py-12 text-center sm:px-12 sm:py-16">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-white">

            <Handshake size={30} />

          </div>



          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">

            {currentUser

              ? "Ready to find your next service?"

              : "Your next service starts here"}

          </h2>



          <p className="mx-auto mt-4 max-w-2xl leading-7 text-blue-100">

            Discover local professionals, explore available services, and

            find the help you need with SeekYourNeed.

          </p>



          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">

            <Link

              to="/workers"

              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50 sm:w-auto"

            >

              Find Workers

              <ArrowRight size={17} />

            </Link>



            <Link

              to={currentUser ? accountPath : "/register"}

              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10 sm:w-auto"

            >

              {currentUser ? accountLabel : "Join SeekYourNeed"}

            </Link>

          </div>

        </div>

      </section>



      {/* FOOTER */}

      <footer className="border-t border-slate-200 bg-slate-50">

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

            <div className="sm:col-span-2">

              <Link

                to="/"

                className="text-xl font-extrabold tracking-tight text-blue-700"

              >

                SeekYourNeed

              </Link>

              <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">

                A Reliable Platform to Find Skilled Workers Near You.

                Connecting people with skilled professionals for everyday

                service needs.

              </p>

            </div>



            <div>

              <h3 className="font-bold text-slate-900">Explore</h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-slate-500">

                <Link to="/workers" className="hover:text-blue-700">

                  Find Workers

                </Link>

                <Link to="/services" className="hover:text-blue-700">

                  Services

                </Link>

                <Link to="/about" className="hover:text-blue-700">

                  About Us

                </Link>

              </div>

            </div>



            <div>

              <h3 className="font-bold text-slate-900">Your Account</h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-slate-500">

                {currentUser ? (

                  <>

                    <Link to={accountPath} className="hover:text-blue-700">
                      {accountLabel}

                    </Link>

                    <button

                      type="button"

                      onClick={handleLogout}

                      className="self-start hover:text-blue-700"

                    >

                      Logout

                    </button>

                  </>

                ) : (

                  <>

                    <Link to="/login" className="hover:text-blue-700">

                      Login

                    </Link>

                    <Link to="/register" className="hover:text-blue-700">

                      Create Account

                    </Link>

                  </>

                )}

                <Link to="/admin-login" className="hover:text-blue-700">
                  Admin Portal
                </Link>

                <Link to="/worker-login" className="hover:text-blue-700">
                  Worker Login
                </Link>

                <Link to="/worker-register" className="hover:text-blue-700">
                  Join as Worker
                </Link>

              </div>

            </div>

          </div>



          <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">

            <p>

              © {new Date().getFullYear()} SeekYourNeed. All rights reserved.

            </p>

            <p className="flex items-center gap-1">

              <Star size={13} />

              Connecting people with skilled hands

            </p>

          </div>

        </div>

      </footer>

    </div>

  );

};



export default Home;
