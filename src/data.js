// All the text on the site lives here.
// Components read from this file, so updating your portfolio means editing this file.
import pawShot from './assets/BigPawsLandingPage_Screenshot.png'
import todoShot from './assets/PersonalToDoList_Screenshot.png'
import tapShot from './assets/TapPass_Screenshot.png'

export const profile = {
  firstName: 'Zion',
  lastName: 'Siason',
  role: 'Software Developer',
  school: 'National University',
  program: 'BS Information Technology',
}

// Sidebar "status" panel
export const status = {
  label: 'Levelling up',
  progress: 75, // how much of the bar is filled, in percent (year 3 of 4)
  caption: 'BSIT progress: year 3 of 4',
}

export const navLinks = [
  { label: 'Home', href: '#top', icon: 'home' },
  { label: 'Projects', href: '#projects', icon: 'folder' },
  { label: 'Experience', href: '#experience', icon: 'briefcase' },
  { label: 'Skills', href: '#skills', icon: 'bolt' },
  { label: 'How I help', href: '#help', icon: 'heart' },
  { label: 'Education & Certificates', href: '#education', icon: 'cap' },
  { label: 'About', href: '#about', icon: 'user' },
  { label: 'Contact', href: '#contact', icon: 'mail' },
]

export const hero = {
  notification: 'Notification: a new developer has joined the party.',
  tagline:
    'Building software is my passion. I understand problems and make solutions. I wanna continue levelling up my skills to build practical things that matter.',
  chips: ['Web Development', 'Mobile Applications', "System Design", "Innovative Ideas"],
}

// The draggable ID card in the hero
export const idCard = {
  rank: 'Rank: Year 3',
  footer: 'NU · BSIT',
  strap: 'NATIONAL UNIVERSITY', // printed along the lanyard
}

export const projects = [
  {
    title: 'PawControl',
    description: 'A web-based veterinary clinic management system for Big Paws Clinic.',
    tags: ['Appointments', 'Digital Pet Medical Records', 'Billing & Flexible Payment', 'Services & Medical Supplies Inventory', 'Sales Report with Data Analytics & AI suggestion', 'AI chatbots'],
    demoUrl: null, // add the link when it's live
    codeUrl: 'https://github.com/rezereze15/PawControl.git',
    image: pawShot
  },
  {
    title: 'Tap-Pass',
    description: 'An IoT RFID-Based Automated Access and Cashless Billing System with Mobile App Integration for Computer Shops/Internet Cafes.',
    tags: ['Mobile Application', 'IoT', 'Embedded System', 'Arduino', 'RFID', 'Billing & Payment'],
    demoUrl: null, // add the link when it's live
    codeUrl: null, // add the link when the code is public
    image: tapShot
  },
  {
    title: 'Personal To-Do List',
    description: 'Hardcoded (For Practice) a Personal to do list website I can use for my school works. I used this project to better understand how to deploy a Website.',
    tags: ['To-do List', 'Free Hosting', "MySQL"],
    demoUrl: 'https://zayunnnn.infinityfreeapp.com/?i=3',
    codeUrl: 'https://github.com/Zayunnn/MyPersonalToDoListWebsite',
    image: todoShot
  }
]

export const about = {
  text: "Building software is my passion. I understand problems and make solutions. I'm continuously expanding my skills while striving to build practical solutions, grow careers, and contribute to meaningful projects.",
  stats: [
    { value: '3rd', label: 'year BS Information Technology' },
    { value: "Dean's", label: 'List, every term so far' },
    { value: '1', label: 'client thesis project: PawControl' },
  ],
}

export const experience = [
  {
    title: 'Work Immersion',
    icon: 'folder',
    role: 'Records Assistant',
    place: 'Montalban LGU & SCPS',
    period: 'Completed',
    points: [
      'Assisted with administrative tasks at the LGU.',
      'Organized student\'s Form 137 records.',
      'Prepared and organized elementary examination papers.',
    ],
  },
  {
    title: 'PawControl',
    icon: 'paw',
    role: 'Thesis Developer',
    place: 'National University',
    period: 'Ongoing',
    points: [
      'Talked directly with clients to understand the problems they face.',
      'Turned those problems into features and built the solution.',
    ],
  }
]
export const nextQuest = {
  title: 'Next quest',
  icon: 'lock',
  description: 'Internship and work experience in the future.',
}

