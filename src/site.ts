// Your details. Links left as '' are hidden on the site.
export const site = {
  name: 'Luke Oliver',
  description: 'Luke Oliver, electrical and computer engineering student at the University of Virginia.',
  // Each line is its own paragraph on the homepage.
  bio: [
    "I'm studying electrical and computer engineering at the University of Virginia, class of 2029. I like working across the whole hardware stack, from processors and Verilog to circuit boards and embedded C.",
    "I'm an electrical lead for MARS, UVA's Mechatronics and Robotics Society. We build a robot that digs and moves simulated moon soil for NASA's Lunabotics competitions. In 2026, we placed 1st nationally and 3rd internationally.",
    "I'm looking for a Spring/Summer 2027 electrical engineering internship and am available from January 5 through August.",
  ],
  github: 'https://github.com/lukeholiver',
  linkedin: 'https://www.linkedin.com/in/luke-oliver-762aa2286/',
  email: 'lukeoliver067@gmail.com',
  resume: '/Luke-Oliver-Resume.pdf', // public copy, phone number removed
};

export const links = [
  { label: 'Resume', href: site.resume },
  { label: 'GitHub', href: site.github },
  { label: 'LinkedIn', href: site.linkedin },
  { label: 'Email', href: site.email && `mailto:${site.email}` },
].filter((l) => l.href);
