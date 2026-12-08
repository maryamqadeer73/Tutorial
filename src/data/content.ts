export const CONTACT = {
  // Configure in .env — nothing here is a real address.
  email: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || '',
  github: (import.meta.env.VITE_CONTACT_GITHUB as string | undefined) || '',
  linkedin: (import.meta.env.VITE_CONTACT_LINKEDIN as string | undefined) || '',
}
export const NAV = ['Home', 'About', 'Skills', 'Projects', 'Process', 'Contact']
export const SKILLS = [
  { title: 'Frontend', items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React'] },
  { title: '3D & Interaction', items: ['Three.js', 'React Three Fiber', 'GSAP', 'Framer Motion'] },
  { title: 'Development', items: ['WordPress', 'Elementor', 'Shopify', 'WooCommerce', 'Responsive Development'] },
]
export const PROJECTS = [
  { id: 'nexus', name: 'NEXUS', tagline: 'Immersive Digital Experience', category: 'Interactive 3D', desc: 'A futuristic interactive web experience where navigation is camera movement through a shared 3D space.', detail: 'Concept: a single continuous WebGL scene driven by scroll. Explores camera choreography, particle fields and emissive lighting.', stack: ['React Three Fiber', 'GSAP', 'TypeScript'] },
  { id: 'forme', name: 'FORME', tagline: 'Modern E-commerce', category: 'Commerce', desc: 'A sophisticated digital commerce interface with a rotatable product stage.', detail: 'Concept: a storefront where products are inspected as 3D objects, with a clean cart flow and fast, accessible catalogue pages.', stack: ['Shopify', 'React', 'Three.js'] },
  { id: 'orbit', name: 'ORBIT', tagline: 'Creative Technology', category: 'Experimental', desc: 'An experimental interactive platform built around orbital, data-driven geometry.', detail: 'Concept: a generative interface where content nodes orbit a core and respond to pointer proximity.', stack: ['Three.js', 'GSAP', 'Vite'] },
]
export const PROCESS = [
  ['Discover', 'Understanding the idea and defining the direction.'],
  ['Design', 'Creating the visual language and user experience.'],
  ['Develop', 'Building the experience using modern technologies.'],
  ['Refine', 'Testing, optimizing, and polishing every detail.'],
]
