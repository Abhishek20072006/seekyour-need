import { getSupabase, isSupabaseConfigured } from "./supabase";

const USERS_KEY = "seekyourneed_users";
const CURRENT_USER_KEY = "seekyourneed_current_user";
const REQUESTS_KEY = "seekyourneed_requests";
const WORKER_PROFILES_KEY = "seekyourneed_worker_profiles";
const SERVICE_REPORTS_KEY = "seekyourneed_service_reports";
const WORKER_REPORTS_KEY = "seekyourneed_worker_service_reports";
const COMMISSION_PAYMENT_SETTINGS_KEY = "seekyourneed_commission_payment_settings";
const MAINTENANCE_MODE_KEY = "seekyourneed_maintenance_mode";
const SERVICE_REPORT_REASONS = [
  "Safety concern",
  "Service quality",
  "Payment issue",
  "Worker conduct",
  "Other",
];
const WORKER_REPORT_REASONS = [
  "Payment issue",
  "Customer conduct",
  "Safety concern",
  "Service quality",
  "Other",
];

// -------------------- STORAGE HELPERS --------------------

function readStorage(key, fallback = []) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Unable to save data:", error);
    throw new Error("Unable to save data in this browser.", {
      cause: error,
    });
  }
}

function createId() {
  return (
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

function normalizeRole(role) {
  const value = String(role || "customer").trim().toLowerCase();
  return ["worker", "admin"].includes(value) ? value : "customer";
}

function emitWorkerUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("seekyourneed-workers-updated"));
    window.dispatchEvent(
      new Event("seekyourneed-worker-availability-change")
    );
    window.dispatchEvent(new Event("seekyourneed-auth-change"));
  }
}

function normalizeList(value) {
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeProfile(profile = {}) {
  const verificationStatus = String(
    profile.verificationStatus ||
      (profile.verified === true ? "approved" : "pending")
  ).toLowerCase();

  return {
    ...profile,
    id: profile.id || profile.userId || "",
    userId: profile.userId || profile.id || "",
    name: String(profile.name || profile.fullName || ""),
    email: String(profile.email || "").toLowerCase(),
    photo: String(profile.photo || profile.profilePhoto || ""),
    phone: String(profile.phone || ""),
    category: String(profile.category || profile.profession || "Other"),
    profession: String(profile.profession || profile.category || "Other"),
    skills: normalizeList(profile.skills),
    workingLocations: normalizeList(profile.workingLocations),
    serviceCities: normalizeList(
      profile.serviceCities || profile.service_cities || profile.citiesServed
    ),
    serviceLocalities: normalizeList(
      profile.serviceLocalities ||
        profile.service_localities ||
        profile.localitiesServed
    ),
    experience: Number(profile.experience || 0),
    price: Number(profile.price || 0),
    available: Boolean(
      profile.available ?? profile.availableToday ?? false
    ),
    availableToday: Boolean(
      profile.availableToday ?? profile.available ?? false
    ),
    description: String(profile.description || ""),
    location: String(profile.location || ""),
    workingDays: normalizeList(profile.workingDays),
    workingHours: String(profile.workingHours || ""),
    rating: Number(profile.rating || 0),
    reviews: Array.isArray(profile.reviews) ? profile.reviews : [],
    verificationStatus,
    verified: profile.verified === true && verificationStatus === "approved",
    createdAt: profile.createdAt || new Date().toISOString(),
    updatedAt: profile.updatedAt || new Date().toISOString(),
  };
}

function profileFromSupabaseRow(row) {
  if (!row) return null;

  return normalizeProfile({
    ...row,
    userId: row.id,
    fullName: row.full_name,
    verificationStatus: row.verification_status,
    verified: row.verification_status === "approved",
    serviceCities: row.service_cities,
    serviceLocalities: row.service_localities,
    workingDays: row.working_days,
    workingHours: row.working_hours,
    workingLocations: row.working_locations,
    photo: row.photo_url || row.photo,
    licensePath: row.worker_license_path || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

function reviewFromSupabaseRow(row) {
  return {
    id: row.id,
    serviceRequestId: row.service_request_id,
    workerId: row.worker_id,
    customerId: row.customer_id,
    customerName: row.customer_name || "Customer",
    rating: Number(row.rating),
    comment: row.comment || "",
    createdAt: row.created_at,
  };
}

function isMissingReviewCustomerNameColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  return (
    message.includes("customer_name") &&
    (error?.code === "42703" ||
      error?.code === "PGRST204" ||
      message.includes("schema cache") ||
      message.includes("does not exist"))
  );
}

function assertAdmin() {
  if (getCurrentUser()?.role !== "admin") {
    throw new Error("Only an administrator can access this information.");
  }
}

function cacheWorkerProfile(profile) {
  const profiles = getWorkerProfiles();
  const index = profiles.findIndex(
    (item) => String(item.userId || item.id) === String(profile.userId)
  );

  if (index >= 0) {
    profiles[index] = profile;
  } else {
    profiles.push(profile);
  }

  writeStorage(WORKER_PROFILES_KEY, profiles);
  emitWorkerUpdate();
}

function serviceRequestFromRow(row) {
  return {
    ...row,
    userId: row.customer_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone || "",
    workerId: row.worker_id || "",
    workerUserId: row.worker_id || "",
    workerName: row.worker_name || "",
    workerPhone: row.worker_phone || "",
    serviceName: row.service_name,
    serviceAddress: row.service_address,
    location: row.service_address,
    bookingDate: row.booking_date || "",
    bookingTime: row.booking_time || "",
    paymentMethod: row.payment_method || "",
    paymentType: row.payment_method || "",
    estimatedPrice: Number(row.estimated_price || 0),
    paymentStatus: row.payment_status,
    workerCommissionAmount: Number(row.worker_commission_amount || 0),
    commissionStatus: row.commission_status || "Not Due",
    commissionPaymentMethod: row.commission_payment_method || "",
    commissionPaymentReference: row.commission_payment_reference || "",
    commissionPaidAt: row.commission_paid_at || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function serviceRequestToRow(request) {
  return {
    customer_id: request.userId,
    customer_name: request.customerName,
    customer_email: request.customerEmail,
    customer_phone: request.customerPhone || "",
    worker_id: request.workerId || null,
    worker_name: request.workerName || "",
    worker_phone: request.workerPhone || "",
    service_name: request.serviceName || "",
    service_address: request.serviceAddress || request.location || "",
    booking_date: request.bookingDate || null,
    booking_time: request.bookingTime || null,
    payment_method: request.paymentMethod || request.paymentType || null,
    estimated_price: request.estimatedPrice || 0,
    payment_status: request.paymentStatus || "Pending",
    details: request.details || "",
  };
}

// -------------------- USERS / AUTHENTICATION --------------------

export function getUsers() {
  const users = readStorage(USERS_KEY, []);
  return Array.isArray(users) ? users : [];
}

export async function createAccount(form = {}) {
  const name = String(form.name || form.fullName || "").trim();
  const email = String(form.email || "").trim().toLowerCase();
  const phone = String(form.phone || "").trim();
  const password = String(form.password || "");
  const role = normalizeRole(
    form.role || form.accountType || form.userType
  );

  if (!name || !email || !phone || !password) {
    throw new Error("Please fill in all required fields.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please enter a valid email address.");
  }

  if (password.length < 6) {
    throw new Error("Password must contain at least 6 characters.");
  }

  if (!/^[0-9+\-\s()]{7,20}$/.test(phone) || !/\d/.test(phone)) {
    throw new Error("Please enter a valid phone number.");
  }

  if (isSupabaseConfigured) {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          full_name: name,
          role,
          phone,
          profession: form.profession || form.category || "Other",
          category: form.category || form.profession || "Other",
          location: form.location || "",
          experience: Number(form.experience || 0),
          description: form.description || "",
          skills: normalizeList(form.skills),
          available: form.available ?? form.availableToday ?? true,
        },
      },
    });

    if (error) {
      throw error;
    }

    if (!data?.user) {
      throw new Error("Supabase did not return a new user account.");
    }

    if (data?.user) {
      if (data.session) {
        const currentUser = {
          id: data.user.id,
          name,
          fullName: name,
          email: data.user.email,
          role,
          phone,
        };

        writeStorage(CURRENT_USER_KEY, currentUser);

        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("seekyourneed-auth-change"));
        }
      }

      const workerProfilePayload = {
        ...form,
        id: data.user.id,
        userId: data.user.id,
        name,
        email,
        phone,
        profession: form.profession || form.category || "Other",
        category: form.category || form.profession || "Other",
        location: form.location || "",
        experience: form.experience || 0,
        description: form.description || "",
        skills: form.skills || [],
        available: form.available ?? form.availableToday ?? true,
        verificationStatus: role === "worker" ? "pending" : "approved",
        verified: role !== "worker",
      };

      if (role === "worker") {
        const profiles = getWorkerProfiles();
        writeStorage(WORKER_PROFILES_KEY, [
          ...profiles,
          normalizeProfile(workerProfilePayload),
        ]);
        emitWorkerUpdate();
      }

      return {
        id: data.user.id,
        name,
        fullName: name,
        email,
        phone,
        role,
        verificationStatus:
          role === "worker" ? "pending" : "approved",
        requiresEmailConfirmation: !data.session,
      };
    }
  }

  const users = getUsers();

  if (
    users.some(
      (user) => String(user.email || "").toLowerCase() === email
    )
  ) {
    throw new Error("An account with this email already exists.");
  }

  const now = new Date().toISOString();

  const newUser = {
    id: createId(),
    name,
    fullName: name,
    email,
    phone,
    password,
    role,
    createdAt: now,
    ...(role === "worker"
      ? { verificationStatus: "pending", verified: false }
      : {}),
  };

  writeStorage(USERS_KEY, [...users, newUser]);

  // Create a worker profile automatically for worker registrations.
  if (role === "worker") {
    const profiles = getWorkerProfiles();

    const profile = normalizeProfile({
      ...form,
      id: newUser.id,
      userId: newUser.id,
      name,
      email,
      phone,
      profession: form.profession || form.category || "Other",
      category: form.category || form.profession || "Other",
      location: form.location || "",
      experience: form.experience || 0,
      description: form.description || "",
      skills: form.skills || [],
      available: form.available ?? form.availableToday ?? true,
      verificationStatus: "pending",
      verified: false,
      createdAt: now,
      updatedAt: now,
    });

    writeStorage(WORKER_PROFILES_KEY, [...profiles, profile]);
    emitWorkerUpdate();
  }

  return {
    id: newUser.id,
    name,
    fullName: name,
    email,
    phone,
    role,
    verificationStatus: newUser.verificationStatus,
  };
}

