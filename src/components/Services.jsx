

import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  createServiceRequest,
  getCurrentUser,
  fetchPublicWorkerProfiles,
} from "../lib/auth";
import {
  KARNATAKA_CITIES,
  getAreasForCity,
} from "../lib/serviceAreas";

import {

  Search,

  Wrench,

  Zap,

  Droplets,

  Paintbrush,

  Hammer,

  Sparkles,

  Laptop,

  Snowflake,

  ArrowRight,

  ArrowUpRight,

  X,

  Clock,

  SlidersHorizontal,

} from "lucide-react";

import "animate.css";



const serviceData = [

  {

    id: 1,

    name: "Plumbing",

    category: "Home Repair",

    description:

      "Professional plumbing for leaking taps, pipe repairs, and bathroom fittings.",

    price: 350,

    duration: "1–2 hours",

    icon: Droplets,

    color: "bg-blue-50 text-blue-600",

    tags: ["Pipe Repair", "Tap Fitting"],

  },

  {

    id: 2,

    name: "Electrical",

    category: "Home Repair",

    description:

      "Electrical wiring, lighting installation, and household electrical repairs.",

    price: 400,

    duration: "1–3 hours",

    icon: Zap,

    color: "bg-amber-50 text-amber-600",

    tags: ["Wiring", "Lighting"],

  },

  {

    id: 3,

    name: "Home Cleaning",

    category: "Cleaning",

    description:

      "Keep your home fresh with professional deep cleaning and regular cleaning.",

    price: 500,

    duration: "2–4 hours",

    icon: Sparkles,

    color: "bg-purple-50 text-purple-600",

    tags: ["Deep Cleaning", "Dusting"],

  },

  {

    id: 4,

    name: "Painting",

    category: "Home Repair",

    description:

      "Interior and exterior painting services with neat, professional finishing.",

    price: 600,

    duration: "Varies by project",

    icon: Paintbrush,

    color: "bg-pink-50 text-pink-600",

    tags: ["Interior", "Exterior"],

  },

  {

    id: 5,

    name: "Carpentry",

    category: "Home Repair",

    description:

      "Furniture assembly, shelf installation, door repairs, and woodwork.",

    price: 450,

    duration: "1–3 hours",

    icon: Hammer,

    color: "bg-orange-50 text-orange-600",

    tags: ["Furniture", "Woodwork"],

  },

  {

    id: 6,

    name: "Appliance Repair",

    category: "Appliance Repair",

    description:

      "Help with diagnosing and repairing common household appliances.",

    price: 500,

    duration: "1–3 hours",

    icon: Snowflake,

    color: "bg-cyan-50 text-cyan-600",

    tags: ["Troubleshooting", "Repair"],

  },

  {

    id: 7,

    name: "IT Support",

    category: "Technology",

    description:

      "Computer troubleshooting, software installation, and technical assistance.",

    price: 500,

    duration: "1–2 hours",

    icon: Laptop,

    color: "bg-indigo-50 text-indigo-600",

    tags: ["Computer Repair", "Software"],

  },

  {

    id: 8,

    name: "General Repairs",

    category: "Home Repair",

    description:

      "Reliable help with small household repairs and everyday maintenance.",

    price: 300,

    duration: "1–2 hours",

    icon: Wrench,

    color: "bg-emerald-50 text-emerald-600",

    tags: ["Maintenance", "Repairs"],

  },

];



const categories = [

  "All Services",

  "Home Repair",

  "Cleaning",

  "Appliance Repair",

  "Technology",

];



