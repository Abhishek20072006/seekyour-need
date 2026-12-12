
import { Link } from "react-router-dom";

export default function GetStarted() {
  const steps = [
    {
      number: "01",
      title: "Explore Services",
      description:
        "Browse available service categories and choose the help you need.",
    },
    {
      number: "02",
      title: "Find a Worker",
      description:
        "Browse professionals and select a worker for your requirements.",
    },
    {
      number: "03",
      title: "Submit a Request",
      description:
        "Provide your location and describe the work you need.",
    },
    {
      number: "04",
      title: "Track Your Request",
      description:
        "Visit My Requests to view your saved service requests and their status.",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-br from-blue-700 to-indigo-800 px-4 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="font-semibold uppercase tracking-widest text-blue-200">
            Get Started
          </p>

          <h1 className="mt-4 text-4xl font-bold sm:text-5xl">
            Welcome to SeekYourNeed
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-blue-100">
            Discover local services, browse workers, and submit your
            service requirements in a few simple steps.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="rounded-lg bg-white px-6 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Create Account
            </Link>

            <Link
              to="/login"
              className="rounded-lg border border-white/50 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Login
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              How It Works
            </h2>

            <p className="mt-3 text-gray-600">
              Four simple steps to request the service you need.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <article
                key={step.number}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="text-3xl font-bold text-blue-600">
                  {step.number}
                </div>

                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {step.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Link
              to="/services"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Browse Services
            </Link>

            <Link
              to="/find-workers"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-800 transition hover:bg-gray-50"
            >
              Find Workers
            </Link>

            <Link
              to="/my-requests"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-800 transition hover:bg-gray-50"
            >
              My Requests
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