export async function verifySignupOtp(email, token) {
  if (!isSupabaseConfigured) {
    throw new Error("Email verification requires a configured Supabase project.");
  }

  const normalizedEmail = String(email || "").trim().toLowerCase();
  const normalizedToken = String(token || "").trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("Please enter a valid email address.");
  }
  if (!/^\d{6}$/.test(normalizedToken)) {
    throw new Error("Enter the 6-digit code from your email.");
  }

  const { data, error } = await getSupabase().auth.verifyOtp({
    email: normalizedEmail,
    token: normalizedToken,
    type: "signup",
  });

  if (error) {
    throw error;
  }
  if (!data?.user) {
    throw new Error("Email verification did not return a user account.");
  }

  const metadata = data.user.user_metadata || {};
  const name = String(metadata.full_name || metadata.name || "").trim();
  const currentUser = {
    id: data.user.id,
    name,
    fullName: name,
    email: data.user.email || normalizedEmail,
    role: normalizeRole(metadata.role),
    phone: String(metadata.phone || "").trim(),
  };

  writeStorage(CURRENT_USER_KEY, currentUser);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("seekyourneed-auth-change"));
  }

  return currentUser;
}

export function getWorkerLicenseFileError(file) {
  if (!(file instanceof File)) {
    return "Upload your labour license to continue.";
  }
  if (file.size > 10 * 1024 * 1024) {
    return "The license file must be 10 MB or smaller.";
  }

  const extension = file.name.split(".").pop()?.toLowerCase();
  const allowedTypes = {
    pdf: "application/pdf",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
  };
  const contentType = allowedTypes[extension];

  if (!contentType || (file.type && file.type !== contentType)) {
    return "Upload a PDF, JPG, or PNG license file.";
  }
  return "";
}

