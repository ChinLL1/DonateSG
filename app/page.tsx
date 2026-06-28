"use client";

import { BookHeart } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Scroll handler for show/hide header
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Only hide/show if scrolled more than 10px to avoid jitter
      if (Math.abs(currentScrollY - lastScrollY) < 10) {
        return;
      }

      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        // Scrolling down & past 100px - hide header
        setIsVisible(false);
      } else {
        // Scrolling up - show header
        setIsVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [lastScrollY]);

  const handleGetStarted = () => {
    if (status === "authenticated") {
      if (session?.user?.role) {
        router.push(session.user.role === "DONOR" ? "/donor" : "/requester");
      } else {
        router.push("/select-role");
      }
    } else {
      router.push("/auth/signin");
    }
  };

  return (
    <div className="min-h-screen bg-white dark:from-gray-900 dark:to-gray-800 relative">
      {/* Background Blur Gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-10 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/40 to-indigo-400/40 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-gradient-to-br from-purple-400/35 to-pink-400/35 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-2/3 right-1/4 w-96 h-96 bg-gradient-to-br from-blue-300/30 to-cyan-300/30 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-20 -left-20 w-72 h-72 bg-gradient-to-br from-indigo-400/35 to-blue-400/35 rounded-full blur-3xl animate-pulse" style={{animationDelay: '0.5s'}}></div>
        <div className="absolute top-1/2 right-1/3 w-48 h-48 bg-gradient-to-br from-green-400/25 to-emerald-400/25 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1.5s'}}></div>
      </div>

      {/* Header */}
      <header 
        className={`border-b border-gray-100 sticky top-0 z-50 backdrop-blur-sm bg-white/95 transition-transform duration-300 ${
          isVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="container mx-auto px-6 py-4">
          <nav className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <BookHeart className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">DonateSG</h1>
            </div>
            <div className="hidden md:flex space-x-8">
              <a href="#how-it-works" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">How it Works</a>
              <a href="#features" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">Features</a>
            </div>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className= "py-24 relative">
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center max-w-5xl mx-auto">
            <h2 className="text-6xl md:text-7xl font-bold text-gray-900 mb-8 tracking-tight">
              Connecting Hearts,
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> Sharing Hope</span>
            </h2>
            <p className="text-xl text-gray-600 mb-12 leading-relaxed max-w-3xl mx-auto">
              DonateSG is the bridge between generous donors and those in need. 
              Sign in with Google to join our trusted community and make a difference.
            </p>
            <div className="flex flex-col items-center gap-8">
              {/* Google Login Button */}
              <button 
                onClick={handleGetStarted}
                className="flex items-center gap-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-12 py-6 rounded-2xl font-semibold text-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
              >
                <svg className="w-8 h-8" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    opacity="0.8"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                </svg>
                {status === "loading" ? "Loading..." : status === "authenticated" ? "Go to Dashboard" : "Get Started with Google"}
              </button>
              
              {/* Info text */}
              <p className="text-gray-500 text-center max-w-md">
                After login, you can choose to be a <span className="font-semibold text-blue-600">donor</span> to help others or a <span className="font-semibold text-green-600">requester</span> to get the help you need.
              </p>
              
              {/* Preview badges */}
              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <div className="flex items-center gap-3 bg-blue-50 px-6 py-3 rounded-xl border border-blue-200">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-blue-800">Become a Donor</p>
                    <p className="text-sm text-blue-600">Share resources & help others</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 bg-green-50 px-6 py-3 rounded-xl border border-green-200">
                  <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-green-800">Request Help</p>
                    <p className="text-sm text-green-600">Get support from community</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative">
        {/* Additional blur gradients for features section */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-10 left-1/4 w-60 h-60 bg-gradient-to-br from-yellow-300/30 to-orange-300/30 rounded-full blur-3xl animate-pulse" style={{animationDelay: '3s'}}></div>
          <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-gradient-to-br from-teal-300/35 to-cyan-300/35 rounded-full blur-3xl animate-pulse" style={{animationDelay: '4s'}}></div>
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <h3 className="text-5xl font-bold text-gray-900 mb-6">Why Choose DonateSG?</h3>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Making donation simple, secure, and meaningful</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-10">
            <div className="text-center p-10 rounded-3xl bg-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-4">Easy to Use</h4>
              <p className="text-gray-600 leading-relaxed">Simple interface that makes donating and requesting help straightforward for everyone.</p>
            </div>
            
            <div className="text-center p-10 rounded-3xl bg-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-4">Secure & Trusted</h4>
              <p className="text-gray-600 leading-relaxed">Your safety and privacy are our priority. All transactions are secure and verified.</p>
            </div>
            
            <div className="text-center p-10 rounded-3xl bg-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-4">Community Driven</h4>
              <p className="text-gray-600 leading-relaxed">Built by Singaporeans, for Singaporeans. Strengthening our local community bonds.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 relative">
        {/* Blur gradients for how it works section */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/3 right-10 w-52 h-52 bg-gradient-to-br from-rose-300/25 to-pink-300/25 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2.5s'}}></div>
          <div className="absolute bottom-1/4 left-10 w-72 h-72 bg-gradient-to-br from-violet-300/20 to-purple-300/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '3.5s'}}></div>
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <h3 className="text-5xl font-bold text-gray-900 mb-6">How DonateSG Works</h3>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Three simple steps to make a difference</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="space-y-12">
                <div className="flex items-start space-x-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                    <span className="text-white font-bold text-xl">1</span>
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-gray-900 mb-3">Login with Google</h4>
                    <p className="text-gray-600 text-lg leading-relaxed">Secure authentication using your Google account for trusted access.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-red-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                    <span className="text-white font-bold text-xl">2</span>
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-gray-900 mb-3">Choose Your Role</h4>
                    <p className="text-gray-600 text-lg leading-relaxed">Select whether you want to be a donor to help others or a requester to get support.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                    <span className="text-white font-bold text-xl">3</span>
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-gray-900 mb-3">Connect & Give Back</h4>
                    <p className="text-gray-600 text-lg leading-relaxed">Complete your donation or receive help. Build lasting community relationships.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-gray-50 to-blue-50 p-12 rounded-3xl shadow-2xl border border-gray-100">
              <div className="text-center">
                <div className="w-28 h-28 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl">
                  <svg className="w-14 h-14 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <h4 className="text-3xl font-bold text-gray-900 mb-4">Ready to Join?</h4>
                <p className="text-gray-600 mb-8 text-lg leading-relaxed">Use your trusted Google account to access our secure community platform.</p>
                <button 
                 onClick={handleGetStarted} className="flex items-center gap-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 mx-auto">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                  Login with Google
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <BookHeart className="w-6 h-6 text-white" />
                </div>
                <h5 className="text-2xl font-bold">DonateSG</h5>
              </div>
              <p className="text-gray-300 leading-relaxed">Connecting hearts, sharing hope across Singapore.</p>
            </div>
            
            <div>
              <h6 className="font-bold mb-6 text-lg">For Users</h6>
              <ul className="space-y-3 text-gray-300">
                <li><Link href="/donor" className="hover:text-blue-400 transition-colors">Become a Donor</Link></li>
                <li><Link href="/requester" className="hover:text-blue-400 transition-colors">Request Help</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-12 pt-8 text-center">
            <p className="text-gray-300 text-lg">&copy; 2025 DonateSG. Made with ❤️ for Singapore.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