function Services() {
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState("");

  const [category, setCategory] = useState("All Services");

  const [sortBy, setSortBy] = useState("recommended");

  const [selectedService, setSelectedService] = useState(null);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [customerLocation, setCustomerLocation] = useState("");
  const [serviceCity, setServiceCity] = useState("");
  const [serviceLocality, setServiceLocality] = useState("");
  const [selectedWorkerId, setSelectedWorkerId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [workerProfiles, setWorkerProfiles] = useState([]);
  const [workerProfilesError, setWorkerProfilesError] = useState("");

  const [bookingDetails, setBookingDetails] = useState("");
  const [preferredTime, setPreferredTime] = useState("");

  const [formError, setFormError] = useState("");

  useEffect(() => {
    const loadWorkers = async () => {
      try {
        setWorkerProfiles(await fetchPublicWorkerProfiles());
        setWorkerProfilesError("");
      } catch (error) {
        console.error("Unable to load approved workers:", error);
        setWorkerProfiles([]);
        setWorkerProfilesError(
          error.message || "Could not load approved workers."
        );
      }
    };

    loadWorkers();
    window.addEventListener("seekyourneed-workers-updated", loadWorkers);
    window.addEventListener("storage", loadWorkers);
    return () => {
      window.removeEventListener("seekyourneed-workers-updated", loadWorkers);
      window.removeEventListener("storage", loadWorkers);
    };
  }, []);

  const availableWorkers = useMemo(() => {
    if (!selectedService || !serviceCity || !serviceLocality) return [];

    const toList = (value) => {
      if (Array.isArray(value)) {
        return value.map((item) => String(item).trim()).filter(Boolean);
      }
      if (typeof value === "string") {
        return value.split(/[,|]/).map((item) => item.trim()).filter(Boolean);
      }
      return [];
    };
    const normalize = (value) =>
      String(value || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
    const canonicalSkill = (value) => {
      const normalized = normalize(value);
      const aliases = {
        plumber: "plumbing",
        plumbing: "plumbing",
        electrician: "electrical",
        electrical: "electrical",
        cleaner: "cleaning",
        cleaning: "cleaning",
        painter: "painting",
        painting: "painting",
        carpenter: "carpentry",
        carpentry: "carpentry",
        handyman: "general repairs",
      };
      return aliases[normalized] || normalized;
    };
    const matches = (values, target) => {
      const normalizedTarget = normalize(target);
      return values.some((value) => {
        const normalizedValue = normalize(value);
        return (
          normalizedValue === normalizedTarget ||
          normalizedValue.includes(normalizedTarget)
        );
      });
    };

    return workerProfiles.filter((worker) => {
      const approved = worker?.verified === true &&
        String(worker?.verificationStatus || "").toLowerCase() === "approved";
      if (!approved) return false;
      if (worker.available !== true) return false;

      const locationValues = [
        worker.location,
        ...toList(worker.workingLocations),
      ].filter(Boolean);
      const workerCities = [
        ...toList(worker.serviceCities),
        ...toList(worker.citiesServed),
        ...toList(worker.serviceCity),
        ...toList(worker.city),
        ...locationValues,
      ];
      const workerAreas = [
        ...toList(worker.serviceLocalities),
        ...toList(worker.localitiesServed),
        ...toList(worker.serviceAreas),
        ...toList(worker.areasServed),
        ...toList(worker.locality),
        ...locationValues,
      ];
      const cityMatches = matches(workerCities, serviceCity);
      const areaMatches = matches(workerAreas, serviceLocality);
      if (!cityMatches || !areaMatches) return false;

      const workerSkills = [
        ...toList(worker.services),
        ...toList(worker.skills),
        ...toList(worker.serviceTypes),
        ...toList(worker.serviceName),
        worker.profession,
        worker.category,
      ]
        .filter(Boolean)
        .map(canonicalSkill);
      const serviceTerms = [
        selectedService.name,
        ...selectedService.tags,
      ].map(canonicalSkill);
      const skillsMatch = workerSkills.some((skill) =>
        serviceTerms.some(
          (term) => skill === term || skill.includes(term) || term.includes(skill)
        )
      );
      return skillsMatch;
    });
  }, [workerProfiles, selectedService, serviceCity, serviceLocality]);

  useEffect(() => {
    const requestedName = location.state?.intent === "book-service"
      ? location.state.serviceName
      : null;
    if (requestedName) {
      const requestedService = serviceData.find((service) => service.name === requestedName);
      if (requestedService && getCurrentUser()?.role !== "worker") {
        setSelectedService(requestedService);
      }
      // Clear redirect state so refresh does not repeatedly reopen the modal.
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);



  const filteredServices = useMemo(() => {

    const query = search.trim().toLowerCase();



    return serviceData

      .filter((service) => {

        const matchesSearch =

          !query ||

          service.name.toLowerCase().includes(query) ||

          service.category.toLowerCase().includes(query) ||

          service.description.toLowerCase().includes(query) ||

          service.tags.some((tag) =>

            tag.toLowerCase().includes(query)

          );



        const matchesCategory =

          category === "All Services" ||

          service.category === category;



        return matchesSearch && matchesCategory;

      })

      .sort((a, b) => {

        if (sortBy === "priceLow") return a.price - b.price;

        if (sortBy === "priceHigh") return b.price - a.price;

        if (sortBy === "name") return a.name.localeCompare(b.name);

        return a.id - b.id;

      });

  }, [search, category, sortBy]);



  const openBooking = (service) => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate("/login", { state: { from: "/services", intent: "book-service", serviceName: service.name } });
      return;
    }
    if (currentUser.role === "worker") {
      setFormError("Worker accounts cannot submit customer service requests.");
      return;
    }

    setSelectedService(service);

    setCustomerName("");
    setCustomerPhone(currentUser.phone || "");

    setCustomerLocation("");
    setServiceCity("");
    setServiceLocality("");
    setSelectedWorkerId("");

    setBookingDetails("");
    setPreferredTime("");

    setFormError("");

  };



  const handleBooking = async (event) => {
    event.preventDefault();

    const currentUser = getCurrentUser();
    if (!currentUser) {
      setSelectedService(null);
      navigate("/login");
      return;
    }
    if (currentUser.role === "worker") {
      setFormError("Worker accounts cannot submit customer service requests.");
      return;
    }
    if (!selectedService) return;

    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !customerLocation.trim() ||
      !serviceCity ||
      !serviceLocality ||
      !preferredTime ||
      !bookingDetails.trim()
    ) {
      setFormError("Please complete your name, phone, full service address, preferred time, and service requirement.");
      return;
    }
    if (
      !/^[0-9+\-\s()]{7,20}$/.test(customerPhone.trim()) ||
      !/\d/.test(customerPhone)
    ) {
      setFormError("Please enter a valid phone number.");
      return;
    }
    if (customerName.trim().length < 2 || bookingDetails.trim().length < 5) {
      setFormError("Enter a valid name and describe your requirement in at least 5 characters.");
      return;
    }
    if (!selectedWorkerId) {
      setFormError("Please select a verified worker for your chosen service area.");
      return;
    }
    if (!["Cash", "UPI"].includes(paymentMethod)) {
      setFormError("Please select Cash or UPI as your offline payment method.");
      return;
    }

    const selectedWorker = availableWorkers.find(
      (worker) => String(worker.userId || worker.id) === String(selectedWorkerId)
    );
    if (!selectedWorker) {
      setFormError("That worker is no longer available for this area. Please choose another worker.");
      return;
    }

    const fullServiceAddress = [customerLocation.trim(), serviceLocality, serviceCity, "Karnataka"]
      .filter(Boolean)
      .join(", ");

    try {
      await createServiceRequest({
        serviceName: selectedService.name,
        workerId: selectedWorker.userId || selectedWorker.id,
        workerUserId: selectedWorker.userId || selectedWorker.id,
        workerName: selectedWorker.name || selectedWorker.fullName || "Selected worker",
        workerPhone: selectedWorker.phone || selectedWorker.phoneNumber || "",
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        serviceCity,
        serviceLocality,
        location: fullServiceAddress,
        serviceAddress: fullServiceAddress,
        details: bookingDetails.trim(),
        bookingTime: preferredTime,
        preferredTime,
        estimatedPrice: Number(selectedService.price || 0),
        estimatedDuration: selectedService.duration,
        paymentMethod,
        paymentType: paymentMethod,
        paymentStatus: "Pending",
      });

      setSelectedService(null);
      setCustomerName("");
      setCustomerPhone("");
      setCustomerLocation("");
      setServiceCity("");
      setServiceLocality("");
      setSelectedWorkerId("");
      setPaymentMethod("Cash");
      setBookingDetails("");
      setPreferredTime("");
      setFormError("");
      navigate("/my-requests");
    } catch (error) {
      setFormError(error.message || "Unable to save your request. Please try again.");
    }
  };

  const selectedServiceWorker = availableWorkers.find(
    (worker) =>
      String(worker.userId || worker.id) === String(selectedWorkerId)
  );

  return (

    <div className="min-h-screen w-full overflow-x-hidden bg-white text-gray-900">

      {/* HEADER */}

      <section className="border-b border-gray-100 bg-white">

        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">

          <div className="animate__animated animate__fadeInDown mx-auto max-w-3xl text-center">

            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">

              <Wrench size={17} />

              Professional local services

            </span>



            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">

              Explore our

              <span className="block text-blue-600">

                Services

              </span>

            </h1>



            <p className="mt-5 text-base leading-8 text-gray-600 sm:text-lg">

              Find skilled professionals for home repairs, cleaning,

              technology, and everyday tasks.

            </p>

          </div>



          {/* SEARCH AND SORT */}

          <div className="animate__animated animate__fadeInUp mx-auto mt-9 grid max-w-5xl gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-lg shadow-gray-100 sm:grid-cols-[1fr_auto]">

            <div className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 focus-within:bg-blue-50">

              <Search size={21} className="shrink-0 text-blue-600" />

              <input

                type="search"

                value={search}

                onChange={(event) => setSearch(event.target.value)}

                placeholder="Search services or skills..."

                aria-label="Search services"

                className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-gray-400"

              />

            </div>



            <label className="flex items-center gap-2 rounded-xl border border-gray-100 px-3 py-3 text-sm text-gray-600">

              <SlidersHorizontal size={17} />

              <span className="sr-only">Sort services</span>

              <select

                value={sortBy}

                onChange={(event) => setSortBy(event.target.value)}

                aria-label="Sort services"

                className="bg-transparent font-medium outline-none"

              >

                <option value="recommended">Recommended</option>

                <option value="priceLow">Price: low to high</option>

                <option value="priceHigh">Price: high to low</option>

                <option value="name">Name: A to Z</option>

              </select>

            </label>

          </div>

        </div>

      </section>



      {/* SERVICES GRID */}

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>

            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">

              Find what you need

            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">

              Available Services

            </h2>

            <p className="mt-2 text-sm text-gray-500">

              {filteredServices.length} services found

            </p>

          </div>



          <button

            type="button"

            onClick={() => {

              setSearch("");

              setCategory("All Services");

              setSortBy("recommended");

            }}

            className="self-start rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-blue-200 hover:text-blue-600 sm:self-auto"

          >

            Clear filters

          </button>

        </div>



        {/* CATEGORY FILTERS */}

        <div className="mt-6 flex flex-wrap gap-2">

          {categories.map((item) => (

            <button

              type="button"

              key={item}

              onClick={() => setCategory(item)}

              className={`rounded-full px-4 py-2.5 text-sm font-semibold transition duration-200 active:scale-95 ${

                category === item

                  ? "bg-blue-600 text-white shadow-md shadow-blue-100"

                  : "border border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:text-blue-600"

              }`}

            >

              {item}

            </button>

          ))}

        </div>



        {/* ANIMATED CARDS */}

        {filteredServices.length > 0 ? (

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {filteredServices.map((service, index) => {

              const Icon = service.icon;



              return (

                <article

                  key={service.id}

                  style={{ animationDelay: `${index * 80}ms` }}

                  className="animate__animated animate__fadeInUp group flex flex-col rounded-2xl border border-gray-200 bg-white p-6 transition duration-300 ease-out hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50"

                >

                  <div className="flex items-start justify-between gap-3">

                    <span

                      className={`flex h-14 w-14 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-110 ${service.color}`}

                    >

                      <Icon size={27} />

                    </span>



                    <span className="rounded-full bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-500">

                      {service.category}

                    </span>

                  </div>



                  <h3 className="mt-6 text-xl font-bold text-gray-900 transition-colors group-hover:text-blue-600">

                    {service.name}

                  </h3>



                  <p className="mt-3 flex-1 text-sm leading-7 text-gray-600">

                    {service.description}

                  </p>



                  <div className="mt-4 flex flex-wrap gap-2">

                    {service.tags.map((tag) => (

                      <span

                        key={tag}

                        className="rounded-lg border border-gray-100 bg-gray-50 px-2.5 py-1.5 text-xs text-gray-600"

                      >

                        {tag}

                      </span>

                    ))}

                  </div>



                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">

                    <div>

                      <p className="text-xs text-gray-500">

                        Starting from

                      </p>

                      <p className="mt-1 text-xl font-extrabold text-gray-900">

                        ₹{service.price}

                      </p>

                    </div>



                    <span className="flex items-center gap-1 text-xs text-gray-500">

                      <Clock size={14} />

                      {service.duration}

                    </span>

                  </div>



                  <button

                    type="button"

                    onClick={() => openBooking(service)}

                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 font-bold text-white transition duration-200 hover:bg-blue-700 active:scale-95"

                  >

                    Book Service

                    <ArrowRight size={17} />

                  </button>

                </article>

              );

            })}

          </div>

        ) : (

          <div className="animate__animated animate__fadeIn mt-10 rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center">

            <Search size={38} className="mx-auto text-gray-400" />

            <h3 className="mt-4 text-xl font-bold text-gray-900">

              No services found

            </h3>

            <p className="mt-2 text-gray-500">

              Try a different search term or category.

            </p>

            <button

              type="button"

              onClick={() => {

                setSearch("");

                setCategory("All Services");

              }}

              className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"

            >

              Show all services

            </button>

          </div>

        )}

      </section>



      {/* CTA */}

      <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-8 lg:px-10">

        <div className="animate__animated animate__fadeInUp rounded-3xl border border-blue-100 bg-blue-50 px-6 py-10 text-center sm:px-12">

          <h2 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">

            Need help finding a professional?

          </h2>

          <p className="mx-auto mt-3 max-w-xl leading-7 text-gray-600">

            Explore local worker profiles and find someone suitable

            for your requirements.

          </p>

          <a

            href="/workers"

            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white transition hover:bg-blue-700"

          >

            Find Workers

            <ArrowUpRight size={18} />

          </a>

        </div>

      </section>



      {/* BOOKING MODAL */}

      {selectedService && (

        <div

          className="animate__animated animate__fadeIn fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-gray-950/40 p-4"

          onClick={(event) => {

            if (event.target === event.currentTarget) {

              setSelectedService(null);

            }

          }}

        >

          <div

            role="dialog"

            aria-modal="true"

            aria-labelledby="booking-title"

            className="animate__animated animate__zoomIn my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"

          >

            <div className="flex items-start justify-between gap-4">

              <div>

                <p className="text-sm font-semibold text-blue-600">

                  Booking request

                </p>

                <h2

                  id="booking-title"

                  className="mt-1 text-2xl font-extrabold text-gray-900"

                >

                  {selectedService.name}

                </h2>

                <p className="mt-2 text-sm text-gray-600">

                  Starting from ₹{selectedService.price}

                </p>

              </div>



              <button

                type="button"

                onClick={() => setSelectedService(null)}

                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"

                aria-label="Close booking form"

              >

                <X size={21} />

              </button>

            </div>



            <form onSubmit={handleBooking} className="mt-6 space-y-4">

              <div>
                <label htmlFor="servicePaymentMethod" className="mb-2 block text-sm font-semibold text-gray-700">
                  Offline payment method
                </label>
                <select
                  id="servicePaymentMethod"
                  required
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                </select>
                <p className="mt-2 text-xs leading-5 text-gray-500">
                  Pay the worker directly after service. This website does not collect payments.
                </p>
              </div>

              <div>
                <label htmlFor="servicePreferredTime" className="mb-2 block text-sm font-semibold text-gray-700">
                  Preferred Time <span className="text-red-500">*</span>
                </label>
                <input
                  id="servicePreferredTime"
                  type="time"
                  required
                  value={preferredTime}
                  onChange={(event) => setPreferredTime(event.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>

                <label

                  htmlFor="customerName"

                  className="mb-2 block text-sm font-semibold text-gray-700"

                >

                  Your name

                </label>

                <input

                  id="customerName"

                  type="text"

                  required

                  minLength={2}

                  value={customerName}

                  onChange={(event) => setCustomerName(event.target.value)}

                  placeholder="Enter your full name"

                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"

                />

              </div>

              <div>
                <label htmlFor="customerPhone" className="mb-2 block text-sm font-semibold text-gray-700">
                  Phone number <span className="text-red-500">*</span>
                </label>
                <input
                  id="customerPhone"
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={20}
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                  placeholder="Enter your contact number"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>



              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="serviceCity" className="mb-2 block text-sm font-semibold text-gray-700">
                    Service city
                  </label>
                  <select
                    id="serviceCity"
                    required
                    value={serviceCity}
                    onChange={(event) => {
                      setServiceCity(event.target.value);
                      setServiceLocality("");
                      setSelectedWorkerId("");
                    }}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Select city</option>
                    {KARNATAKA_CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="serviceLocality" className="mb-2 block text-sm font-semibold text-gray-700">
                    Area / locality
                  </label>
                  <select
                    id="serviceLocality"
                    required
                    disabled={!serviceCity}
                    value={serviceLocality}
                    onChange={(event) => {
                      setServiceLocality(event.target.value);
                      setSelectedWorkerId("");
                    }}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                  >
                    <option value="">{serviceCity ? "Select area" : "Choose city first"}</option>
                    {getAreasForCity(serviceCity).map((area) => <option key={area} value={area}>{area}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="customerLocation" className="mb-2 block text-sm font-semibold text-gray-700">
                  Service address (house number, street, landmark)
                </label>
                <input
                  id="customerLocation"
                  type="text"

                  required
                  minLength={2}
                  autoComplete="street-address"
                  value={customerLocation}
                  onChange={(event) => setCustomerLocation(event.target.value)}
                  placeholder="Enter house number, street or landmark"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="selectedWorker" className="mb-2 block text-sm font-semibold text-gray-700">
                  Choose a verified worker
                </label>
                <select
                  id="selectedWorker"
                  required
                  disabled={!serviceCity || !serviceLocality}
                  value={selectedWorkerId}
                  onChange={(event) => setSelectedWorkerId(event.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                >
                  <option value="">
                    {!serviceCity || !serviceLocality
                      ? "Choose city and area first"
                      : workerProfilesError
                        ? "Unable to load workers"
                        : availableWorkers.length
                          ? "Select a worker"
                          : "No matching verified workers"}
                  </option>
                  {availableWorkers.map((worker) => (
                    <option key={worker.userId || worker.id} value={worker.userId || worker.id}>
                      {worker.name || worker.fullName || "Worker"}{worker.profession ? ` — ${worker.profession}` : ""}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs leading-5 text-gray-500">
                  {workerProfilesError ||
                    "Only approved and available workers matching the service, city and locality are listed. Workers must save their service areas in their profile."}
                </p>
                {selectedServiceWorker && (
                  <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-900">
                    <p>
                      <span className="font-semibold">Working days:</span>{" "}
                      {selectedServiceWorker.workingDays?.length
                        ? selectedServiceWorker.workingDays.join(", ")
                        : "Not specified"}
                    </p>
                    <p className="mt-1">
                      <span className="font-semibold">Working hours:</span>{" "}
                      {selectedServiceWorker.workingHours || "Not specified"}
                    </p>
                  </div>
                )}
              </div>



              <div>

                <label

                  htmlFor="bookingDetails"

                  className="mb-2 block text-sm font-semibold text-gray-700"

                >

                  Describe your requirement

                </label>

                <textarea

                  id="bookingDetails"

                  required

                  minLength={5}

                  rows={3}

                  value={bookingDetails}

                  onChange={(event) =>

                    setBookingDetails(event.target.value)

                  }

                  placeholder="Tell us what service you need..."

                  className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"

                />

              </div>



              {formError && (

                <p role="alert" className="text-sm text-red-600">

                  {formError}

                </p>

              )}



              <button

                type="submit"

                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-bold text-white transition hover:bg-blue-700 active:scale-95"

              >

                Submit Booking Request

                <ArrowRight size={17} />

              </button>



              <p className="text-xs leading-5 text-gray-500">
                Your request will be sent to the selected worker and will appear in My Requests.
              </p>

            </form>

          </div>

        </div>

      )}

    </div>

  );

}



export default Services;