export async function uploadWorkerLicense(file) {
  const user = getCurrentUser();

  if (!user?.id || user.role !== "worker") {
    throw new Error("Sign in with a worker account to upload your license.");
  }
  if (!isSupabaseConfigured) {
    throw new Error("Supabase must be configured to securely upload a license.");
  }
  const fileError = getWorkerLicenseFileError(file);
  if (fileError) throw new Error(fileError);

  const extension = file.name.split(".").pop().toLowerCase();
  const contentType = {
    pdf: "application/pdf",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
  }[extension];

  const supabase = getSupabase();
  const path = `${user.id}/${createId()}.${extension}`;
  const { error: uploadError } = await supabase.storage
    .from("worker-licenses")
    .upload(path, file, {
      contentType,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Unable to upload your license: ${uploadError.message}`, {
      cause: uploadError,
    });
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ worker_license_path: path, updated_at: new Date().toISOString() })
    .eq("id", user.id)
    .eq("role", "worker")
    .select("id")
    .single();

  if (profileError) {
    throw new Error(`Unable to save your license record: ${profileError.message}`, {
      cause: profileError,
    });
  }
  return path;
}

export async function getWorkerLicenseSignedUrl(workerId) {
  assertAdmin();
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured.");
  }

  const supabase = getSupabase();
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("worker_license_path")
    .eq("id", workerId)
    .eq("role", "worker")
    .maybeSingle();

  if (profileError) {
    throw new Error(`Unable to load the worker license: ${profileError.message}`, {
      cause: profileError,
    });
  }
  if (!profile?.worker_license_path) {
    throw new Error("This worker has not uploaded a license.");
  }
  if (!profile.worker_license_path.startsWith(`${workerId}/`)) {
    throw new Error("The stored license path does not belong to this worker.");
  }

  const { data, error } = await supabase.storage
    .from("worker-licenses")
    .createSignedUrl(profile.worker_license_path, 300);

  if (error) {
    throw new Error(`Unable to create a secure license link: ${error.message}`, {
      cause: error,
    });
  }
  return data.signedUrl;
}

export async function resendSignupOtp(email) {
  if (!isSupabaseConfigured) {
    throw new Error("Email verification requires a configured Supabase project.");
  }

  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  const { error } = await getSupabase().auth.resend({
    type: "signup",
    email: normalizedEmail,
  });

  if (error) {
    throw error;
  }
}

export const registerUser = createAccount;
export const register = createAccount;

export async function loginUser(email, password, expectedRole) {
  const normalizedEmail = String(email || "").trim().toLowerCase();

  if (isSupabaseConfigured) {
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password: String(password || ""),
      });

      if (error) {
        throw error;
      }

      const user = data?.user;
      if (!user) {
        throw new Error("Invalid email or password.");
      }

      const { data: profileRow, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        throw new Error(
          `Signed in, but unable to load your profile: ${profileError.message}`,
          { cause: profileError }
        );
      }

      if (!profileRow) {
        throw new Error(
          "Your account profile was not found. Ensure the Supabase profiles table and signup trigger are set up."
        );
      }

      const profile = profileFromSupabaseRow(profileRow);
      const role = normalizeRole(profileRow.role);

      if (expectedRole && role !== normalizeRole(expectedRole)) {
        await supabase.auth.signOut();
        throw new Error(
          `This account is not registered as a ${expectedRole}.`
        );
      }

      const currentUser = {
        id: user.id,
        name: profile.name,
        fullName: profile.name,
        email: user.email,
        role,
        phone: profile.phone,
      };

      if (role === "worker") {
        cacheWorkerProfile(profile);
      }

      writeStorage(CURRENT_USER_KEY, currentUser);

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("seekyourneed-auth-change"));
      }

      return currentUser;
    } catch (error) {
      if (typeof error?.message === "string" && error.message.toLowerCase().includes("invalid login credentials")) {
        throw new Error("Invalid email or password.", { cause: error });
      }
      throw error;
    }
  }

  const user = getUsers().find(
    (item) =>
      String(item.email || "").toLowerCase() === normalizedEmail &&
      item.password === String(password || "")
  );

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  const role = normalizeRole(
    user.role || user.accountType || user.userType
  );

  if (expectedRole && role !== normalizeRole(expectedRole)) {
    throw new Error(
      `This account is not registered as a ${expectedRole}.`
    );
  }

  const currentUser = {
    id: user.id,
    name: user.name || user.fullName || "",
    fullName: user.fullName || user.name || "",
    email: user.email,
    role,
    phone: user.phone || "",
  };

  writeStorage(CURRENT_USER_KEY, currentUser);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("seekyourneed-auth-change"));
  }

  return currentUser;
}

export const login = loginUser;

export function getCurrentUser() {
  return readStorage(CURRENT_USER_KEY, null);
}

export async function logoutUser() {
  if (isSupabaseConfigured) {
    try {
      const supabase = getSupabase();
      await supabase.auth.signOut();
    } catch (error) {
      console.warn("Supabase sign-out failed:", error);
    }
  }

  localStorage.removeItem(CURRENT_USER_KEY);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("seekyourneed-auth-change"));
  }
}

export const logout = logoutUser;

export function isLoggedIn() {
  return Boolean(getCurrentUser());
}

// -------------------- WORKER PROFILES --------------------

export function getWorkerProfiles() {
  const profiles = readStorage(WORKER_PROFILES_KEY, []);

  return Array.isArray(profiles)
    ? profiles.map(normalizeProfile)
    : [];
}

// Only admin-approved workers appear on the customer-facing page.
export function getPublicWorkerProfiles() {
  return getWorkerProfiles().filter(
    (profile) =>
      profile.userId &&
      profile.verificationStatus === "approved" &&
      profile.verified === true
  );
}

export async function fetchPublicWorkerProfiles() {
  if (!isSupabaseConfigured) {
    return getPublicWorkerProfiles();
  }

  const { data, error } = await getSupabase()
    .from("public_worker_profile_details")
    .select("*");

  if (error) {
    throw new Error(`Unable to load approved workers: ${error.message}`, {
      cause: error,
    });
  }

  const workers = (data || []).map(profileFromSupabaseRow);
  const workerIds = workers.map((worker) => worker.userId || worker.id);

  if (workerIds.length === 0) return workers;

  let reviewResult = await getSupabase()
    .from("worker_reviews")
    .select("id, worker_id, customer_name, rating, comment, created_at")
    .in("worker_id", workerIds)
    .order("created_at", { ascending: false });

  if (isMissingReviewCustomerNameColumn(reviewResult.error)) {
    console.warn(
      "Worker review names are unavailable until the customer-name migration is applied."
    );
    reviewResult = await getSupabase()
      .from("worker_reviews")
      .select("id, worker_id, rating, comment, created_at")
      .in("worker_id", workerIds)
      .order("created_at", { ascending: false });
  }

  const { data: reviewRows, error: reviewsError } = reviewResult;

  if (reviewsError) {
    throw new Error(`Unable to load worker reviews: ${reviewsError.message}`, {
      cause: reviewsError,
    });
  }

  const reviewsByWorker = new Map();
  for (const row of reviewRows || []) {
    const workerId = String(row.worker_id);
    const reviews = reviewsByWorker.get(workerId) || [];
    reviews.push(reviewFromSupabaseRow(row));
    reviewsByWorker.set(workerId, reviews);
  }

  return workers.map((worker) => {
    const reviews = reviewsByWorker.get(String(worker.userId || worker.id)) || [];
    const rating =
      reviews.length > 0
        ? reviews.reduce((total, review) => total + review.rating, 0) /
          reviews.length
        : 0;
    return { ...worker, reviews, rating };
  });
}

export function getWorkerProfile(userId) {
  if (!userId) return null;

  return (
    getWorkerProfiles().find(
      (profile) =>
        String(profile.userId || profile.id) === String(userId)
    ) || null
  );
}

export async function updateWorkerProfile(profileData = {}) {
  const user = getCurrentUser();

  if (!user?.id) {
    throw new Error("Please log in before saving your worker profile.");
  }

  if (user.role && user.role !== "worker") {
    throw new Error("Only worker accounts can update a worker profile.");
  }

  if (
    !profileData ||
    typeof profileData !== "object" ||
    Array.isArray(profileData)
  ) {
    throw new Error("Invalid worker profile data.");
  }

  const profiles = getWorkerProfiles();

  const index = profiles.findIndex(
    (profile) =>
      String(profile.userId || profile.id) === String(user.id)
  );

  const previous = index >= 0 ? profiles[index] : {};

  const updated = normalizeProfile({
    ...previous,
    ...profileData,
    id: user.id,
    userId: user.id,
    name:
      profileData.name ||
      profileData.fullName ||
      previous.name ||
      user.name ||
      "",
    email: profileData.email || previous.email || user.email || "",
    // A worker cannot approve themselves by editing their profile.
    verificationStatus: previous.verificationStatus || "pending",
    verified: previous.verified === true,
    updatedAt: new Date().toISOString(),
  });

  if (isSupabaseConfigured) {
    let photoUrl = updated.photo;
    if (photoUrl.startsWith("data:image/")) {
      const photoBlob = await fetch(photoUrl).then((response) => response.blob());
      const extension = photoBlob.type.split("/")[1]?.replace("jpeg", "jpg") || "img";
      const photoPath = `${user.id}/${createId()}.${extension}`;
      const { error: uploadError } = await getSupabase()
        .storage.from("worker-photos")
        .upload(photoPath, photoBlob, {
          contentType: photoBlob.type,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(`Unable to upload your profile photo: ${uploadError.message}`, {
          cause: uploadError,
        });
      }

      const { data: publicPhoto } = getSupabase()
        .storage.from("worker-photos")
        .getPublicUrl(photoPath);
      photoUrl = publicPhoto.publicUrl;
    }

    const { data, error } = await getSupabase()
      .from("profiles")
      .update({
        full_name: updated.name,
        phone: updated.phone,
        profession: updated.profession,
        category: updated.category,
        location: updated.location,
        experience: updated.experience,
        price: updated.price,
        description: updated.description,
        skills: updated.skills,
        service_cities: updated.serviceCities,
        service_localities: updated.serviceLocalities,
        working_days: updated.workingDays,
        working_hours: updated.workingHours,
        working_locations: updated.workingLocations,
        photo_url: photoUrl,
        available: updated.available,
        updated_at: updated.updatedAt,
      })
      .eq("id", user.id)
      .select("*")
      .single();

    if (error) {
      throw new Error(`Unable to save your profile: ${error.message}`, {
        cause: error,
      });
    }

    const savedProfile = profileFromSupabaseRow(data);
    cacheWorkerProfile(savedProfile);
    return savedProfile;
  }

  if (index >= 0) {
    profiles[index] = updated;
  } else {
    profiles.push(updated);
  }

  writeStorage(WORKER_PROFILES_KEY, profiles);
  emitWorkerUpdate();

  return updated;
}

// -------------------- ADMIN WORKER VERIFICATION --------------------

export async function getAdminWorkerRecords() {
  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("profiles")
      .select("*")
      .eq("role", "worker")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Unable to load worker applications: ${error.message}`, {
        cause: error,
      });
    }

    return (data || []).map((row) => ({
      ...profileFromSupabaseRow(row),
      role: "worker",
      fullName: row.full_name,
      verificationStatus: row.verification_status,
      verified: row.verification_status === "approved",
      hasLicense: Boolean(row.worker_license_path),
    }));
  }

  const workerUsers = getUsers().filter(
    (user) =>
      normalizeRole(user.role || user.accountType || user.userType) ===
      "worker"
  );

  const profiles = getWorkerProfiles();

  return workerUsers.map((user) => {
    const profile =
      profiles.find(
        (item) => String(item.userId || item.id) === String(user.id)
      ) || {};

    const status = String(
      profile.verificationStatus ||
        user.verificationStatus ||
        (profile.verified === true || user.verified === true
          ? "approved"
          : "pending")
    ).toLowerCase();

    return {
      ...profile,
      id: user.id,
      userId: user.id,
      name: profile.name || user.name || user.fullName || "Worker",
      fullName: profile.name || user.name || user.fullName || "Worker",
      email: user.email || profile.email || "",
      role: "worker",
      phone: profile.phone || user.phone || "",
      profession:
        profile.profession || profile.category || user.profession || "Other",
      category:
        profile.category || profile.profession || user.profession || "Other",
      location: profile.location || user.location || "",
      experience: profile.experience || user.experience || 0,
      description: profile.description || user.description || "",
      verificationStatus: status,
      verified:
        status === "approved" &&
        (profile.verified === true || user.verified === true),
      createdAt: profile.createdAt || user.createdAt || "",
    };
  });
}