// Sample ranks, lowest to highest. Edit each item's rank to update its badge.
export const mastery = ['F', 'E', 'D', 'C', 'B', 'A', 'S']
export const skills = [
  {
    group: 'Frontend', icon: 'code', side: 'left',
    items: [
      { name: 'HTML', rank: 'S' },
      { name: 'CSS', rank: 'C' },
      { name: 'JavaScript', rank: 'S' },
      { name: 'React', rank: 'A' },
    ],
  },
  {
    group: 'Mobile', icon: 'phone', side: 'left',
    items: [{ name: 'Kotlin', rank: 'C' }],
  },
  {
    group: 'Tools', icon: 'branch', side: 'left',
    items: [{ name: 'Git', rank: 'A' }],
  },
  {
    group: 'Backend', icon: 'server', side: 'right',
    items: [
      { name: 'PHP', rank: 'S' },
      { name: 'Laravel', rank: 'S' },
    ],
  },
  {
    group: 'Database', icon: 'database', side: 'right',
    items: [{ name: 'MySQL', rank: 'A' }],
  },
  {
    group: 'Soft Skills', icon: 'chat', side: 'right',
    items: [
      { name: 'Social Skills', rank: 'S' },
      { name: 'Problem solving', rank: 'S' },
      { name: 'Communication', rank: 'S' },
    ],
  },
]

// "How I can help" tabs
export const helpTabs = [
  {
    id: 'tech',
    label: 'For tech teams',
    cards: [
      { title: 'Build features in React', text: 'Pick up a task, build the screen, and keep the code readable for the next person.' },
      { title: 'Turn client needs into specs', text: "I've worked with clients on my thesis, so I can help translate what users say into what the team builds." },
      { title: 'Learn fast, ask good questions', text: "I level up quickly and I'm happy to take feedback in code reviews." },
    ],
  },
  {
    id: 'business',
    label: 'For business owners',
    cards: [
      { title: 'I listen first', text: 'Tell me what slows your business down. I start from your problem, not from the technology.' },
      { title: 'Websites and simple systems', text: 'A site that shows what you offer, or a small tool that replaces paper and spreadsheets.' },
      { title: 'Plain-language updates', text: 'No jargon. You always know what is being built and why.' },
    ],
  },
]

export const education = [
  {
    school: 'National University',
    program: 'BS Information Technology, 3rd year',
    note: "Consistent Dean's Lister",
  },
]

export const certificates = [{ title: "Dean's List", detail: 'National University, consistent' }]
export const lockedCertificateSlots = ['Certificate slot unlocking soon', 'Achievement slot unlocking soon']

export const contact = {
  heading: "Let's build something",
  text: 'Have a project, a role, or a problem to solve? Send a message.',
  links: [
    { label: 'Email', value: 'zionandrewsiason3@gmail.com', href: 'mailto:zionandrewsiason3@gmail.com', icon: 'mail' },
    { label: 'GitHub', value: 'Zayunnn', href: 'https://github.com/Zayunnn', icon: 'github' },
    { label: 'LinkedIn', value: 'Zion Siason', href: 'https://www.linkedin.com/in/zion-siason-07b646391/', icon: 'linkedin' },
    { label: 'Instagram', value: '@d0kjaa', href: 'https://www.instagram.com/d0kjaa/', icon: 'instagram' },
    { label: 'Facebook', value: 'Zion Siason', href: 'https://www.facebook.com/yonza.02/', icon: 'facebook' },
  ],
  formNote: "This form is a preview and doesn't send messages yet. For now, please reach me by email.",
  // TODO (learn next): make the contact form really send messages.
  //  1. Controlled inputs: keep each field's value in useState
  //  2. Validation: required fields, a valid email format
  //  3. Sending: use a form service (e.g. Formspree); its ID goes in a .env file, not in code
  //  4. Feedback: show "sending…", "sent!" and "something went wrong" states
}
