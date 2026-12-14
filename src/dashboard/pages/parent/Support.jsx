import { useState } from "react";
import { Headphones, Mail, MessageCircle, Phone } from "lucide-react";
export default function Support() {
  const [topic, setTopic] = useState("Appointment or consultation");
  const [message, setMessage] = useState("");
  const send = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Digital Pet Clinic support: ${topic}`);
    const body = encodeURIComponent(message);
    window.location.href = `mailto:digitalpetclinic@gmail.com?subject=${subject}&body=${body}`;
  };
  return (
    <div className="mx-auto max-w-[1000px] space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Help & Support
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Get help with your account, pets, consultations and payments.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="dash-card p-5">
          <Mail className="mb-3 text-[#0077b6]" />
          <h2 className="font-bold">Email Support</h2>
          <p className="mt-1 text-sm text-slate-500">
            Send your question to our support team.
          </p>
          <a
            className="mt-3 inline-block text-sm font-semibold text-[#0077b6]"
            href="mailto:digitalpetclinic@gmail.com"
          >
            digitalpetclinic@gmail.com
          </a>
        </div>
        <div className="dash-card p-5">
          <MessageCircle className="mb-3 text-[#0077b6]" />
          <h2 className="font-bold">Consultation Help</h2>
          <p className="mt-1 text-sm text-slate-500">
            Find help with booking, rescheduling or joining a consultation.
          </p>
        </div>
        <div className="dash-card p-5">
          <Phone className="mb-3 text-[#0077b6]" />
          <h2 className="font-bold">Request a callback</h2>
          <p className="mt-1 text-sm text-slate-500">
            Send your request and include a preferred contact time.
          </p>
        </div>
      </div>
      <form onSubmit={send} className="dash-card space-y-4 p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <Headphones className="text-[#0077b6]" />
          <h2 className="font-bold">Contact support</h2>
        </div>
        <label className="block text-sm font-medium text-slate-700">
          Topic
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 p-3"
          >
            <option>Appointment or consultation</option>
            <option>Pet profile</option>
            <option>Medical records or prescription</option>
            <option>Payment or receipt</option>
            <option>Account or login</option>
            <option>Other</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          How can we help?
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 p-3"
            placeholder="Describe your issue..."
          />
        </label>
        <button className="rounded-xl bg-[#0077b6] px-5 py-3 text-sm font-semibold text-white">
          Send support request
        </button>
        <p className="text-xs text-slate-500">
          This opens your email application with the message filled in. No
          support ticket is created in the database.
        </p>
      </form>
    </div>
  );
}