export async function setWorkerVerification(workerId, status) {
  const admin = getCurrentUser();

  if (!admin || admin.role !== "admin") {
    throw new Error("Only an admin can verify worker applications.");
  }

  const nextStatus = String(status || "").trim().toLowerCase();

  if (!["pending", "approved", "rejected"].includes(nextStatus)) {
    throw new Error("Invalid verification status.");
  }

  const id = String(workerId || "");

  if (!id) {
    throw new Error("Worker ID is missing.");
  }

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("profiles")
      .update({
        verification_status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("role", "worker")
      .select("*")
      .single();

    if (error) {
      throw new Error(`Unable to update worker verification: ${error.message}`, {
        cause: error,
      });
    }

    const updatedProfile = profileFromSupabaseRow(data);
    cacheWorkerProfile(updatedProfile);
    return updatedProfile;
  }

  const users = getUsers();

  const userIndex = users.findIndex(
    (user) =>
      String(user.id) === id &&
      normalizeRole(user.role || user.accountType || user.userType) ===
        "worker"
  );

  if (userIndex < 0) {
    throw new Error("Worker account not found.");
  }

  users[userIndex] = {
    ...users[userIndex],
    role: "worker",
    verificationStatus: nextStatus,
    verified: nextStatus === "approved",
    updatedAt: new Date().toISOString(),
  };

  writeStorage(USERS_KEY, users);

  const profiles = getWorkerProfiles();

  const profileIndex = profiles.findIndex(
    (profile) => String(profile.userId || profile.id) === id
  );

  const previous = profileIndex >= 0 ? profiles[profileIndex] : {};

  const updated = normalizeProfile({
    ...previous,
    id,
    userId: id,
    name:
      previous.name ||
      users[userIndex].name ||
      users[userIndex].fullName ||
      "Worker",
    email: previous.email || users[userIndex].email || "",
    verificationStatus: nextStatus,
    verified: nextStatus === "approved",
    updatedAt: new Date().toISOString(),
  });

  if (profileIndex >= 0) {
    profiles[profileIndex] = updated;
  } else {
    profiles.push(updated);
  }

  writeStorage(WORKER_PROFILES_KEY, profiles);
  emitWorkerUpdate();

  return updated;
}

// -------------------- SERVICE REQUESTS / BOOKINGS --------------------

export function getServiceRequests() {
  const requests = readStorage(REQUESTS_KEY, []);
  return Array.isArray(requests) ? requests : [];
}

export async function createServiceRequest(requestData = {}) {
  const user = getCurrentUser();

  if (!user) {
    throw new Error("Please log in before requesting a service.");
  }

  if (user.role === "worker") {
    throw new Error(
      "Worker accounts cannot submit customer service requests."
    );
  }

  if (
    !requestData ||
    typeof requestData !== "object" ||
    Array.isArray(requestData)
  ) {
    throw new Error("Invalid service request.");
  }

  const bookingDate =
    requestData.bookingDate ||
    requestData.preferredDate ||
    requestData.scheduledDate ||
    "";

  const bookingTime =
    requestData.bookingTime ||
    requestData.preferredTime ||
    requestData.scheduledTime ||
    requestData.serviceTime ||
    "";

  const paymentMethod = String(
    requestData.paymentMethod || requestData.paymentType || ""
  ).trim();
  const customerPhone = String(
    requestData.customerPhone || requestData.phone || ""
  ).trim();
  const serviceAddress = String(
    requestData.serviceAddress ||
      requestData.location ||
      requestData.address ||
      ""
  ).trim();

  const validPaymentMethods = ["Cash", "UPI"];

  if (
    bookingDate &&
    !/^\d{4}-\d{2}-\d{2}$/.test(String(bookingDate))
  ) {
    throw new Error("Please provide a valid booking date.");
  }

  if (
    bookingTime &&
    !/^\d{2}:\d{2}$/.test(String(bookingTime))
  ) {
    throw new Error("Please provide a valid booking time.");
  }

  if (
    paymentMethod &&
    !validPaymentMethods.includes(paymentMethod)
  ) {
    throw new Error("Payment method must be Cash, UPI, or Card.");
  }

  if (
    !/^[0-9+\-\s()]{7,20}$/.test(customerPhone) ||
    !/\d/.test(customerPhone)
  ) {
    throw new Error("Please provide a valid customer phone number.");
  }

  if (serviceAddress.length < 5) {
    throw new Error("Please provide the full service address.");
  }

  const estimatedPrice = Number(
    requestData.estimatedPrice ?? requestData.price ?? 0
  );

  const now = new Date().toISOString();

  const newRequest = {
    ...requestData,

    id: createId(),
    userId: user.id,
    customerName: user.name || user.fullName || "",
    customerEmail: user.email || "",
    customerPhone,

    serviceName: requestData.serviceName || requestData.service || "",

    workerId: requestData.workerId || requestData.workerUserId || "",
    workerUserId: requestData.workerUserId || requestData.workerId || "",
    workerName: requestData.workerName || "",
    workerPhone: requestData.workerPhone || "",

    location: serviceAddress,
    serviceAddress,

    // Booking date aliases
    bookingDate,
    preferredDate: requestData.preferredDate || bookingDate,
    scheduledDate: requestData.scheduledDate || bookingDate,

    // Booking time aliases
    bookingTime,
    preferredTime: requestData.preferredTime || bookingTime,
    scheduledTime: requestData.scheduledTime || bookingTime,
    serviceTime: requestData.serviceTime || bookingTime,

    // Payment and estimated cost
    paymentType: requestData.paymentType || paymentMethod || "",
    paymentMethod: paymentMethod || "",
    estimatedPrice: Number.isFinite(estimatedPrice) ? estimatedPrice : 0,
    paymentStatus: requestData.paymentStatus || "Pending",

    details: requestData.details || requestData.description || "",

    status: "Pending",
    createdAt: now,
    updatedAt: now,
  };

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("service_requests")
      .insert(serviceRequestToRow(newRequest))
      .select("*")
      .single();

    if (error) {
      throw new Error(`Unable to submit service request: ${error.message}`, {
        cause: error,
      });
    }

    return serviceRequestFromRow(data);
  }

  const requests = getServiceRequests();

  writeStorage(REQUESTS_KEY, [...requests, newRequest]);

  return newRequest;
}

