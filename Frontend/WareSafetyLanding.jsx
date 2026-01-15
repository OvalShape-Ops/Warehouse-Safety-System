import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Target, Users, Award, Play, ChevronRight } from 'lucide-react';

/**
 * WareSafety Train – Promotional Landing Page
 * Frontend prototype developed using React and Tailwind CSS
 * 360° training environment powered by A-Frame (Demo page)
 */

export default function WareSafetyLanding() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const goToDemo = () => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        if (user && user.role === 'employee') {
          navigate('/demo');
        } else {
          navigate('/login');
        }
      } catch (e) {
        navigate('/login');
      }
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-white">

      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold" style={{ color: 'oklch(.48 .14 200)' }}>
               <a href="#home" className="text-gray-700 transition">WareSafety Train </a>
            </h1>

            <div className="hidden md:flex items-center gap-8">
              <a href="#home" className="text-gray-700 transition">Home</a>
              <a href="#about" className="text-gray-700 transition">About</a>

              {/* Prototype Login */}
              <button
                className="text-gray-700 transition font-medium"
                onClick={() => navigate('/login')}
              >
                Login
              </button>

              <button
                onClick={goToDemo}
                className="px-5 py-2 border-2 rounded-md font-medium"
                style={{
                  borderColor: 'oklch(.48 .14 200)',
                  color: 'oklch(.48 .14 200)',
                }}
              >
                Demo
              </button>

              <a href="#contact" className="text-gray-700 transition">Contact</a>
            </div>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-gray-700"
            >
              ☰
            </button>
          </div>

          {menuOpen && (
            <div className="md:hidden mt-4 space-y-3">
              <a href="#home" className="block">Home</a>
              <a href="#about" className="block">About</a>
              <button
                className="block text-left"
                onClick={() => navigate('/login')}
              >
                Employee Login
              </button>
              <button onClick={goToDemo} className="block">Demo</button>
              <a href="#contact" className="block">Contact</a>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section
        id="home"
        className="text-white py-20 px-4"
        style={{ background: 'linear-gradient(to right, oklch(.48 .14 200), oklch(.45 .14 200))' }}
      >
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Welcome to WareSafety Train
          </h2>

          <p className="text-xl md:text-2xl mb-6">
            Leading the way in immersive workplace safety education
          </p>

          <p className="text-lg mb-6 max-w-3xl mx-auto">
            Experience realistic warehouse scenarios through 360-degree virtual environments
            that engage and educate like never before.
          </p>

          <p className="text-base max-w-2xl mx-auto opacity-90">
            Designed for warehouse managers and safety officers to improve safety awareness,
            reduce workplace incidents, and standardise employee training.
          </p>

          <div className="flex justify-center gap-4 mt-10">
            <button
              onClick={goToDemo}
              className="px-8 py-4 bg-white rounded-lg font-semibold flex items-center gap-2"
              style={{ color: 'oklch(.48 .14 200)' }}
            >
              <Play className="w-5 h-5" />
              Start Training Now
            </button>
            <a href="#about" className="px-8 py-4 border-2 border-white rounded-lg">
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-6">About Our Training</h3>

          <div className="bg-white p-8 rounded-lg shadow-md">
            <p className="text-gray-700 mb-4">
              WareSafety Train provides immersive, web-based safety training through
              interactive 360-degree warehouse environments. Employees can safely
              identify hazards and respond to safety scenarios before encountering
              them in real-world situations.
            </p>
            <p className="text-gray-700">
              The platform is developed using modern web technologies including
              React and A-Frame to ensure performance, scalability, and accessibility.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-10">
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <BookOpen className="mx-auto mb-4" />
              <h4 className="font-bold mb-2">Immersive Learning</h4>
              <p>360° environments simulate real warehouse conditions.</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <Users className="mx-auto mb-4" />
              <h4 className="font-bold mb-2">Expert Content</h4>
              <p>Training concepts based on industry safety standards.</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <Award className="mx-auto mb-1" />
              <h4 className="font-bold">Planned Progress Tracking</h4>
              <p className="text-sm text-gray-500">(Future Feature)</p>
              <p>Analytics and completion tracking planned.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h3 className="text-3xl font-bold mb-4">Experience the Training</h3>
          <p className="text-gray-600 mb-6">
            Prototype version: Includes 3 hazards and 3 interactive quizzes.
          </p>

          <div className="bg-slate-800 h-80 flex items-center justify-center text-white rounded-lg">
            <Target className="w-12 h-12 opacity-60" />
            <span className="ml-3">360° Warehouse Demo</span>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto text-center">
          <h3 className="text-3xl font-bold mb-8">Why Choose WareSafety Train?</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 shadow-md rounded-lg">
              <h4 className="font-bold mb-2">Cost-Effective</h4>
              <p>No VR hardware required — browser-based access.</p>
            </div>
            <div className="p-6 shadow-md rounded-lg">
              <h4 className="font-bold mb-2">Safe Learning</h4>
              <p>Train employees without real-world risk.</p>
            </div>
            <div className="p-6 shadow-md rounded-lg">
              <h4 className="font-bold mb-2">Scalable</h4>
              <p>Expandable for different warehouse layouts.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 text-white text-center" style={{ backgroundColor: 'oklch(.48 .14 200)' }}>
        <h3 className="text-3xl font-bold mb-4">Ready to Start Your Safety Training?</h3>
        <button onClick={goToDemo} className="bg-white px-8 py-4 rounded-lg font-bold" style={{ color: 'oklch(.48 .14 200)' }}>
          Launch Safety Training Demo
        </button>
      </section>

      {/* Contact */}
      <section id="contact" className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-6">Get in Touch</h3>
          <form className="bg-white p-8 rounded-lg shadow-md space-y-4">
            <input className="w-full border p-3 rounded" placeholder="Full Name" />
            <input className="w-full border p-3 rounded" placeholder="Email" />
            <textarea className="w-full border p-3 rounded" rows="4" placeholder="Message"></textarea>
            <button className="w-full text-white py-3 rounded" style={{ backgroundColor: 'oklch(.48 .14 200)' }}>
              Send Message
            </button>
            <p className="text-sm text-gray-500 mt-2">
              Note: This is a prototype system. Submitted data is not stored.
            </p>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-700 text-white py-6 text-center">
        <p>© 2024 WareSafety Train — Academic Prototype</p>
      </footer>
    </div>
  );
}
