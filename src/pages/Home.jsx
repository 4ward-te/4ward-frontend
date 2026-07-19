import React, { useState, useEffect, useRef } from 'react';

const slides = [
  {
    icon: 'format_quote',
    title: 'Victory belongs to the most',
    highlight: 'tenacious',
    author: '— Roland Garros'
  },
  {
    icon: 'groups',
    title: 'Pressure is a',
    highlight: 'privilege',
    author: '— Billie Jean King'
  },
  {
    icon: 'trending_up',
    title: 'If you can dream it, you can',
    highlight: 'do it',
    author: '— Walt Disney'
  }
];

const teamMembers = [
  { name: 'Alna Alias', role: 'Captain', image: 'Alna Alias.jpeg', linkedin: '#' },
  { name: 'Aswin Warrier', role: 'Vice captain', image: 'Aswin Warrier.jpeg', linkedin: 'https://www.linkedin.com/in/ashwin-warrier-8234b2358' },
  { name: 'Celin C S', role: 'Secretary', image: 'Celin C S.jpeg', linkedin: 'https://www.linkedin.com/in/celin-c-s-069b87330/' },
  { name: 'Angeleena Ann Shibu', role: 'Design Head', image: 'Angeleena Ann Shibu.jpeg', linkedin: 'https://www.linkedin.com/in/angeleena-shibu-449124239/' },
  { name: 'Anugraha Vincent', role: 'Treasurer', image: 'Anugraha Vincent.jpeg', linkedin: 'https://www.linkedin.com/in/anugraha-vincent-b59927357/' },
  { name: 'Adhith P', role: 'Editorial', image: 'Adhith P.jpeg', linkedin: 'https://www.linkedin.com/in/adhith-p-b1b179323/' },
  { name: 'Brahmadath T S', role: 'Technical coordinator', image: 'Brahmadath T S.jpeg', linkedin: '#' },
  { name: 'Alin Sridhar', role: 'Tech Lead', image: 'Alin Sridhar.jpeg', linkedin: 'https://www.linkedin.com/in/alin-sridhar-a35420328/' }
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const AUTOPLAY_DELAY = 6000;
  const autoplayRef = useRef(null);

  const startAutoplay = () => {
    stopAutoplay();
    autoplayRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, AUTOPLAY_DELAY);
  };

  const stopAutoplay = () => {
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
    }
  };

  useEffect(() => {
    if (!isHovered) {
      startAutoplay();
    } else {
      stopAutoplay();
    }
    return () => stopAutoplay();
  }, [isHovered]);

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    startAutoplay();
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    startAutoplay();
  };

  const handleDotClick = (index) => {
    setCurrentSlide(index);
    startAutoplay();
  };

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section
        className="group/hero relative min-h-[550px] md:min-h-[600px] flex items-center justify-center overflow-hidden hero-gradient text-white py-stack-xl"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#aec7f7_0%,transparent_50%)]"></div>
        </div>

        {/* Left Arrow */}
        <button
          onClick={handlePrev}
          className="absolute left-6 md:left-12 top-1/2 -translate-y-1/2 z-30 w-12 h-12 hidden md:flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 text-white border border-white/10 backdrop-blur-md opacity-0 group-hover/hero:opacity-100 transition-all duration-300 hover:scale-105 active:scale-95 focus:outline-none cursor-pointer"
          aria-label="Previous Slide"
        >
          <span className="material-symbols-outlined text-2xl">chevron_left</span>
        </button>

        {/* Right Arrow */}
        <button
          onClick={handleNext}
          className="absolute right-6 md:right-12 top-1/2 -translate-y-1/2 z-30 w-12 h-12 hidden md:flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 text-white border border-white/10 backdrop-blur-md opacity-0 group-hover/hero:opacity-100 transition-all duration-300 hover:scale-105 active:scale-95 focus:outline-none cursor-pointer"
          aria-label="Next Slide"
        >
          <span className="material-symbols-outlined text-2xl">chevron_right</span>
        </button>

        <div className="relative z-10 max-w-4xl w-full px-margin-mobile text-center mx-auto">
          {/* Quotes Container */}
          <div className="relative min-h-[220px] md:min-h-[200px] flex flex-col justify-center items-center">
            {slides.map((slide, index) => {
              const isActive = index === currentSlide;
              return (
                <div
                  key={index}
                  className={`w-full flex flex-col justify-center items-center absolute transition-all duration-700 ease-in-out ${
                    isActive
                      ? 'opacity-100 translate-y-0 scale-100'
                      : 'opacity-0 translate-y-8 scale-95 pointer-events-none'
                  }`}
                >
                  <div className="mb-4 inline-block">
                    <span
                      className="material-symbols-outlined text-secondary-fixed text-4xl"
                      style={{ fontVariationSettings: '"FILL" 1' }}
                    >
                      {slide.icon}
                    </span>
                  </div>
                  <h1 className="font-headline-xl text-3xl md:text-5xl lg:text-6xl mb-4 leading-tight tracking-tight max-w-3xl">
                    {slide.title}{' '}
                    <span className="text-secondary-fixed font-bold">{slide.highlight}</span>
                  </h1>
                  <p className="font-headline-md text-lg md:text-xl opacity-80 max-w-2xl mx-auto font-light italic">
                    {slide.author}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Dot Indicators */}
          <div className="mt-8 flex justify-center gap-3 relative z-20">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => handleDotClick(index)}
                className={`h-1.5 rounded-full transition-all duration-300 focus:outline-none cursor-pointer ${
                  index === currentSlide ? 'w-12 bg-secondary-fixed' : 'w-4 bg-secondary-fixed/30 hover:bg-secondary-fixed/60'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              ></button>
            ))}
          </div>
        </div>
      </section>

      {/* Identity/Mission Section */}
      <section id="strength" className="bg-surface py-stack-xl border-b border-outline-variant">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-6 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-headline-lg text-headline-lg text-primary mb-4">
              Fourward Strength
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
              At Team Fourward, we believe in the exponential power of focused collaboration.
              Through shared leadership, mutual accountability, and continuous skill refinement,
              we shape four individual perspectives into a unified force of innovation and execution.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 bg-surface-container-low rounded-lg border border-outline-variant flex flex-col justify-center items-start">
              <span className="material-symbols-outlined text-primary mb-2 text-3xl">share_location</span>
              <h3 className="font-label-md text-label-md text-primary uppercase font-bold tracking-wider">
                Learn Together
              </h3>
            </div>
            <div className="p-6 bg-surface-container-low rounded-lg border border-outline-variant flex flex-col justify-center items-start">
              <span className="material-symbols-outlined text-primary mb-2 text-3xl">handshake</span>
              <h3 className="font-label-md text-label-md text-primary uppercase font-bold tracking-wider">
                Teamwork
              </h3>
            </div>
            <div className="p-6 bg-surface-container-low rounded-lg border border-outline-variant flex flex-col justify-center items-start">
              <span className="material-symbols-outlined text-primary mb-2 text-3xl">trending_up</span>
              <h3 className="font-label-md text-label-md text-primary uppercase font-bold tracking-wider">
                Growth
              </h3>
            </div>
            <div className="p-6 bg-surface-container-low rounded-lg border border-outline-variant flex flex-col justify-center items-start">
              <span className="material-symbols-outlined text-primary mb-2 text-3xl">shield</span>
              <h3 className="font-label-md text-label-md text-primary uppercase font-bold tracking-wider">
                Improve skills
              </h3>
            </div>
          </div>
        </div>
      </section>

      {/* Team Roster Section */}
      <section className="py-stack-xl bg-surface" id="team">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-6">
          <div className="mb-12 text-center md:text-left">
            <h2 className="font-headline-lg text-headline-lg text-primary mb-2">
              Leadership
            </h2>
            <p className="text-on-surface-variant font-body-md max-w-xl">
              Meet our team members working cohesively to drive development and build leadership capacity.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {teamMembers.map((member, index) => (
              <div
                key={index}
                className="group bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex flex-col justify-between"
              >
                <div className="overflow-hidden h-64 bg-surface-variant flex items-center justify-center">
                  <img
                    src={`/${member.image}`}
                    alt={member.name}
                    className="w-full h-full object-cover border-b border-outline-variant transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80';
                    }}
                  />
                </div>
                <div className="p-5 flex flex-col justify-between flex-grow">
                  <div className="flex justify-between items-baseline gap-2">
                    <h4 className="font-headline-md text-lg text-primary font-bold">
                      {member.name}
                    </h4>
                    {member.linkedin !== '#' && (
                      <a
                        className="text-on-surface-variant opacity-60 hover:opacity-100 hover:text-secondary transition-all"
                        href={member.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${member.name} LinkedIn`}
                      >
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"></path>
                        </svg>
                      </a>
                    )}
                  </div>
                  <p className="font-label-sm text-xs text-secondary uppercase tracking-widest mt-1 font-semibold">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
