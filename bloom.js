import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Heart, Sparkles, ShoppingBag, AlertCircle, X } from 'lucide-react';

// --- Constants ---

const shades = [
  {
    name: 'Pink Bloom',
    color: '#FFB3D9',
    description: 'Soft, playful, and radiant',
    details: 'Perfect for an everyday natural flush',
    price: '299 EGP',
  },
  {
    name: 'Red Bloom',
    color: '#FF4757',
    description: 'Bold, passionate, and powerful',
    details: 'For days when you want to stand out',
    price: '299 EGP',
  },
];

const features = [
  {
    icon: <Sparkles className="w-8 h-8 text-red-brand" />,
    title: 'Long-Lasting Formula',
    description: 'Our blushes are smudge-proof and designed to last all day.',
  },
  {
    icon: <Heart className="w-8 h-8 text-red-brand" fill="#FFB3D9" />,
    title: 'Natural Glow',
    description: 'A buildable, blendable formula for a healthy, natural-looking glow.',
  },
  {
    icon: <Camera className="w-8 h-8 text-red-brand" />,
    title: 'Try Before You Buy',
    description: 'Use our virtual AR try-on to find your perfect shade instantly.',
  },
];

// --- Utility Functions ---

/**
 * Converts a hex color string to an RGBA string.
 * @param {string} hex - The hex color code (e.g., "#FFB3D9").
 * @param {number} alpha - The alpha transparency (0 to 1).
 * @returns {string} - The RGBA color string.
 */
const hexToRgba = (hex, alpha) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// --- Components ---

/**
 * Brand Logo Component
 * Renders the Bloom heart logo with brand colors.
 */
const BloomLogo = ({ className = 'w-12 h-12' }) => (
  <img
    src="logo.png"
    alt="Bloom Logo"
    className={`${className} object-contain`}
  />
);

/**
 * Header Component
 * Contains the logo, brand name, and a shopping bag icon.
 */
const Header = () => (
  <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md shadow-sm">
    <nav className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
      <a href="#" className="flex items-center gap-2">
        <BloomLogo className="w-10 h-10" />
        <span className="text-3xl font-bold text-gray-800 tracking-tight">
          Bloom
        </span>
      </a>
      <button
        aria-label="Shopping Bag"
        className="p-2 rounded-full text-gray-700 hover:bg-pink-100 transition-colors"
      >
        <ShoppingBag className="w-6 h-6" />
      </button>
    </nav>
  </header>
);

/**
 * Hero Section Component
 * The main landing view with a call-to-action button.
 */
