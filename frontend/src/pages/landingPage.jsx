import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Play, Search, Users, Target, Eye, Brain, Shield,
  ChevronRight, UserCircle, LogIn, Home,
  Clock, Award, Zap, ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/authContext';
import { useToast } from '../hooks/useToast';
import { useGame } from '../context/GameContext';
import { caseService } from '../services/caseService';

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { startCase } = useGame();
  const { success, error: showError } = useToast();

  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startingCase, setStartingCase] = useState(false);

  const scrollRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: scrollRef });

  // Parallax transformations
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const scale1 = useTransform(scrollYProgress, [0, 0.5], [1, 1.1]);

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      const response = await caseService.getCases();
      if (response.success && response.cases.length > 0) {
        setCases(response.cases);
      } else {
        setCases([{
          _id: 'martha_thomas_1879',
          title: "The Thames Horror",
          description: "March 1879. A bargeman discovers dismembered remains in the Thames.",
          difficulty: "intermediate",
          estimatedTimeMinutes: 90,
        }]);
      }
    } catch (error) {
      setCases([{
        _id: 'martha_thomas_1879',
        title: "The Thames Horror",
        description: "AI-powered Victorian mystery. Interrogate witnesses and analyze evidence.",
        difficulty: "intermediate",
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleStartCase = async (caseId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setStartingCase(true);
    try {
      await startCase(caseId);
      success('Investigation Started', 'Good luck, detective!');
      navigate('/game');
    } catch (error) {
      showError('Failed to Start', error.message || 'Could not start the case');
      setStartingCase(false);
    }
  };

  return (
    <div ref={scrollRef} className="min-h-screen bg-[#120B13] text-white overflow-x-hidden">

      {/* Fixed Background Pattern */}
      <div
        className="fixed inset-0 opacity-5"
        style={{
          backgroundImage: 'radial-gradient(circle at 25% 25%, #E55B3C 0%, transparent 50%), radial-gradient(circle at 75% 75%, #E55B3C 0%, transparent 50%)',
          backgroundAttachment: 'fixed'
        }}
      />

      {/* Logo */}
      <div className="fixed top-8 left-8 z-50">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-[#E55B3C]" />
          <span className="text-xl font-bold text-white">Detective Bureau</span>
        </div>
      </div>

      {/* Floating Navigation Buttons */}
      <div className="fixed top-8 right-8 flex gap-3 z-50">
        {isAuthenticated ? (
          <button
            onClick={() => navigate('/profile')}
            className="px-6 py-3 rounded-full bg-[#3D1E2D] text-white text-sm font-medium hover:bg-[#4D2E3D] transition-all flex items-center gap-2"
          >
            <UserCircle className="w-4 h-4" />
            {user?.username}
          </button>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 rounded-full bg-[#3D1E2D] text-white text-sm font-medium hover:bg-[#4D2E3D] transition-all flex items-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            Sign In
          </button>
        )}

        <button
          onClick={() => document.getElementById('cases')?.scrollIntoView({ behavior: 'smooth' })}
          className="px-6 py-3 rounded-full bg-[#E55B3C] text-white text-sm font-medium hover:bg-[#D54B2C] transition-all flex items-center gap-2"
        >
          <Home className="w-4 h-4" />
          Cases
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Hero Section */}
      <motion.section
        className="relative min-h-screen flex items-center overflow-hidden"
        style={{ scale: scale1 }}
      >
        <div className="container mx-auto px-8 lg:px-16 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: Text */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
            >
              <p className="text-[#F5F5DC] text-lg mb-4 tracking-wide">AI Investigation Platform</p>
              <h1 className="text-[#E55B3C] font-black text-7xl md:text-9xl leading-[0.9] mb-8 tracking-tight">
                Here,<br />
                cases get<br />
                solved.
              </h1>
              <p className="text-[#F5F5DC] text-xl md:text-2xl max-w-2xl mb-12 font-light leading-relaxed">
                Interrogate AI witnesses, analyze forensic evidence, and solve complex crimes.
              </p>

              {!isAuthenticated && (
                <button
                  onClick={() => navigate('/register')}
                  className="px-10 py-5 rounded-full bg-[#E55B3C] text-white text-lg font-semibold hover:bg-[#D54B2C] transition-all inline-flex items-center gap-3 shadow-2xl"
                >
                  Start your investigation
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </motion.div>

            {/* Right: Floating Image Grid with Stagger */}
            <motion.div className="relative h-[600px] hidden lg:block">
              {/* Image 1 - Top Right */}
              <motion.div
                initial={{ opacity: 0, y: 60, rotate: -8 }}
                animate={{ opacity: 1, y: 0, rotate: -8 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                style={{ y: y1 }}
                className="absolute top-0 right-0 w-[280px] h-[320px] rounded-[32px] bg-gradient-to-br from-[#E55B3C]/30 to-[#3D1E2D] shadow-2xl overflow-hidden"
              >
                <div className="w-full h-full flex items-center justify-center">
                  <Eye className="w-16 h-16 text-[#E55B3C]" />
                </div>
              </motion.div>

              {/* Image 2 - Bottom Left */}
              <motion.div
                initial={{ opacity: 0, y: 60, rotate: 5 }}
                animate={{ opacity: 1, y: 0, rotate: 5 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                style={{ y: y2 }}
                className="absolute bottom-16 left-0 w-[260px] h-[300px] rounded-[32px] bg-gradient-to-br from-[#3D1E2D] to-[#E55B3C]/30 shadow-2xl overflow-hidden"
              >
                <div className="w-full h-full flex items-center justify-center">
                  <Brain className="w-16 h-16 text-[#F5F5DC]" />
                </div>
              </motion.div>

              {/* Image 3 - Center */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7, duration: 0.8 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[240px] rounded-[24px] bg-[#E55B3C]/20 backdrop-blur-xl border-2 border-[#E55B3C]/40 shadow-2xl overflow-hidden"
              >
                <div className="w-full h-full flex items-center justify-center">
                  <Search className="w-14 h-14 text-[#E55B3C]" />
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Content Section 1 - Layered over hero */}
      <section className="relative bg-[#0A0508] py-32 rounded-t-[48px] -mt-24 z-20">
        <div className="container mx-auto px-8 lg:px-16">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Text appears from left */}
            <motion.div
              initial={{ opacity: 0, x: -60 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-[#E55B3C] font-black text-6xl md:text-7xl leading-[0.95] mb-6">
                It's not just<br />a game
              </h2>
              <p className="text-[#F5F5DC] text-xl leading-relaxed mb-8 font-light">
                Every case is a unique experience where your decisions matter.
                Use AI technology to interrogate witnesses who respond realistically.
              </p>
              <button
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 rounded-full border-2 border-[#F5F5DC] text-[#F5F5DC] text-base font-medium hover:bg-[#F5F5DC] hover:text-[#120B13] transition-all"
              >
                Discover more
              </button>
            </motion.div>

            {/* Stats Grid slides in from right */}
            <motion.div
              initial={{ opacity: 0, x: 60 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="grid grid-cols-2 gap-6">
                {[
                  { icon: Brain, label: "AI Witnesses", value: "100+" },
                  { icon: Search, label: "Evidence", value: "50+" },
                  { icon: Users, label: "Investigators", value: "1K+" },
                  { icon: Award, label: "Solved", value: "5K+" }
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="bg-[#1A0F15] p-8 rounded-[24px] border border-[#3D1E2D] hover:border-[#E55B3C] transition-all"
                  >
                    <stat.icon className="w-10 h-10 text-[#E55B3C] mb-4" />
                    <div className="text-4xl font-bold text-white mb-2">{stat.value}</div>
                    <div className="text-sm text-[#F5F5DC]">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section - Horizontal Scroll Gallery */}
      <section id="features" className="relative bg-[#120B13] py-32 rounded-t-[48px] -mt-16 z-30 overflow-hidden">
        <div className="container mx-auto px-8 lg:px-16">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-[#E55B3C] font-black text-6xl md:text-7xl leading-[0.95] mb-16 max-w-3xl"
          >
            Everything you need<br />to solve cases
          </motion.h2>

          {/* Horizontal Scrolling Cards */}
          <div className="flex gap-8 overflow-x-auto pb-8 snap-x snap-mandatory scrollbar-hide">
            {[
              {
                icon: Brain,
                title: "Advanced AI",
                desc: "Witnesses with dynamic responses that adapt to your evidence",
                color: "from-[#E55B3C]/20 to-[#3D1E2D]/40"
              },
              {
                icon: Search,
                title: "Forensic Analysis",
                desc: "Examine clues and build connections to uncover the truth",
                color: "from-[#3D1E2D]/40 to-[#E55B3C]/20"
              },
              {
                icon: Target,
                title: "Progression System",
                desc: "Unlock new witnesses and evidence at each level",
                color: "from-[#E55B3C]/30 to-[#3D1E2D]/30"
              },
              {
                icon: Users,
                title: "Partner Assistance",
                desc: "Get strategic hints from your AI partner",
                color: "from-[#3D1E2D]/30 to-[#E55B3C]/30"
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 100 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                className="min-w-[380px] snap-start"
              >
                <div className={`h-full bg-gradient-to-br ${feature.color} p-10 rounded-[32px] border border-[#3D1E2D] hover:border-[#E55B3C] transition-all group backdrop-blur-xl`}>
                  <feature.icon className="w-14 h-14 text-[#E55B3C] mb-6 group-hover:scale-110 transition-transform" />
                  <h3 className="text-2xl font-bold text-white mb-4">{feature.title}</h3>
                  <p className="text-[#F5F5DC] text-base leading-relaxed font-light">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Cases Section - Staggered Entry */}
      <section id="cases" className="relative bg-[#0A0508] py-32 rounded-t-[48px] -mt-16 z-40">
        <div className="container mx-auto px-8 lg:px-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <h2 className="text-[#E55B3C] font-black text-6xl md:text-7xl leading-[0.95] mb-6">
              Available<br />cases
            </h2>
            <p className="text-[#F5F5DC] text-xl font-light max-w-2xl">
              Each investigation is a unique challenge with AI and real evidence
            </p>
          </motion.div>

          {loading ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 border-4 border-[#E55B3C] border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {cases.map((caseItem, i) => (
                <motion.div
                  key={caseItem._id}
                  initial={{ opacity: 0, y: 60, scale: 0.9 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: i * 0.15, duration: 0.6, ease: "easeOut" }}
                  whileHover={{ y: -8, transition: { duration: 0.3 } }}
                  className="bg-[#1A0F15] rounded-[32px] overflow-hidden border border-[#3D1E2D] hover:border-[#E55B3C] transition-all group"
                >
                  {/* Case Gradient Header */}
                  <div className="h-56 bg-gradient-to-br from-[#E55B3C]/30 to-[#3D1E2D]/40 relative overflow-hidden">
                    <motion.div
                      className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30"
                      animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    />
                  </div>

                  <div className="p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 rounded-full bg-[#E55B3C]/20 text-[#E55B3C] text-xs font-semibold border border-[#E55B3C]/30">
                        {caseItem.difficulty || 'intermediate'}
                      </span>
                      {caseItem.estimatedTimeMinutes && (
                        <span className="text-[#F5F5DC] text-sm flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {caseItem.estimatedTimeMinutes}min
                        </span>
                      )}
                    </div>

                    <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-[#E55B3C] transition-colors">
                      {caseItem.title}
                    </h3>

                    <p className="text-[#F5F5DC] text-base leading-relaxed mb-6 font-light">
                      {caseItem.description}
                    </p>

                    <button
                      onClick={() => handleStartCase(caseItem._id)}
                      disabled={startingCase}
                      className="w-full px-6 py-4 rounded-full bg-[#E55B3C] text-white text-base font-semibold hover:bg-[#D54B2C] transition-all flex items-center justify-center gap-2 group-hover:gap-4 duration-300"
                    >
                      {startingCase ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Play className="w-5 h-5" />
                          Start investigation
                          <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative bg-[#120B13] py-32 rounded-t-[48px] -mt-16 z-50">
        <div className="container mx-auto px-8 lg:px-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <h2 className="text-[#E55B3C] font-black text-6xl md:text-8xl leading-[0.95] mb-8">
              Ready to solve<br />your first case?
            </h2>
            <p className="text-[#F5F5DC] text-xl md:text-2xl mb-12 font-light max-w-2xl mx-auto">
              Join thousands of investigators using AI to crack complex cases
            </p>

            {!isAuthenticated && (
              <motion.button
                onClick={() => navigate('/register')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-12 py-6 rounded-full bg-[#E55B3C] text-white text-xl font-semibold hover:bg-[#D54B2C] transition-all inline-flex items-center gap-3 shadow-2xl"
              >
                Get started free
                <ChevronRight className="w-6 h-6" />
              </motion.button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0A0508] py-12 border-t border-[#3D1E2D]">
        <div className="container mx-auto px-8 lg:px-16">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-[#E55B3C]" />
              <span className="text-lg font-bold text-white">Detective Bureau</span>
            </div>
            <p className="text-[#F5F5DC]/60 text-sm">
              © 2024 Detective Bureau • AI-powered investigation platform
            </p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default LandingPage;