export async function getMyServiceRequests() {
  const user = getCurrentUser();

  if (!user) return [];

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("service_requests")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Unable to load your service requests: ${error.message}`, {
        cause: error,
      });
    }

    const requests = (data || []).map(serviceRequestFromRow);
    const requestIds = requests.map((request) => request.id);
    if (requestIds.length === 0) return requests;

    const { data: reviews, error: reviewsError } = await getSupabase()
      .from("worker_reviews")
      .select("service_request_id, rating, comment, created_at")
      .in("service_request_id", requestIds);

    if (reviewsError) {
      throw new Error(`Unable to load your submitted reviews: ${reviewsError.message}`, {
        cause: reviewsError,
      });
    }

    const reviewsByRequest = new Map(
      (reviews || []).map((review) => [
        String(review.service_request_id),
        {
          rating: Number(review.rating),
          comment: review.comment || "",
          createdAt: review.created_at,
        },
      ])
    );
    const { data: reports, error: reportsError } = await getSupabase()
      .from("service_reports")
      .select("id, service_request_id, reason, description, status, created_at")
      .in("service_request_id", requestIds);

    if (reportsError) {
      throw new Error(`Unable to load your submitted reports: ${reportsError.message}`, {
        cause: reportsError,
      });
    }

    const reportsByRequest = new Map(
      (reports || []).map((report) => [
        String(report.service_request_id),
        {
          id: report.id,
          reason: report.reason,
          description: report.description || "",
          status: report.status,
          createdAt: report.created_at,
        },
      ])
    );
    return requests.map((request) => ({
      ...request,
      review: reviewsByRequest.get(String(request.id)) || null,
      report: reportsByRequest.get(String(request.id)) || null,
    }));
  }

  const savedReports = readStorage(SERVICE_REPORTS_KEY, []);
  return getServiceRequests()
    .filter((request) => String(request.userId) === String(user.id))
    .map((request) => {
      const worker = getWorkerProfile(request.workerId || request.workerUserId);
      const review = worker?.reviews?.find(
        (item) => String(item.serviceRequestId) === String(request.id)
      );
      const report = savedReports.find(
        (item) =>
          String(item.serviceRequestId) === String(request.id) &&
          String(item.customerId) === String(user.id)
      );
      return { ...request, review: review || null, report: report || null };
    });
}

export async function submitServiceReport(requestId, reason, description) {
  const user = getCurrentUser();
  const normalizedReason = String(reason || "").trim();
  const normalizedDescription = String(description || "").trim();

  if (!user?.id || user.role !== "customer") {
    throw new Error("Sign in with a customer account to report a request.");
  }
  if (!requestId) {
    throw new Error("Choose a service request to report.");
  }
  if (!SERVICE_REPORT_REASONS.includes(normalizedReason)) {
    throw new Error("Choose a valid reason for the report.");
  }
  if (!normalizedDescription || normalizedDescription.length > 1000) {
    throw new Error("Enter report details (up to 1,000 characters).");
  }

  if (isSupabaseConfigured) {
    const { data: request, error: requestError } = await getSupabase()
      .from("service_requests")
      .select("id")
      .eq("id", requestId)
      .eq("customer_id", user.id)
      .maybeSingle();

    if (requestError) {
      throw new Error(`Unable to verify this service request: ${requestError.message}`, {
        cause: requestError,
      });
    }
    if (!request) {
      throw new Error("You can only report your own service requests.");
    }

    const { data, error } = await getSupabase()
      .from("service_reports")
      .insert({
        service_request_id: request.id,
        customer_id: user.id,
        reason: normalizedReason,
        description: normalizedDescription,
      })
      .select("id, service_request_id, reason, description, status, created_at")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new Error("A report has already been submitted for this request.", {
          cause: error,
        });
      }
      throw new Error(`Unable to submit your report: ${error.message}`, {
        cause: error,
      });
    }
    return {
      id: data.id,
      serviceRequestId: data.service_request_id,
      customerId: user.id,
      reason: data.reason,
      description: data.description,
      status: data.status,
      createdAt: data.created_at,
    };
  }

  const request = getServiceRequests().find(
    (item) =>
      String(item.id) === String(requestId) &&
      String(item.userId) === String(user.id)
  );
  if (!request) {
    throw new Error("You can only report your own service requests.");
  }

  const storedReports = readStorage(SERVICE_REPORTS_KEY, []);
  const reports = Array.isArray(storedReports) ? storedReports : [];
  if (reports.some((item) => String(item.serviceRequestId) === String(requestId))) {
    throw new Error("A report has already been submitted for this request.");
  }

  const report = {
    id: createId(),
    serviceRequestId: request.id,
    customerId: user.id,
    reason: normalizedReason,
    description: normalizedDescription,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  writeStorage(SERVICE_REPORTS_KEY, [...reports, report]);
  return report;
}

export async function getWorkerServiceReports(workerId) {
  const user = getCurrentUser();
  const id = workerId || user?.id;

  if (!user?.id || user.role !== "worker" || String(id) !== String(user.id)) {
    throw new Error("Sign in with a worker account to view worker reports.");
  }

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("worker_service_reports")
      .select("*")
      .eq("worker_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Unable to load your reports: ${error.message}`, {
        cause: error,
      });
    }

    return (data || []).map((report) => ({
      ...report,
      serviceRequestId: report.service_request_id,
      workerId: report.worker_id,
      createdAt: report.created_at,
      reporterRole: "worker",
    }));
  }

  return readStorage(WORKER_REPORTS_KEY, [])
    .filter((report) => String(report.workerId) === String(id))
    .sort(
      (left, right) =>
        new Date(right.createdAt || 0).getTime() -
        new Date(left.createdAt || 0).getTime()
    );
}

export async function submitWorkerServiceReport(requestId, reason, description) {
  const user = getCurrentUser();
  const normalizedReason = String(reason || "").trim();
  const normalizedDescription = String(description || "").trim();

  if (!user?.id || user.role !== "worker") {
    throw new Error("Sign in with a worker account to submit a report.");
  }
  if (!requestId) {
    throw new Error("Choose a booking to report.");
  }
  if (!WORKER_REPORT_REASONS.includes(normalizedReason)) {
    throw new Error("Choose a valid reason for the report.");
  }
  if (!normalizedDescription || normalizedDescription.length > 1000) {
    throw new Error("Enter report details (up to 1,000 characters).");
  }

  if (isSupabaseConfigured) {
    const { data: request, error: requestError } = await getSupabase()
      .from("service_requests")
      .select("id")
      .eq("id", requestId)
      .eq("worker_id", user.id)
      .maybeSingle();

    if (requestError) {
      throw new Error(`Unable to verify this booking: ${requestError.message}`, {
        cause: requestError,
      });
    }
    if (!request) {
      throw new Error("You can only report a booking assigned to you.");
    }

    const { data, error } = await getSupabase()
      .from("worker_service_reports")
      .insert({
        service_request_id: request.id,
        worker_id: user.id,
        reason: normalizedReason,
        description: normalizedDescription,
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new Error("You have already submitted a report for this booking.", {
          cause: error,
        });
      }
      throw new Error(`Unable to submit your report: ${error.message}`, {
        cause: error,
      });
    }

    return {
      ...data,
      serviceRequestId: data.service_request_id,
      workerId: data.worker_id,
      createdAt: data.created_at,
      reporterRole: "worker",
    };
  }

  const request = getServiceRequests().find(
    (item) =>
      String(item.id) === String(requestId) &&
      String(item.workerId || item.workerUserId) === String(user.id)
  );
  if (!request) {
    throw new Error("You can only report a booking assigned to you.");
  }

  const reports = readStorage(WORKER_REPORTS_KEY, []);
  if (
    reports.some(
      (report) =>
        String(report.serviceRequestId) === String(requestId) &&
        String(report.workerId) === String(user.id)
    )
  ) {
    throw new Error("You have already submitted a report for this booking.");
  }

  const report = {
    id: createId(),
    serviceRequestId: requestId,
    workerId: user.id,
    reason: normalizedReason,
    description: normalizedDescription,
    status: "open",
    reporterRole: "worker",
    createdAt: new Date().toISOString(),
  };
  writeStorage(WORKER_REPORTS_KEY, [...reports, report]);
  return report;
}

