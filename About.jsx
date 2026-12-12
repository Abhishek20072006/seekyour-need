
import React from "react";
import {
  Target,
  Eye,
  HeartHandshake,
  ShieldCheck,
  Users,
  Search,
  MessageCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Handshake,
  TrendingUp,
} from "lucide-react";
import "animate.css";

const values = [
  {
    icon: ShieldCheck,
    title: "Trust and Transparency",
    description:
      "We encourage customers to compare service details and make informed decisions.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: HeartHandshake,
    title: "Customer First",
    description:
      "We aim to make finding reliable local services easier and more convenient.",
    color: "bg-purple-50 text-purple-600",
  },
  {
    icon: Users,
    title: "Local Opportunities",
    description:
      "We help skilled professionals connect with people looking for their services.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: TrendingUp,
    title: "Continuous Improvement",
    description:
      "We aim to improve the experience of discovering and choosing local workers.",
    color: "bg-amber-50 text-amber-600",
  },
];

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Discover",
    description:
      "Search for a service and explore relevant professionals.",
  },
  {
    number: "02",
    icon: MessageCircle,
    title: "Compare and Connect",
    description:
      "Review profiles and send a request to a suitable professional.",
  },
  {
    number: "03",
    icon: CheckCircle2,
    title: "Get Started",
    description:
      "Share your requirements and coordinate the service details.",
  },
];

function About() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-white text-gray-900">
      {/* HERO */}
      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-10">
          <div className="animate__animated animate__fadeInLeft">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              <Sparkles size={16} />
              About SeekYourNeed
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Connecting people
              <span className="block text-blue-600">
                with skilled hands.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 sm:text-lg">
              SeekYourNeed is designed to make discovering local
              service professionals easier. Our goal is to help
              customers find suitable workers while giving skilled
              professionals a platform to reach nearby customers.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="/services"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white transition duration-200 hover:bg-blue-700 active:scale-95"
              >
                Explore Services
                <ArrowRight size={18} />
              </a>

              <a
                href="/workers"
                className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-3.5 font-bold text-gray-700 transition hover:border-blue-200 hover:text-blue-600"
              >
                Find Workers
              </a>
            </div>
          </div>

          {/* PURPOSE CARD */}
          <div className="animate__animated animate__fadeInRight">
            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-xl shadow-gray-100 sm:p-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Handshake size={29} />
              </div>

              <h2 className="mt-6 text-2xl font-extrabold text-gray-900">
                One platform. Local connections.
              </h2>

              <p className="mt-4 leading-7 text-gray-600">
                Whether you need help with a home repair, cleaning,
                painting, or technical support, SeekYourNeed helps
                you discover service categories and explore worker
                profiles in one place.
              </p>

              <div className="mt-7 space-y-4">
                {[
                  "Discover services in one place",
                  "Explore worker profiles and skills",
                  "Send service or booking requests",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />
                    <p className="text-sm leading-6 text-gray-700">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MISSION AND VISION */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-2xl text-center animate__animated animate__fadeInDown">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Our purpose
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            What drives us
          </h2>
          <p className="mt-4 leading-7 text-gray-600">
            We want to make local service discovery simple, accessible,
            and useful for both customers and professionals.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <article className="animate__animated animate__fadeInUp rounded-2xl border border-gray-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl sm:p-9">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Target size={28} />
            </div>

            <h3 className="mt-6 text-2xl font-extrabold text-gray-900">
              Our Mission
            </h3>

            <p className="mt-4 leading-8 text-gray-600">
              To create a convenient platform where customers can
              discover skilled local workers, understand their
              service options, and connect with professionals for
              their everyday needs.
            </p>
          </article>

          <article
            className="animate__animated animate__fadeInUp rounded-2xl border border-gray-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl sm:p-9"
            style={{ animationDelay: "120ms" }}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Eye size={28} />
            </div>

            <h3 className="mt-6 text-2xl font-extrabold text-gray-900">
              Our Vision
            </h3>

            <p className="mt-4 leading-8 text-gray-600">
              To become a useful and accessible destination for
              local service discovery, helping communities connect
              customers with capable professionals and supporting
              opportunities for skilled workers.
            </p>
          </article>
        </div>
      </section>

      {/* VALUES */}
      <section className="border-y border-gray-100 bg-gray-50">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
          <div className="mx-auto max-w-2xl text-center animate__animated animate__fadeInDown">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              What matters to us
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Our Core Values
            </h2>
            <p className="mt-4 leading-7 text-gray-600">
              The principles that guide our approach to connecting
              customers and service professionals.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => {
              const Icon = value.icon;

              return (
                <article
                  key={value.title}
                  style={{ animationDelay: `${index * 100}ms` }}
                  className="animate__animated animate__fadeInUp rounded-2xl border border-gray-100 bg-white p-6 transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${value.color}`}
                  >
                    <Icon size={24} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-gray-900">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-600">
                    {value.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-2xl text-center animate__animated animate__fadeInDown">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            A simple process
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            How SeekYourNeed Works
          </h2>
          <p className="mt-4 leading-7 text-gray-600">
            A straightforward way to discover services and connect
            with local professionals.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                style={{ animationDelay: `${index * 100}ms` }}
                className="animate__animated animate__fadeInUp rounded-2xl border border-gray-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon size={24} />
                  </span>

                  <span className="text-3xl font-extrabold text-blue-100">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-bold text-gray-900">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-gray-600">
                  {step.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-8 sm:pb-20 lg:px-10">
        <div className="animate__animated animate__fadeInUp rounded-3xl border border-blue-100 bg-blue-50 px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
            <HeartHandshake size={28} />
          </div>

          <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Let's make finding local services easier
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-600">
            Explore available services or discover professionals
            who can help with your next task.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href="/services"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white transition duration-200 hover:bg-blue-700 active:scale-95"
            >
              Explore Services
              <ArrowRight size={18} />
            </a>

            <a
              href="/register"
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-3.5 font-bold text-gray-700 transition hover:border-blue-200 hover:text-blue-600"
            >
              Join SeekYourNeed
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
