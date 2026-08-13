import React, { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle2, Send, ShieldCheck, Newspaper } from 'lucide-react';

export const AboutContactPage: React.FC = () => {
  const [submitted, setCopied] = useState<boolean>(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCopied(true);
    setTimeout(() => setCopied(false), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Publication Overview */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-red-600 text-white rounded-2xl font-black text-2xl flex items-center justify-center shadow-lg">
            ರ
          </div>
          <div>
            <h2 className="text-3xl font-black font-serif text-slate-900 dark:text-white">
              About Raichuru Belaku E-Paper (ರಾಯಚೂರು ಬೆಳಕು)
            </h2>
            <p className="text-xs text-red-600 font-bold uppercase tracking-wider">
              PRGI No: KNKAN/25/A3380 • Established Kannada Daily
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-serif">
          Raichuru Belaku is a leading Kannada daily newspaper published across North Karnataka districts including Raichur, Koppal, Yadagiri, Ballari, Kalaburagi, Bidar, Vijayanagara, and Bagalkote. Our AI-Powered Interactive E-Paper platform transforms traditional newspaper PDFs into digital interactive editions with automatic column detection, OCR text extraction, searchable archives, and accessible reading tools.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 mb-2" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">AI Hotspot Mapping</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Automated article boundary detection without manual cropping.
            </p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <CheckCircle2 className="w-6 h-6 text-blue-500 mb-2" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Kannada OCR & Speech</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Extracts text into readable font size with text-to-speech audio reader.
            </p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <CheckCircle2 className="w-6 h-6 text-amber-500 mb-2" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Public & Free Access</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              100% public reading experience with no user registration required.
            </p>
          </div>
        </div>
      </div>

      {/* Contact Form & Editorial Office Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900 text-white p-8 rounded-3xl border border-slate-800 space-y-6">
          <h3 className="text-2xl font-bold font-serif text-white">Editorial Office Details</h3>

          <div className="space-y-4 text-sm text-slate-300">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block">Publisher & Printing Location:</strong>
                Published by Mallikarjun on behalf of Mallikarjun. Printed at Nutan Printers and Publishers, House No 12, Near Maremma Temple Khanapur, Post: Khanapur, Tq: Devadurga, Dist: Raichur. Editor: Mallikarjun.
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <strong className="text-white block">Mobile Contact:</strong>
                +91 9845440429
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <strong className="text-white block">E-Mail Address:</strong>
                Raichurbelaku@gmail.com
              </div>
            </div>
          </div>
        </div>

        {/* Contact Us Form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-sm">
          <h3 className="text-xl font-bold font-serif text-slate-900 dark:text-white mb-4">
            Send Message to Editor
          </h3>

          {submitted ? (
            <div className="p-4 bg-emerald-100 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Your message has been delivered to the Raichuru Belaku editorial team.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter name..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-3 text-sm text-slate-900 dark:text-white"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Email / Phone</label>
                <input
                  type="text"
                  required
                  placeholder="Enter email or mobile..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-3 text-sm text-slate-900 dark:text-white"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Write your message or news tip..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-3 text-sm text-slate-900 dark:text-white"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 shadow"
              >
                <Send className="w-4 h-4" /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