export async function getWorkerReviews(workerId) {
  if (!workerId) return [];
  if (isSupabaseConfigured) {
    let result = await getSupabase()
      .from("worker_reviews")
      .select("id, worker_id, customer_name, rating, comment, created_at")
      .eq("worker_id", workerId)
      .order("created_at", { ascending: false });

    if (isMissingReviewCustomerNameColumn(result.error)) {
      console.warn(
        "Worker review names are unavailable until the customer-name migration is applied."
      );
      result = await getSupabase()
        .from("worker_reviews")
        .select("id, worker_id, rating, comment, created_at")
        .eq("worker_id", workerId)
        .order("created_at", { ascending: false });
    }

    const { data, error } = result;

    if (error) {
      throw new Error(`Unable to load worker reviews: ${error.message}`, {
        cause: error,
      });
    }
    return (data || []).map(reviewFromSupabaseRow);
  }
  return getWorkerProfile(workerId)?.reviews || [];
}

export async function getWorkerServiceRequests(workerId) {
  const user = getCurrentUser();
  const id = workerId || user?.id;

  if (!id) return [];

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("service_requests")
      .select("*")
      .eq("worker_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Unable to load worker bookings: ${error.message}`, {
        cause: error,
      });
    }

    return (data || []).map(serviceRequestFromRow);
  }

  const workerName = getWorkerProfile(id)?.name || user?.name || "";

  return getServiceRequests().filter((request) => {
    const requestWorkerId =
      request.workerId || request.workerUserId || "";

    if (requestWorkerId) {
      return String(requestWorkerId) === String(id);
    }

    return (
      String(request.workerName || "").trim().toLowerCase() ===
      String(workerName).trim().toLowerCase()
    );
  });
}

export async function updateRequestStatus(requestId, status) {
  const allowedStatuses = [
    "Pending",
    "Accepted",
    "In Progress",
    "Completed",
    "Rejected",
    "Cancelled",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid request status.");
  }

  if (isSupabaseConfigured) {
    const user = getCurrentUser();

    if (!user) {
      throw new Error("Please log in before updating a booking.");
    }

    if (status === "Accepted") {
      const { data: unpaidCommissions, error: commissionError } = await getSupabase()
        .from("service_requests")
        .select("id")
        .eq("worker_id", user.id)
        .in("commission_status", ["Pending", "Submitted", "Rejected"])
        .limit(1);

      if (commissionError) {
        throw new Error(`Unable to verify commission payment: ${commissionError.message}`);
      }

      if (unpaidCommissions?.length) {
        throw new Error(
          "Pay your pending 5% commission to the admin and wait for confirmation before accepting another job."
        );
      }
    }

    const { data, error } = await getSupabase()
      .from("service_requests")
      .update({ status })
      .eq("id", requestId)
      .select("*")
      .single();

    if (error) {
      throw new Error(`Unable to update booking status: ${error.message}`, {
        cause: error,
      });
    }

    return serviceRequestFromRow(data);
  }

  const user = getCurrentUser();
  const requests = getServiceRequests();

  const index = requests.findIndex(
    (request) => String(request.id) === String(requestId)
  );

  if (index < 0) {
    throw new Error("Service request not found.");
  }

  const updated = {
    ...requests[index],
    status,
    updatedAt: new Date().toISOString(),
  };

  if (status === "Accepted") {
    const hasPendingCommission = requests.some(
      (request) =>
        String(request.workerId || request.workerUserId) === String(user.id) &&
        ["Pending", "Submitted", "Rejected"].includes(request.commissionStatus)
    );

    if (hasPendingCommission) {
      throw new Error(
        "Pay your pending 5% commission to the admin and wait for confirmation before accepting another job."
      );
    }
  }

  requests[index] = updated;
  writeStorage(REQUESTS_KEY, requests);

  return updated;
}

export async function markRequestPaymentReceived(requestId) {
  const user = getCurrentUser();

  if (!user?.id || user.role !== "worker") {
    throw new Error("Only the assigned worker can confirm payment.");
  }

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase().rpc(
      "mark_service_request_paid",
      { request_id: requestId }
    );

    if (error) {
      throw new Error(`Unable to confirm payment: ${error.message}`, {
        cause: error,
      });
    }

    const updatedRequest = Array.isArray(data) ? data[0] : data;
    if (!updatedRequest) {
      throw new Error("Payment confirmation returned no updated request.");
    }
    return serviceRequestFromRow(updatedRequest);
  }

  const requests = getServiceRequests();
  const index = requests.findIndex(
    (request) =>
      String(request.id) === String(requestId) &&
      String(request.workerId || request.workerUserId) === String(user.id)
  );

  if (index < 0) {
    throw new Error("Service request not found.");
  }

  if (requests[index].status !== "Completed") {
    throw new Error("Payment can only be confirmed for completed jobs.");
  }

  if (requests[index].paymentStatus !== "Pending") {
    throw new Error("Payment has already been recorded.");
  }

  const updated = {
    ...requests[index],
    paymentStatus: "Paid",
    workerCommissionAmount: Number((Number(requests[index].estimatedPrice || 0) * 0.05).toFixed(2)),
    commissionStatus: "Pending",
    updatedAt: new Date().toISOString(),
  };

  requests[index] = updated;
  writeStorage(REQUESTS_KEY, requests);
  return updated;
}

export async function getMaintenanceMode() {
  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("platform_settings")
      .select("maintenance_enabled")
      .eq("id", true)
      .maybeSingle();

    if (error) {
      throw new Error(`Unable to load maintenance mode: ${error.message}`, {
        cause: error,
      });
    }

    return Boolean(data?.maintenance_enabled);
  }

  try {
    return readStorage(MAINTENANCE_MODE_KEY, false) === true;
  } catch {
    return false;
  }
}

export async function setMaintenanceMode(enabled) {
  assertAdmin();
  const maintenanceEnabled = Boolean(enabled);

  if (isSupabaseConfigured) {
    const { error } = await getSupabase()
      .from("platform_settings")
      .upsert(
        {
          id: true,
          maintenance_enabled: maintenanceEnabled,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      throw new Error(`Unable to update maintenance mode: ${error.message}`, {
        cause: error,
      });
    }
  } else {
    writeStorage(MAINTENANCE_MODE_KEY, maintenanceEnabled);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("seekyourneed-maintenance-change", {
        detail: { enabled: maintenanceEnabled },
      })
    );
  }

  return maintenanceEnabled;
}

const EMPTY_COMMISSION_PAYMENT_SETTINGS = {
  upiId: "",
  upiAccountName: "",
  bankName: "",
  bankAccountName: "",
  bankAccountNumber: "",
  bankIfsc: "",
};

function commissionPaymentSettingsFromRow(row = {}) {
  return {
    upiId: row.upi_id || "",
    upiAccountName: row.upi_account_name || "",
    bankName: row.bank_name || "",
    bankAccountName: row.bank_account_name || "",
    bankAccountNumber: row.bank_account_number || "",
    bankIfsc: row.bank_ifsc || "",
  };
}

