import { useState, type FormEvent } from "react";
import { useNotifications } from "@/Core/Context/NotificationContext";
import {
  Alert,
  Button,
  FORM_SCHEMAS,
  FormInput,
  FormTextarea,
  useForm,
} from "@/Shared";
import "./ContactPage.scss";

export function ContactPage() {
  const { showToast } = useNotifications();
  const { values, errors, handleChange, handleBlur, validateAll, resetForm } = useForm({
    initialValues: {
      fullName: "",
      email: "",
      subject: "",
      message: "",
    },
    schema: FORM_SCHEMAS.contact,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validateAll()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      showToast({
        title: "Message Sent",
        body: "VillageMart Support received your inquiry and will reply shortly.",
        variant: "success",
      });
      resetForm();
    }, 500);
  }

  return (
    <div className="eco-contact bg-white text-slate-800">
      <section className="eco-contact__hero py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto text-center max-w-2xl">
          <span className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-lime-800 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-lime-600" />
            Get In Touch
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 mt-5">
            We&apos;d Love to <span className="text-lime-700">Hear From You</span>
          </h1>
          <p className="text-slate-700 text-sm sm:text-base mt-4 leading-relaxed">
            Have a question about our organic produce, bulk farm orders, or 10-minute
            delivery coverage? Reach out to our team anytime.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-lime-600 font-bold text-xs uppercase tracking-wider">
                Customer Support
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Visit or Contact Our Store
              </h2>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Our support team is available 7 days a week to assist with orders,
                subscriptions, and farm partnerships.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              {[
                {
                  icon: "📍",
                  title: "Store Address",
                  line1: "4710-4890 Breckinridge St, USK",
                  line2: "Mon – Sun: 6:00 AM – 11:30 PM",
                },
                {
                  icon: "✉️",
                  title: "Email Support",
                  line1: "support@villagemart.in",
                  line2: "Average response time: under 15 mins",
                },
                {
                  icon: "📞",
                  title: "Phone & WhatsApp",
                  line1: "+91 1800-202-1490",
                  line2: "Free delivery above ₹149 • 24/7 Support",
                },
              ].map((info) => (
                <div
                  key={info.title}
                  className="bg-slate-50/80 border border-slate-100 rounded-2xl p-5 flex items-start gap-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-lime-100 text-xl flex items-center justify-center shrink-0">
                    {info.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{info.title}</h3>
                    <p className="text-sm font-semibold text-lime-700 mt-0.5">
                      {info.line1}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{info.line2}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-lg p-6 sm:p-10">
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Send Us a Message
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-6">
                Fill out the form below and we&apos;ll get back to you shortly.
              </p>

              {submitted && (
                <Alert
                  variant="success"
                  className="mb-6"
                  onDismiss={() => setSubmitted(false)}
                >
                  Thank you! Your message has been sent to Ecolife Support.
                </Alert>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <FormInput
                    id="fullName"
                    name="fullName"
                    label="Your Name"
                    requiredMark
                    placeholder="Gaurav Jaiswal"
                    value={values.fullName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.fullName}
                  />

                  <FormInput
                    id="email"
                    name="email"
                    type="email"
                    label="Email Address"
                    requiredMark
                    placeholder="you@example.com"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.email}
                  />
                </div>

                <FormInput
                  id="subject"
                  name="subject"
                  label="Subject"
                  requiredMark
                  placeholder="Order inquiry, bulk organic supply, feedback..."
                  value={values.subject}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.subject}
                />

                <FormTextarea
                  id="message"
                  name="message"
                  label="Message"
                  requiredMark
                  rows={5}
                  maxCount={1000}
                  placeholder="Write your message here..."
                  value={values.message}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.message}
                />

                <Button
                  type="submit"
                  size="lg"
                  isLoading={isSubmitting}
                  loadingText="Sending Message..."
                >
                  Send Message
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ContactPage;
