import { useCallback, useEffect, useMemo, useState } from "react";
import { Mail, Phone, RefreshCw, Search, Users } from "lucide-react";
import { getAdminCustomers } from "../../lib/auth";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setCustomers(await getAdminCustomers());
    } catch (err) {
      console.error("Unable to load admin customers:", err);
      setError(err.message || "Could not load customers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    getAdminCustomers()
      .then((records) => {
        if (isMounted) setCustomers(records);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Unable to load admin customers:", err);
        setError(err.message || "Could not load customers.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return customers.filter((customer) =>
      [customer.name, customer.email, customer.phone]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [customers, search]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Customers
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            View customer accounts and their contact information. Account credentials are never displayed.
          </p>
        </div>
        <button
          type="button"
          onClick={loadCustomers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </header>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:p-5">
          <label className="relative block w-full sm:max-w-md">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customers"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </label>
          <p className="text-sm text-slate-500">
            Showing {filteredCustomers.length} of {customers.length}
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Loading customers…</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-12 text-center">
            <Users size={32} className="mx-auto text-slate-300" />
            <p className="mt-3 font-semibold text-slate-800">
              {error ? "Customer data is unavailable." : "No customers found."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredCustomers.map((customer) => (
              <li key={customer.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700">
                    {(customer.name || "C").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{customer.name || "Customer"}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Joined {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : "date unavailable"}
                    </p>
                  </div>
                </div>
                <div className="grid gap-2 text-sm text-slate-600 sm:min-w-72">
                  {customer.email ? (
                    <a className="flex min-w-0 items-center gap-2 hover:text-indigo-700" href={`mailto:${customer.email}`}>
                      <Mail size={15} className="shrink-0" />
                      <span className="break-all">{customer.email}</span>
                    </a>
                  ) : (
                    <p className="text-slate-400">Email not provided</p>
                  )}
                  {customer.phone ? (
                    <a className="flex items-center gap-2 hover:text-indigo-700" href={`tel:${customer.phone}`}>
                      <Phone size={15} />
                      {customer.phone}
                    </a>
                  ) : (
                    <p className="text-slate-400">Phone not provided</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