export async function getCommissionPaymentSettings() {
  if (!getCurrentUser()?.id) {
    throw new Error("Please log in to view commission payment details.");
  }

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("commission_payment_settings")
      .select("upi_id, upi_account_name, bank_name, bank_account_name, bank_account_number, bank_ifsc")
      .eq("id", true)
      .maybeSingle();

    if (error) {
      throw new Error(`Unable to load commission payment details: ${error.message}`, {
        cause: error,
      });
    }

    return data
      ? commissionPaymentSettingsFromRow(data)
      : { ...EMPTY_COMMISSION_PAYMENT_SETTINGS };
  }

  return {
    ...EMPTY_COMMISSION_PAYMENT_SETTINGS,
    ...(readStorage(COMMISSION_PAYMENT_SETTINGS_KEY, {}) || {}),
  };
}

export async function saveCommissionPaymentSettings(settings = {}) {
  assertAdmin();
  const normalized = Object.fromEntries(
    Object.entries(EMPTY_COMMISSION_PAYMENT_SETTINGS).map(([key]) => [
      key,
      String(settings[key] || "").trim(),
    ])
  );
  const hasUpi = normalized.upiId && normalized.upiAccountName;
  const hasBank =
    normalized.bankName &&
    normalized.bankAccountName &&
    normalized.bankAccountNumber &&
    normalized.bankIfsc;

  if (!hasUpi && !hasBank) {
    throw new Error("Provide complete UPI details, complete bank details, or both.");
  }

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("commission_payment_settings")
      .upsert(
        {
          id: true,
          upi_id: normalized.upiId,
          upi_account_name: normalized.upiAccountName,
          bank_name: normalized.bankName,
          bank_account_name: normalized.bankAccountName,
          bank_account_number: normalized.bankAccountNumber,
          bank_ifsc: normalized.bankIfsc,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select("upi_id, upi_account_name, bank_name, bank_account_name, bank_account_number, bank_ifsc")
      .single();

    if (error) {
      throw new Error(`Unable to save commission payment details: ${error.message}`, {
        cause: error,
      });
    }

    return commissionPaymentSettingsFromRow(data);
  }

  writeStorage(COMMISSION_PAYMENT_SETTINGS_KEY, normalized);
  return normalized;
}

export async function submitWorkerCommission(
  requestId,
  paymentMethod,
  paymentReference = ""
) {
  const user = getCurrentUser();

  if (!user?.id || user.role !== "worker") {
    throw new Error("Only workers can submit a commission payment.");
  }

  const reference = String(paymentReference || "").trim();
  const normalizedMethod = String(paymentMethod || "").trim();
  if (!["UPI", "Bank Transfer"].includes(normalizedMethod)) {
    throw new Error("Choose UPI or bank transfer as the commission payment method.");
  }
  if (!reference) {
    throw new Error("Enter the UPI transaction or payment reference.");
  }

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase().rpc(
      "submit_worker_commission",
      {
        request_id: requestId,
        payment_method: normalizedMethod,
        payment_reference: reference,
      }
    );

    if (error) {
      throw new Error(`Unable to submit commission payment: ${error.message}`);
    }

    const updatedRequest = Array.isArray(data) ? data[0] : data;
    if (!updatedRequest) {
      throw new Error("Commission submission returned no updated booking.");
    }
    return serviceRequestFromRow(updatedRequest);
  }

  const requests = getServiceRequests();
  const index = requests.findIndex(
    (request) =>
      String(request.id) === String(requestId) &&
      String(request.workerId || request.workerUserId) === String(user.id)
  );

  if (index < 0) {
    throw new Error("Commission booking not found.");
  }

  if (!["Pending", "Rejected"].includes(requests[index].commissionStatus)) {
    throw new Error("This commission is not awaiting payment.");
  }

  const updated = {
    ...requests[index],
    commissionStatus: "Submitted",
    commissionPaymentMethod: normalizedMethod,
    commissionPaymentReference: reference,
    updatedAt: new Date().toISOString(),
  };
  requests[index] = updated;
  writeStorage(REQUESTS_KEY, requests);
  return updated;
}

export async function submitWorkerReview(requestId, rating, comment = "") {
  const user = getCurrentUser();
  const normalizedRating = Number(rating);
  const normalizedComment = String(comment).trim();

  if (!user?.id || user.role !== "customer") {
    throw new Error("Sign in with a customer account to submit a review.");
  }
  if (
    !Number.isInteger(normalizedRating) ||
    normalizedRating < 1 ||
    normalizedRating > 5
  ) {
    throw new Error("Choose a rating from 1 to 5 stars.");
  }
  if (normalizedComment.length > 1000) {
    throw new Error("Review comments must be 1,000 characters or fewer.");
  }

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("service_requests")
      .select("id, worker_id, status")
      .eq("id", requestId)
      .eq("customer_id", user.id)
      .maybeSingle();
    if (error) {
      throw new Error(`Unable to verify the completed booking: ${error.message}`, {
        cause: error,
      });
    }
    if (!data || data.status !== "Completed" || !data.worker_id) {
      throw new Error("Reviews can only be submitted for completed bookings with an assigned worker.");
    }

    const { data: review, error: insertError } = await getSupabase()
      .from("worker_reviews")
      .insert({
        service_request_id: data.id,
        worker_id: data.worker_id,
        customer_id: user.id,
        rating: normalizedRating,
        comment: normalizedComment || null,
      })
      .select("id, service_request_id, worker_id, rating, comment, created_at")
      .single();

    if (insertError) {
      const duplicate = insertError.code === "23505";
      throw new Error(
        duplicate
          ? "You have already reviewed this booking."
          : `Unable to submit your review: ${insertError.message}`,
        { cause: insertError }
      );
    }
    return {
      ...reviewFromSupabaseRow(review),
      customerId: user.id,
      customerName: user.name || user.fullName || "Customer",
    };
  }

  const requests = getServiceRequests();
  const request = requests.find(
    (item) =>
      String(item.id) === String(requestId) &&
      String(item.userId) === String(user.id)
  );
  if (!request || request.status !== "Completed") {
    throw new Error("Reviews can only be submitted for completed bookings.");
  }
  const profiles = getWorkerProfiles();
  const workerIndex = profiles.findIndex(
    (profile) =>
      String(profile.userId || profile.id) === String(request.workerId)
  );
  if (workerIndex < 0) throw new Error("The assigned worker profile was not found.");
  const reviews = Array.isArray(profiles[workerIndex].reviews)
    ? profiles[workerIndex].reviews
    : [];
  if (reviews.some((review) => String(review.serviceRequestId) === String(requestId))) {
    throw new Error("You have already reviewed this booking.");
  }
  const review = {
    id: createId(),
    serviceRequestId: requestId,
    workerId: request.workerId,
    customerId: user.id,
    customerName: user.name || "Customer",
    rating: normalizedRating,
    comment: normalizedComment,
    createdAt: new Date().toISOString(),
  };
  profiles[workerIndex] = { ...profiles[workerIndex], reviews: [...reviews, review] };
  writeStorage(WORKER_PROFILES_KEY, profiles);
  return review;
}

export async function getAdminCustomers() {
  assertAdmin();
  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("profiles")
      .select("id, full_name, email, phone, created_at")
      .eq("role", "customer")
      .order("created_at", { ascending: false });
    if (error) {
      throw new Error(`Unable to load customers: ${error.message}`, {
        cause: error,
      });
    }
    return (data || []).map((row) => ({
      id: row.id,
      name: row.full_name || "Customer",
      email: row.email || "",
      phone: row.phone || "",
      createdAt: row.created_at || "",
    }));
  }

  return getUsers()
    .filter((record) => normalizeRole(record.role || record.accountType) === "customer")
    .map((record) => ({
      id: record.id,
      name: record.name || record.fullName || "Customer",
      email: record.email || "",
      phone: record.phone || "",
      createdAt: record.createdAt || "",
    }));
}

