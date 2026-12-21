import React, { useState } from 'react';
import api from '../services/api';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { useToast } from '../contexts/ToastContext';
import { Mail, MapPin, Send, ShieldCheck } from 'lucide-react';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/contact', form);
      addToast(res.data?.message || 'Message sent successfully!', 'success');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to send message. Please check all fields.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-heading font-bold text-slate-900 dark:text-white">Contact Us</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Questions about hiring, candidate verification, or platform support? Send our team a message.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 space-y-5">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">Support Email</h3>
              <p className="text-xs text-slate-500 mt-1">support@jobportal.local</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">Headquarters</h3>
              <p className="text-xs text-slate-500 mt-1">Bangalore & Hyderabad, India</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">Trust & Safety</h3>
              <p className="text-xs text-slate-500 mt-1">Every recruiter company ID is reviewed by our Security Admin team.</p>
            </div>
          </div>
        </Card>

        <Card className="p-6 md:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm dark:text-white"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm dark:text-white"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Subject</label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm dark:text-white"
                placeholder="How can we help?"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Message</label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm dark:text-white"
                placeholder="Write your message..."
              />
            </div>
            <Button type="submit" loading={submitting} className="inline-flex items-center gap-2">
              <Send className="w-4 h-4" /> Send Message
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Contact;
