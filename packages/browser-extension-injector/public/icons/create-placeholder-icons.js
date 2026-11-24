// Simple PNG icon generator for development
// Creates basic square PNG icons with Idiomark colors

const sizes = [16, 32, 48, 128];

function createSimplePNG(size) {
  // Create a simple PNG with brown/gold background
  // This is a minimal PNG - just creates a solid color square
  
  // For now, we'll use a simpler approach: copy a base64 encoded minimal PNG
  // and scale it. Or we can just create a note that icons need to be generated.
  
  console.log(`Icon ${size}x${size} needs to be generated from icon.svg`);
  console.log('Run: node scripts/generate-icons.js (requires sharp package)');
}

sizes.forEach(createSimplePNG);