export async function getAdminServiceRequests() {
  assertAdmin();
  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from("service_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      throw new Error(`Unable to load bookings: ${error.message}`, {
        cause: error,
      });
    }
    return (data || []).map(serviceRequestFromRow);
  }
  return [...getServiceRequests()].sort(
    (left, right) =>
      new Date(right.createdAt || 0).getTime() -
      new Date(left.createdAt || 0).getTime()
  );
}

export async function getAdminServiceReports() {
  assertAdmin();
  if (isSupabaseConfigured) {
    const [customerResult, workerResult] = await Promise.all([
      getSupabase()
        .from("service_reports")
        .select("*")
        .order("created_at", { ascending: false }),
      getSupabase()
        .from("worker_service_reports")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (customerResult.error) {
      throw new Error(`Unable to load customer reports: ${customerResult.error.message}`, {
        cause: customerResult.error,
      });
    }
    if (workerResult.error) {
      throw new Error(`Unable to load worker reports: ${workerResult.error.message}`, {
        cause: workerResult.error,
      });
    }

    return [
      ...(customerResult.data || []).map((report) => ({
        ...report,
        reporterRole: "customer",
        reporterId: report.customer_id,
      })),
      ...(workerResult.data || []).map((report) => ({
        ...report,
        reporterRole: "worker",
        reporterId: report.worker_id,
      })),
    ].sort(
      (left, right) =>
        new Date(right.created_at || 0).getTime() -
        new Date(left.created_at || 0).getTime()
    );
  }
  const customerReports = readStorage(SERVICE_REPORTS_KEY, []).map((report) => ({
    ...report,
    reporterRole: "customer",
    reporterId: report.customerId,
  }));
  const workerReports = readStorage(WORKER_REPORTS_KEY, []).map((report) => ({
    ...report,
    reporterRole: "worker",
    reporterId: report.workerId,
  }));
  return [...customerReports, ...workerReports].sort(
    (left, right) =>
      new Date(right.createdAt || 0).getTime() -
      new Date(left.createdAt || 0).getTime()
  );
}

export async function updateServiceReportStatus(
  reportId,
  status,
  reporterRole = "customer"
) {
  assertAdmin();
  if (!["reviewed", "resolved"].includes(status)) {
    throw new Error("Choose a valid report status.");
  }
  const table =
    reporterRole === "worker" ? "worker_service_reports" : "service_reports";

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase()
      .from(table)
      .update({ status })
      .eq("id", reportId)
      .select("*")
      .single();

    if (error) {
      throw new Error(`Unable to update the report: ${error.message}`, {
        cause: error,
      });
    }
    return { ...data, reporterRole };
  }

  const storageKey =
    reporterRole === "worker" ? WORKER_REPORTS_KEY : SERVICE_REPORTS_KEY;
  const reports = readStorage(storageKey, []);
  const index = reports.findIndex((report) => String(report.id) === String(reportId));
  if (index < 0) throw new Error("Report not found.");
  reports[index] = { ...reports[index], status };
  writeStorage(storageKey, reports);
  return { ...reports[index], reporterRole };
}

export async function markAdminPaymentReceived(requestId) {
  assertAdmin();
  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase().rpc(
      "admin_mark_service_request_paid",
      { request_id: requestId }
    );
    if (error) {
      throw new Error(`Unable to record payment: ${error.message}`, {
        cause: error,
      });
    }
    if (!data) throw new Error("Payment update returned no booking.");
    return serviceRequestFromRow(data);
  }
  const requests = getServiceRequests();
  const index = requests.findIndex(
    (request) => String(request.id) === String(requestId)
  );
  if (index < 0) throw new Error("Booking not found.");
  if (
    requests[index].status !== "Completed" ||
    requests[index].paymentStatus !== "Pending"
  ) {
    throw new Error("Only completed bookings with pending payment can be marked paid.");
  }
  const updated = {
    ...requests[index],
    paymentStatus: "Paid",
    updatedAt: new Date().toISOString(),
  };
  requests[index] = updated;
  writeStorage(REQUESTS_KEY, requests);
  return updated;
}

export async function confirmWorkerCommission(requestId) {
  assertAdmin();

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase().rpc(
      "confirm_worker_commission",
      { request_id: requestId }
    );
    if (error) {
      throw new Error(`Unable to confirm worker commission: ${error.message}`);
    }
    const updatedRequest = Array.isArray(data) ? data[0] : data;
    if (!updatedRequest) {
      throw new Error("Commission confirmation returned no booking.");
    }
    return serviceRequestFromRow(updatedRequest);
  }

  const requests = getServiceRequests();
  const index = requests.findIndex(
    (request) => String(request.id) === String(requestId)
  );
  if (index < 0) throw new Error("Booking not found.");
  if (requests[index].commissionStatus === "Paid") {
    return requests[index];
  }
  if (!["Pending", "Submitted", "Rejected"].includes(requests[index].commissionStatus)) {
    throw new Error("This worker commission is not awaiting admin confirmation.");
  }

  const updated = {
    ...requests[index],
    commissionStatus: "Paid",
    commissionPaidAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  requests[index] = updated;
  writeStorage(REQUESTS_KEY, requests);
  return updated;
}

export async function markWorkerCommissionNotReceived(requestId) {
  assertAdmin();

  if (isSupabaseConfigured) {
    const { data, error } = await getSupabase().rpc(
      "admin_reject_worker_commission",
      { request_id: requestId }
    );
    if (error) {
      throw new Error(`Unable to mark commission payment as not received: ${error.message}`);
    }
    const updatedRequest = Array.isArray(data) ? data[0] : data;
    if (!updatedRequest) {
      throw new Error("Commission rejection returned no booking.");
    }
    return serviceRequestFromRow(updatedRequest);
  }

  const requests = getServiceRequests();
  const index = requests.findIndex(
    (request) => String(request.id) === String(requestId)
  );
  if (index < 0) throw new Error("Booking not found.");
  if (requests[index].commissionStatus !== "Submitted") {
    throw new Error("Only submitted commission payments can be marked not received.");
  }

  const updated = {
    ...requests[index],
    commissionStatus: "Rejected",
    updatedAt: new Date().toISOString(),
  };
  requests[index] = updated;
  writeStorage(REQUESTS_KEY, requests);
  return updated;
}

export async function cancelServiceRequest(requestId) {
  const user = getCurrentUser();

  if (!user) {
    throw new Error("Please log in first.");
  }

  if (isSupabaseConfigured) {
    const { data: request, error: fetchError } = await getSupabase()
      .from("service_requests")
      .select("id, status")
      .eq("id", requestId)
      .eq("customer_id", user.id)
      .maybeSingle();

    if (fetchError) {
      throw new Error(`Unable to check the request: ${fetchError.message}`, {
        cause: fetchError,
      });
    }

    if (!request) {
      throw new Error("Request not found.");
    }

    if (["Completed", "Cancelled", "Rejected"].includes(request.status)) {
      throw new Error("This request can no longer be cancelled.");
    }

    const { data, error } = await getSupabase()
      .from("service_requests")
      .update({ status: "Cancelled" })
      .eq("id", requestId)
      .eq("customer_id", user.id)
      .select("*")
      .single();

    if (error) {
      throw new Error(`Unable to cancel the request: ${error.message}`, {
        cause: error,
      });
    }

    return serviceRequestFromRow(data);
  }

  const requests = getServiceRequests();

  const index = requests.findIndex(
    (request) =>
      String(request.id) === String(requestId) &&
      String(request.userId) === String(user.id)
  );

  if (index < 0) {
    throw new Error("Request not found.");
  }

  if (
    ["Completed", "Cancelled", "Rejected"].includes(
      requests[index].status
    )
  ) {
    throw new Error("This request can no longer be cancelled.");
  }

  const updated = {
    ...requests[index],
    status: "Cancelled",
    updatedAt: new Date().toISOString(),
  };

  requests[index] = updated;
  writeStorage(REQUESTS_KEY, requests);

  return updated;
}