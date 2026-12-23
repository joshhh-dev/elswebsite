"use client";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaPaperPlane } from "react-icons/fa";
import { toast, ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Button from "@/app/components/Button";

export default function ContactUsPage() {
  const form = useRef();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const sendEmail = async (e) => {
    e.preventDefault();
    setSending(true);
    const formData = new FormData(form.current);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        // Wait for plane animation before showing toast
        setTimeout(() => {
          setSent(true);
          toast.success(
            <div className="flex flex-col items-center text-white">
              <FaPaperPlane className="text-3xl animate-bounce mb-2" />
              <span className="font-semibold text-lg">Inquiry Sent Successfully!</span>
              <p className="text-sm opacity-90">We’ll get back to you soon.</p>
            </div>,
            {
              position: "top-center",
              autoClose: 3000,
              hideProgressBar: false,
              theme: "colored",
              transition: Slide,
            }
          );

          form.current.reset();
          setTimeout(() => setSent(false), 1500);
        }, 1000);
      } else {
        toast.error("Failed to send message. Please try again.");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred. Please try again later.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="bg-white text-gray-900">
      <ToastContainer />

      {/* ===== HERO SECTION ===== */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-5xl mx-auto px-6 pt-28 md:pt-36 pb-12 text-center"
      >
        <p className="text-sm font-semibold text-brand-blue uppercase tracking-wide mb-3">
          Get in Touch
        </p>
        <h1 className="text-4xl md:text-5xl font-bold text-brand-navy mb-4">
          Contact ELS Philippines Inc.
        </h1>
        <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
          Have a question about our products, services, or need expert advice?
          We&apos;re here to help you every step of the way.
        </p>
      </motion.section>

      {/* ===== CONTACT SECTION ===== */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="bg-gray-50 py-16 md:py-20 px-6 md:px-12"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 rounded-3xl overflow-hidden shadow-xl">
          {/* ===== LEFT: CONTACT INFO (dark panel, matches sitewide inquiry-form pattern) ===== */}
          <div className="bg-brand-navy text-white p-10 md:p-12 flex flex-col justify-center">
            <span className="inline-block self-start bg-brand-blue text-white text-sm font-semibold px-5 py-2 rounded-full mb-6">
              Contact Information
            </span>
            <h2 className="text-2xl md:text-3xl font-bold leading-tight mb-8">
              We&apos;d love to hear from you.
            </h2>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <span className="shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <FaPhoneAlt className="text-brand-cyan" />
                </span>
                <div>
                  <p className="font-semibold">Phone</p>
                  <p className="text-gray-300">+63 917 628 9839</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <FaEnvelope className="text-brand-cyan" />
                </span>
                <div>
                  <p className="font-semibold">Email</p>
                  <p className="text-gray-300">Elsevents35@gmail.com</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <FaMapMarkerAlt className="text-brand-cyan" />
                </span>
                <div>
                  <p className="font-semibold">Office</p>
                  <p className="text-gray-300">
                    M4 & M5 Goldland Tower 10 Eisenhower St. Greenhills, San Juan City
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ===== RIGHT: CONTACT FORM ===== */}
          <div className="bg-white p-10 md:p-12">
            <h2 className="text-2xl font-bold text-brand-navy mb-6">Inquire now</h2>
            <form ref={form} onSubmit={sendEmail} className="space-y-5">
              <div>
                <label className="block text-gray-700 font-semibold mb-2 text-sm">Name</label>
                <input
                  type="text"
                  name="user_name"
                  placeholder="Your full name"
                  required
                  suppressHydrationWarning
                  className="w-full border border-gray-300 bg-gray-100 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2 text-sm">Email</label>
                <input
                  type="email"
                  name="user_email"
                  placeholder="you@example.com"
                  required
                  suppressHydrationWarning
                  className="w-full border border-gray-300 bg-gray-100 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2 text-sm">Message</label>
                <textarea
                  name="message"
                  rows="5"
                  placeholder="How can we help you?"
                  required
                  suppressHydrationWarning
                  className="w-full border border-gray-300 bg-gray-100 text-gray-900 p-3 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none transition-all resize-none"
                ></textarea>
              </div>

              <Button
                type="submit"
                disabled={sending}
                suppressHydrationWarning
                variant="primary"
                size="md"
                rounded="full"
                className="w-full relative overflow-hidden"
              >
                {sending ? (
                  <div className="relative">
                    {/* Airplane Animation */}
                    <motion.div
                      key="plane"
                      initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                      animate={{
                        x: [0, 50, 100, 200, 250],
                        y: [0, -30, -80, -160, -220],
                        rotate: [0, 20, 45, 60, 80],
                        opacity: [1, 0.9, 0.7, 0.4, 0],
                      }}
                      transition={{ duration: 1.2, ease: "easeInOut" }}
                      className="absolute"
                    >
                      <FaPaperPlane className="text-2xl text-white" />
                    </motion.div>

                    {[...Array(4)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ x: 0, y: 0, opacity: 0.3 }}
                        animate={{
                          x: [0, 40 * (i + 1), 80 * (i + 1), 160 * (i + 1)],
                          y: [0, -20 * (i + 1), -60 * (i + 1), -100 * (i + 1)],
                          opacity: [0.3, 0.2, 0.1, 0],
                        }}
                        transition={{
                          duration: 1.2,
                          ease: "easeInOut",
                          delay: i * 0.05,
                        }}
                        className="absolute w-8 h-1 rounded-full"
                        style={{
                          background:
                            "linear-gradient(to right, rgba(255,255,255,0.5), transparent)",
                          filter: "blur(2px)",
                        }}
                      />
                    ))}
                  </div>
                ) : sent ? (
                  <motion.span
                    key="sent"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                  >
                    Sent ✅
                  </motion.span>
                ) : (
                  <>
                    <FaPaperPlane className="text-xl" />
                    Send Message
                  </>
                )}
              </Button>

              {sending && (
                <p className="text-sm text-brand-blue text-center animate-pulse">
                  Sending your message...
                </p>
              )}
            </form>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
