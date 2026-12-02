"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Send } from "lucide-react";
import { BusinessShell } from "@/components/BusinessShell";
import { RichTextEditor } from "@/components/shared/RichTextEditor";
import { apiRequest } from "@/components/shared/apiClient";
import { notify } from "@/components/shared/AlertProvider";

export default function CreateBusinessSupportTicketPage() {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("general");
  const [priority, setPriority] = useState("medium");
  const [message, setMessage] = useState("<p></p>");
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      notify.error("Subject and message are required");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/shared/support-tickets", {
        method: "POST",
        body: JSON.stringify({
          module: "business",
          subject,
          category,
          priority,
          message,
        }),
      });
      notify.success("Support ticket created!");
      router.push("/dashboard/support");
    } catch (err: any) {
      notify.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BusinessShell
      title="Create Support Ticket"
      subtitle="Submit a detailed request to the Superadmin team"
    >
      <div className="mb-4">
        <Link
          href="/dashboard/support"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={14} /> Back to Tickets List
        </Link>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="general">General Support</option>
              <option value="verification">Business Verification</option>
              <option value="technical">Technical Issue</option>
              <option value="billing">Billing & Plans</option>
            </select>
          </div>

          <div className="md:col-span-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Priority <span className="text-red-600">*</span>
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div className="md:col-span-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subject <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your issue"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Description <span className="text-red-600">*</span>
          </label>
          <RichTextEditor
            value={message}
            onChange={setMessage}
            placeholder="Describe your issue in detail..."
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg"
        >
          <Send size={15} /> {submitting ? "Submitting..." : "Submit Ticket"}
        </button>
      </form>
    </BusinessShell>
  );
}