const HeroSection = ({ onTryOn }) => (
  <section
    className="relative min-h-screen flex items-center justify-center text-center px-4 pt-20"
    style={{
      background:
        'linear-gradient(135deg, rgba(255,179,217,0.1) 0%, rgba(255,71,87,0.1) 100%)',
    }}
  >
    <div className="absolute inset-0 opacity-30 overflow-hidden">
      {/* Decorative background shapes */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-[#FFB3D9] rounded-full filter blur-3xl opacity-50 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-[#FF4757] rounded-full filter blur-3xl opacity-50 animate-pulse" style={{ animationDelay: '2s' }}></div>
    </div>
    <div className="relative z-10 max-w-3xl">
      <div className="flex justify-center mb-6">
        <BloomLogo className="w-24 h-24" />
      </div>
      <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6">
        Find Your <span className="text-red-brand">Perfect</span> Blush
      </h1>
      <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-xl mx-auto">
        Discover "Bloom Blush" with our new virtual try-on. See how our radiant
        shades look on you, live.
      </p>
      <a
        href="#virtual-try-on"
        onClick={(e) => {
          e.preventDefault();
          onTryOn();
          document.getElementById('virtual-try-on')?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="inline-block bg-gradient-to-r from-[#FFB3D9] to-[#FF4757] text-white font-bold py-4 px-10 rounded-full text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
      >
        Try It On Now
      </a>
    </div>
  </section>
);

/**
 * Camera Permissions Instructions Component
 * Shown when the camera is not active.
 */
const CameraInstructions = () => (
  <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-6 rounded-3xl shadow-md">
    <div className="flex items-center mb-3">
      <AlertCircle className="w-6 h-6 mr-3" />
      <h3 className="text-xl font-semibold">Enable Your Camera</h3>
    </div>
    <p className="mb-4">
      To use the virtual try-on, please allow access to your camera when
      prompted by your browser.
    </p>
    <ul className="list-disc list-inside space-y-1 text-sm">
      <li>
        <strong>Chrome:</strong> Click the camera icon in the address bar and
        select "Allow".
      </li>
      <li>
        <strong>Safari:</strong> Go to Safari &gt; Settings for this Website
        &gt; Camera &gt; Allow.
      </li>
      <li>
        <strong>Firefox:</strong> Click the camera icon in the address bar and
        select "Allow".
      </li>
    </ul>
  </div>
);

/**
 * Virtual Try-On Section Component
 * This is the core component with camera, canvas, and shade selection.
 */
const VirtualTryOn = ({
  isCameraOn,
  cameraError,
  onTryOn,
  onStop,
  selectedShade,
  onShadeSelect,
}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  
  // Use a ref to store the latest selected shade to avoid stale closures in drawLoop
  const selectedShadeRef = useRef(selectedShade);
  useEffect(() => {
    selectedShadeRef.current = selectedShade;
  }, [selectedShade]);

  // The main effect for handling camera and canvas drawing
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !isCameraOn) {
      return;
    }

    let stream = null;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    // The main drawing loop
    const drawLoop = () => {
      if (!ctx || !video || video.readyState < video.HAVE_METADATA) {
        animationFrameRef.current = requestAnimationFrame(drawLoop);
        return;
      }

      // Match canvas size to video stream size
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      // 1. Clear canvas and flip it horizontally for a "mirror" effect
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(-1, 1);
      ctx.translate(-canvas.width, 0);

      // 2. Draw the video frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      // 3. Draw the blush overlay if a shade is selected
      const currentShade = selectedShadeRef.current;
      if (currentShade) {
        const blushColor = hexToRgba(currentShade.color, 0.45); // 45% opacity
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;

        // Define cheek positions (relative to canvas size)
        // These are hardcoded, as face detection is complex for a single file.
        // The user will need to center their face.
        const cheekY = canvasHeight * 0.55;
        const leftCheekX = canvasWidth * 0.35; // User's right cheek (mirrored)
        const rightCheekX = canvasWidth * 0.65; // User's left cheek (mirrored)
        const radiusOuter = canvasWidth * 0.18;
        const radiusInner = canvasWidth * 0.02;

        // Draw Left Cheek Blush
        const gradLeft = ctx.createRadialGradient(
          leftCheekX, cheekY, radiusInner,
          leftCheekX, cheekY, radiusOuter
        );
        gradLeft.addColorStop(0, blushColor);
        gradLeft.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradLeft;
        ctx.beginPath();
        ctx.arc(leftCheekX, cheekY, radiusOuter, 0, 2 * Math.PI);
        ctx.fill();

        // Draw Right Cheek Blush
        const gradRight = ctx.createRadialGradient(
          rightCheekX, cheekY, radiusInner,
          rightCheekX, cheekY, radiusOuter
        );
        gradRight.addColorStop(0, blushColor);
        gradRight.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradRight;
        ctx.beginPath();
        ctx.arc(rightCheekX, cheekY, radiusOuter, 0, 2 * Math.PI);
        ctx.fill();
        
        // 4. Draw the shade name overlay
        ctx.fillStyle = 'white';
        ctx.font = 'bold 24px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 5;
        ctx.fillText(currentShade.name, canvasWidth / 2, canvasHeight - 30);
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      }

      animationFrameRef.current = requestAnimationFrame(drawLoop);
    };

    // Asynchronously start the camera
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
          audio: false,
        });
        video.srcObject = stream;
        video.onloadedmetadata = () => {
          video.play();
          animationFrameRef.current = requestAnimationFrame(drawLoop);
        };
      } catch (err) {
        console.error('Error accessing camera:', err);
        onStop(err.message || 'Could not access camera. Please check permissions.');
      }
    };

    startCamera();

    // Cleanup function
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (video) {
        video.srcObject = null;
      }
      // Clear canvas on stop
      if(ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
  }, [isCameraOn, onStop]); // Re-run effect if isCameraOn changes

  return (
    <section id="virtual-try-on" className="py-24 bg-pink-50">
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Virtual Try-On
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Select a shade to see it live. Position your face in the center of
            the camera for the best results.
          </p>
        </div>

        {/* --- Camera & Controls Container --- */}
        <div className="bg-white p-6 rounded-3xl shadow-xl">
          <div className="relative aspect-video w-full bg-gray-200 rounded-3xl overflow-hidden">
            {/* Canvas (visible) */}
            <canvas
              ref={canvasRef}
              className={`w-full h-full object-cover ${!isCameraOn ? 'hidden' : ''}`}
            />
            
            {/* Video (hidden, but streams data) */}
            <video ref={videoRef} className="hidden" playsInline />

            {/* --- UI State: Camera OFF --- */}
            {!isCameraOn && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
                {cameraError ? (
                  <div className="text-center text-red-600">
                    <AlertCircle className="w-12 h-12 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Camera Error</h3>
                    <p className="max-w-md">{cameraError}</p>
                    <button
                      onClick={onTryOn}
                      className="mt-6 bg-red-brand text-white font-bold py-2 px-6 rounded-full transition-all hover:bg-red-700"
                    >
                      Try Again
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={onTryOn}
                      aria-label="Activate Camera"
                      className="relative flex items-center justify-center w-24 h-24 bg-white rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-110"
                    >
                      <span className="absolute inset-0 bg-gradient-to-r from-[#FFB3D9] to-[#FF4757] rounded-full opacity-30 animate-pulse"></span>
                      <Camera className="w-12 h-12 text-red-brand" />
                    </button>
                    <p className="mt-4 font-semibold text-gray-700">
                      Tap to start try-on
                    </p>
                  </>
                )}
              </div>
            )}
            
            {/* --- UI State: Camera ON --- */}
            {isCameraOn && (
              <button
                onClick={() => onStop()}
                aria-label="Turn off camera"
                className="absolute top-4 right-4 z-20 p-2 bg-black/50 rounded-full text-white hover:bg-black/80 transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            )}
          </div>
          
          {/* --- UI State: Instructions (if camera off & no error) --- */}
          {!isCameraOn && !cameraError && (
            <div className="mt-6">
              <CameraInstructions />
            </div>
          )}

          {/* --- Shade Selector --- */}
          <div className="mt-8">
            <h3 className="text-xl font-semibold text-center text-gray-800 mb-6">
              Select a Shade
            </h3>
            <div className="flex justify-center gap-6 md:gap-10">
              {shades.map((shade) => (
                <button
                  key={shade.name}
                  onClick={() => onShadeSelect(shade)}
                  className={`text-center group ${!isCameraOn ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={!isCameraOn}
                >
                  <div
                    className={`w-16 h-16 md:w-20 md:h-20 rounded-full mx-auto mb-3 transition-all duration-300 ring-4 ring-offset-2
                      ${selectedShade?.name === shade.name ? 'ring-red-brand' : 'ring-transparent'}`
                    }
                    style={{ backgroundColor: shade.color }}
                  ></div>
                  <span className="font-medium text-gray-700 group-hover:text-red-brand">
                    {shade.name}
                  </span>
                </button>
              ))}
              {isCameraOn && selectedShade && (
                 <button
                  onClick={() => onShadeSelect(null)}
                  className="text-center group"
                >
                  <div
                    className={`w-16 h-16 md:w-20 md:h-20 rounded-full mx-auto mb-3 transition-all duration-300 ring-4 ring-offset-2 flex items-center justify-center bg-gray-200
                      ${!selectedShade ? 'ring-red-brand' : 'ring-transparent'}`
                    }
                  >
                    <X className="w-8 h-8 text-gray-500" />
                  </div>
                  <span className="font-medium text-gray-700 group-hover:text-red-brand">
                    Clear
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * Product Showcase Section Component
 * Displays the two blush shades as product cards.
 */
const ProductShowcase = () => (
  <section id="products" className="py-24 bg-white">
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">Our Blushes</h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Two shades, endless possibilities. Both for
          <span className="font-bold text-gray-900"> 299 EGP</span>.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-10">
        {shades.map((shade) => (
          <div
            key={shade.name}
            className="bg-white rounded-3xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl"
          >
            <div
              className="h-64 w-full flex items-center justify-center"
              style={{ backgroundColor: shade.color }}
            >
              <h3 className="text-4xl font-bold text-white" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.2)' }}>
                {shade.name}
              </h3>
            </div>
            <div className="p-8">
              <h4 className="text-2xl font-bold text-gray-800 mb-2">
                {shade.description}
              </h4>
              <p className="text-gray-600 mb-6">{shade.details}</p>
              <button className="w-full bg-gray-900 text-white font-bold py-3 px-6 rounded-full transition-all hover:bg-gray-700">
                Add to Bag - {shade.price}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/**
 * Features Section Component
 * Highlights the key features of the product.
 */
const Features = () => (
  <section id="features" className="py-24 bg-pink-50">
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid md:grid-cols-3 gap-12">
        {features.map((feature) => (
          <div key={feature.title} className="text-center p-6">
            <div className="flex items-center justify-center w-20 h-20 bg-white rounded-3xl shadow-md mx-auto mb-6">
              {feature.icon}
            </div>
            <h3 className="text-2xl font-semibold text-gray-800 mb-3">
              {feature.title}
            </h3>
            <p className="text-gray-600">{feature.description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/**
 * Call-to-Action Section Component
 * A final prompt to shop.
 */
const CallToAction = () => (
  <section className="py-32 bg-gradient-to-r from-[#FFB3D9] to-[#FF4757]">
    <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
      <h2 className="text-5xl font-bold text-white mb-6">Ready to Bloom?</h2>
      <p className="text-xl text-white/90 mb-10 max-w-xl mx-auto">
        Join the Bloom revolution. Find your color, express yourself, and
        shine on.
      </p>
      <button className="bg-white text-red-brand font-bold py-4 px-10 rounded-full text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300">
        Shop All Products
      </button>
    </div>
  </section>
);

/**
 * Footer Component
 * Contains copyright and final brand logo.
 */
const Footer = () => (
  <footer className="py-16 bg-white">
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center text-gray-500">
      <div className="flex justify-center mb-6">
        <BloomLogo className="w-16 h-16 opacity-70" />
      </div>
      <p>&copy; {new Date().getFullYear()} Bloom Cosmetics. All rights reserved.</p>
      <p className="text-sm mt-2">Made with &hearts; for you.</p>
    </div>
  </footer>
);

/**
 * Main App Component
 * Manages the state for the virtual try-on and renders all sections.
 */
export default function App() {
  const [selectedShade, setSelectedShade] = useState(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  const handleTryOn = () => {
    setCameraError(null);
    setIsCameraOn(true);
    // Select a default shade when camera turns on
    if (!selectedShade) {
      setSelectedShade(shades[0]);
    }
  };

  const handleStop = (errorMsg = null) => {
    setIsCameraOn(false);
    if (errorMsg && typeof errorMsg === 'string') {
      setCameraError(errorMsg);
    }
  };

  const handleShadeSelect = (shade) => {
    setSelectedShade(shade);
  };

  return (
    <div className="font-sans antialiased text-gray-800">
      <Header />
      <main>
        <HeroSection onTryOn={handleTryOn} />
        <VirtualTryOn
          isCameraOn={isCameraOn}
          cameraError={cameraError}
          onTryOn={handleTryOn}
          onStop={handleStop}
          selectedShade={selectedShade}
          onShadeSelect={handleShadeSelect}
        />
        <ProductShowcase />
        <Features />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}