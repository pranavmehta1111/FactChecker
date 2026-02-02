
import React from 'react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-emerald-600 text-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-leaf text-2xl"></i>
            <h1 className="text-xl font-bold tracking-tight">LabelCheck</h1>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium">
            <a href="#" className="hover:text-emerald-100 transition-colors">How it works</a>
            <a href="#" className="hover:text-emerald-100 transition-colors">Common Additives</a>
          </nav>
        </div>
      </header>
      
      <main className="flex-grow container mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="bg-slate-100 border-t border-slate-200 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm mb-4">
            Disclaimer: This analysis is based on ingredient labels and AI interpretation. It does not constitute medical advice. Consult a doctor for dietary plans.
          </p>
          <div className="mb-4">
            <p className="text-slate-600 text-sm font-medium">
              Made with ❤️ by <span className="text-emerald-600 font-bold">Pranav Mehta</span>
            </p>
          </div>
          <div className="flex justify-center gap-4 text-slate-400">
            <i className="fa-brands fa-twitter cursor-pointer hover:text-emerald-600"></i>
            <i className="fa-brands fa-facebook cursor-pointer hover:text-emerald-600"></i>
            <i className="fa-brands fa-instagram cursor-pointer hover:text-emerald-600"></i>
          </div>
          <p className="mt-4 text-xs text-slate-400">© 2024 LabelCheck. Empowering healthier choices.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
