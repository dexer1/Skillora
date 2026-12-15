import type { Course, Instructor, Lesson, Section } from "../course.ts";

function creator(id: number, name: string, specialty: string): Instructor {
  return { name, specialty, avatar: `/demo/avatar-${id}.webp` };
}

const alex = creator(1, "Alex Morgan", "Travel photography");
const nina = creator(2, "Nina Chen", "Product design");
const dev = creator(3, "Rohan Patel", "Software development");
const marco = creator(4, "Marco Rossi", "Italian cuisine");
const claire = creator(5, "Claire Davis", "Interior design");
const jordan = creator(6, "Jordan Ellis", "Music production");
const anna = creator(7, "Anna Wilson", "AI & business");
const daniel = creator(8, "Daniel Cruz", "Personal finance");
const isla = creator(9, "Isla Bennett", "Painting");

type Outline = [string, ...string[]][];
type Sample = Omit<Course, "image" | "sections" | "durationSeconds" | "lessonCount" | "language"> & {
  cover: string; outline: Outline; samples?: Lesson[]; language?: string;
};

function course({ cover, outline, samples, ...data }: Sample): Course {
  const sections: Section[] = outline.map(([title, ...titles], index) => ({
    title,
    lessons: titles.map((name, i) => ({
      title: name, seconds: (data.level === "Beginner" ? 410 : 680) + (name.length * 43 + index * 27 + i * 51) % 585,
    })),
  }));
  if (samples) sections[0].lessons.unshift(...samples);
  if (cover === "travel") {
    sections.forEach(({ lessons }, index) => lessons.forEach((lesson, i) => {
      if (index || i) lesson.thumbnail = `/demo/mountain-${(index + i - 1) % 4 + 1}.webp`;
    }));
  }
  const lessons = sections.flatMap(section => section.lessons);
  return {
    language: "English", ...data, image: `/demo/${cover}.webp`, sections,
    lessonCount: lessons.length, durationSeconds: lessons.reduce((sum, item) => sum + item.seconds, 0),
  };
}

// Fictional catalog for the explicitly labeled preview. No enrollments or entitlements.
export const demoCourses: Course[] = [
  course({
    slug: "cinematic-travel-photography", cover: "travel", featured: 1,
    title: "Cinematic Travel Photography", instructor: alex,
    category: "Photography", subcategory: "Travel", level: "Intermediate",
    priceCents: 5900, rating: 4.9, ratingCount: 2148, published: "2026-07-17", popularity: 99, trending: 70,
    subtitle: "Use natural light, scale and color to tell a story on your next trip.",
    description: "Follow a mountain shoot from the first scouting walk to the final color grade. See how small changes in camera position draw the eye, then build a sequence of wide views, portraits and quiet details that feel like one story.",
    objectives: ["Frame a subject against a busy landscape", "Recognize soft and directional light", "Plan a shot list for a day on location", "Color grade a cohesive photo series"],
    audience: "Photographers comfortable with basic camera controls who want to shoot on location.",
    requirement: "A camera or phone with exposure control and a photo editor.",
    samples: [
      { title: "Framing the mountains", seconds: 20, preview: { video: "/demo/framing.mp4", summary: "Turn on your camera’s 3 × 3 grid. Place the photographer’s head near the upper-right intersection and let the open ridgeline on the left balance the figure." } },
      { title: "Reading golden light", seconds: 20, preview: { video: "/demo/light.mp4", summary: "Look for warm light along the photographer’s hair and contrast in the shaded backpack. Lower the exposure if needed to preserve detail in the brightest clouds." } },
    ],
    outline: [
      ["The cinematic frame", "Building depth with foregrounds", "Finding a sense of scale"],
      ["Planning your shoot", "Scouting a location", "Packing a compact kit", "Designing a shot list", "Weather and timing"],
      ["On location", "Wide establishing shots", "A portrait in the landscape", "Motion and shutter speed", "Blue hour exposures"],
      ["Editing and color", "Making the first selection", "Balancing tones", "Creating a signature grade", "Sequencing a photo story"],
    ],
  }),
  course({
    slug: "ui-ux-design-in-figma", cover: "figma", title: "UI/UX Design in Figma", instructor: nina,
    category: "Design", subcategory: "Product design", level: "Beginner",
    priceCents: 4900, rating: 4.9, ratingCount: 1284, published: "2026-05-11", popularity: 85, trending: 100,
    subtitle: "Design and prototype a mobile app, from a paper sketch to a working flow.",
    description: "Build a simple booking experience in Figma. Start by mapping the steps a customer takes, turn sketches into responsive screens, and put your prototype in front of a tester.",
    objectives: ["Map a booking flow", "Build responsive layouts", "Create reusable components", "Test an interactive prototype"],
    audience: "New designers and makers building their first product.", requirement: "A free Figma account and a computer.",
    outline: [
      ["Start with the user", "The design brief", "Defining a task", "Mapping the journey", "Wireframing a flow"],
      ["Visual systems", "Frames and grids", "Type and color", "Auto layout", "Component variants"],
      ["Make it interactive", "Linking screens", "Interactive controls", "Testing with a partner", "Sharing the prototype"],
    ],
  }),
  course({
    slug: "python-from-zero-to-developer", cover: "python", title: "Python: From Zero to Developer", instructor: dev,
    category: "Development", subcategory: "Programming", level: "Beginner",
    priceCents: 6900, rating: 4.8, ratingCount: 2367, published: "2026-09-22", popularity: 80, trending: 99,
    subtitle: "Learn Python by building small tools that solve everyday problems.",
    description: "Write your first script, work with files and debug common mistakes. Put it all together in a command-line organizer that sorts a messy folder by file type.",
    objectives: ["Run a Python script", "Model data with lists and dictionaries", "Break a task into functions", "Test a file organizer"],
    audience: "Anyone taking their first steps in coding.", requirement: "A computer with permission to install Python.",
    outline: [
      ["First steps", "Setting up Python", "Running a script", "Variables and types", "Strings and input", "Reading errors"],
      ["Control flow", "Conditions", "Loops", "Lists and sets", "Dictionaries", "Writing functions"],
      ["Working with files", "Paths", "Reading a file", "CSV data", "Handling exceptions", "Using modules"],
      ["Your own tool", "Plan the organizer", "Group files", "Test a dry run", "Command-line arguments", "Polish your script"],
    ],
  }),
  course({
    slug: "italian-cooking-essentials", cover: "pasta", featured: 2, title: "Italian Cooking Essentials", instructor: marco,
    category: "Cooking", subcategory: "Italian cuisine", level: "Beginner",
    priceCents: 3900, rating: 4.9, ratingCount: 864, published: "2026-06-03", popularity: 77, trending: 98,
    subtitle: "Master fresh pasta and the sauces that bring it to life.",
    description: "Cook along with Marco as he makes two styles of dough, shapes pasta by hand and builds three sauces from pantry staples. Finish with a plan for serving everything hot.",
    objectives: ["Knead and rest fresh dough", "Shape pasta without a machine", "Balance a tomato sauce", "Emulsify sauce with pasta water"],
    audience: "Home cooks looking to expand their weeknight repertoire.", requirement: "A stovetop, rolling pin and basic pantry ingredients.",
    outline: [
      ["The Italian pantry", "Choosing flour", "Good olive oil", "Tomatoes in season"],
      ["Pasta by hand", "Egg dough", "Semolina dough", "Rolling sheets", "Making ribbons", "Shaping orecchiette"],
      ["From pan to plate", "Pomodoro", "Basil pesto", "Garlic and oil", "Finishing the dish"],
    ],
  }),
  course({
    slug: "interior-design-fundamentals", cover: "interior", featured: 3, title: "Interior Design Fundamentals", instructor: claire,
    category: "Design", subcategory: "Interiors", level: "Intermediate",
    priceCents: 5500, rating: 4.8, ratingCount: 946, published: "2026-04-18", popularity: 69, trending: 97,
    subtitle: "Turn a room you already have into a space that fits your daily routine.",
    description: "Redesign a living room with a measured plan, a material palette and layered lighting. Compare layouts and build a practical shopping list around the pieces you want to keep.",
    objectives: ["Draw a plan to scale", "Arrange furniture around daily use", "Combine finishes", "Build a lighting plan"],
    audience: "Designers and renovators planning a room.", requirement: "A tape measure and access to a room you can sketch.",
    outline: [
      ["Understand the space", "A day in the room", "Measuring accurately", "Drawing to scale", "Finding the focal point"],
      ["Shape the layout", "Circulation", "Seating groups", "Balancing scale", "Comparing plans"],
      ["Bring it together", "Material palettes", "Color and texture", "Layering light", "The final styling pass"],
    ],
  }),
  course({
    slug: "electronic-music-production", cover: "music", featured: 4, title: "Electronic Music Production", instructor: jordan,
    category: "Music", subcategory: "Production", level: "Advanced",
    priceCents: 7900, rating: 4.9, ratingCount: 1873, published: "2026-08-16", popularity: 98, trending: 86,
    subtitle: "Turn an eight-bar loop into a finished electronic track.",
    description: "Build a groove from original samples. Hear how changes in bass, space and drum placement shape the energy of each section, then check the mix on different speakers.",
    objectives: ["Build a drum rack", "Layer bass and percussion", "Arrange a breakdown", "Check a stereo mix"],
    audience: "Producers who already record and edit MIDI.", requirement: "A digital audio workstation and headphones.",
    outline: [
      ["Find the groove", "Sampling everyday sounds", "Building a drum rack", "Syncopation and swing", "Layering bass"],
      ["Beyond the loop", "Mapping the arrangement", "Writing a breakdown", "Automating the build"],
      ["Final mix", "Making space for the kick", "Checking stereo width", "Reference tracks", "Exporting the master"],
    ],
  }),
  course({
    slug: "ai-for-everyday-work", cover: "ai", title: "AI for Everyday Work", instructor: anna,
    category: "Artificial Intelligence", subcategory: "Productivity", level: "Beginner",
    priceCents: 0, rating: 4.7, ratingCount: 1532, published: "2026-09-09", popularity: 96, trending: 82,
    subtitle: "Turn messy meeting notes into a clear action plan with an AI assistant.",
    description: "Use a fictional project brief to practice giving context, requesting a useful format and checking a summary against the original notes.",
    objectives: ["Write a focused prompt", "Extract action items", "Spot unsupported claims"],
    audience: "Anyone new to generative AI at work.", requirement: "Access to a text-based AI assistant.",
    outline: [
      ["Brief the assistant", "Choosing what to share", "Setting the task"],
      ["Review the draft", "Checking the facts", "Formatting the handoff"],
    ],
  }),
  course({
    slug: "landscapes-in-gouache", cover: "painting", title: "Landscapes in Gouache", instructor: isla,
    category: "Design", subcategory: "Art", level: "Intermediate",
    priceCents: 3500, rating: 4.9, ratingCount: 698, published: "2026-02-24", popularity: 93, trending: 74,
    subtitle: "Paint a coastal scene with a limited palette and confident brushwork.",
    description: "Simplify a reference photo into broad shapes. Mix a family of greens, layer opaque highlights and use the direction of each stroke to suggest wind along the coast.",
    objectives: ["Sketch three values", "Mix coastal colors", "Layer opaque highlights"],
    audience: "Painters ready to try a looser landscape style.", requirement: "Gouache, watercolor paper and two flat brushes.",
    outline: [
      ["The color study", "Simplifying the view", "Three-value sketch", "Mixing greens"],
      ["Paint the coast", "Sky and horizon", "Blocking in the cliffs", "Breaking waves", "Wildflowers in the foreground"],
    ],
  }),
  course({
    slug: "personal-budgeting-basics", cover: "finance", title: "Personal Budgeting Basics", instructor: daniel,
    category: "Finance", subcategory: "Personal finance", level: "Beginner", language: "Spanish",
    priceCents: 0, rating: 4.8, ratingCount: 971, published: "2026-05-30", popularity: 89, trending: 56,
    subtitle: "Build a monthly budget that accounts for irregular expenses.",
    description: "Follow a sample household through a month of bills and everyday spending. Use a spreadsheet to compare planned costs with actual expenses.",
    objectives: ["Group recurring expenses", "Plan for annual bills", "Review a monthly balance"],
    audience: "First-time budgeters.", requirement: "A spreadsheet app or a notebook.",
    outline: [
      ["Map a month", "Income and fixed costs", "Variable expenses"],
      ["Make adjustments", "Annual bills", "Month-end review"],
    ],
  }),
  course({
    slug: "javascript-fundamentals", cover: "web", title: "JavaScript Fundamentals", instructor: dev,
    category: "Development", subcategory: "Web development", level: "Beginner",
    priceCents: 0, rating: 4.8, ratingCount: 114, published: "2026-11-27", popularity: 63, trending: 87,
    subtitle: "Build an interactive recipe finder in your browser.",
    description: "Start with a static page and add a search box, ingredient filters and a helpful empty state using plain JavaScript.",
    objectives: ["Write functions", "Filter an array", "Respond to keyboard input", "Render search results"],
    audience: "New web developers familiar with HTML.", requirement: "A code editor and a browser.",
    outline: [
      ["Language basics", "The console", "Variables and values", "Functions"],
      ["Recipe data", "Working with objects", "Arrays and loops", "Filtering by ingredient"],
      ["In the browser", "Selecting elements", "Handling input", "Updating the results", "Testing empty searches"],
    ],
  }),
  course({
    slug: "brand-identity-for-products", cover: "brand", title: "Brand Identity for Products", instructor: nina,
    category: "Marketing", subcategory: "Branding", level: "Intermediate",
    priceCents: 4500, rating: 4.7, ratingCount: 82, published: "2026-11-18", popularity: 54, trending: 68,
    subtitle: "Translate a brand promise into a distinctive line of packaging.",
    description: "Develop a visual identity for a fictional skincare range. Test colors, type and shapes across three package sizes, then present the collection as a family.",
    objectives: ["Define a target buyer", "Build a color system", "Present a product range"],
    audience: "Marketers and designers working with physical products.", requirement: "A design tool that supports layers.",
    outline: [
      ["Positioning", "The customer brief", "Researching the shelf", "Choosing a visual direction"],
      ["Packaging", "Type hierarchy", "Color across variants", "Adapting to different sizes", "The product lineup", "Pitching the concept"],
    ],
  }),
  course({
    slug: "creative-team-workshops", cover: "business", title: "Leading Creative Workshops", instructor: anna,
    category: "Business", subcategory: "Leadership", level: "Beginner",
    priceCents: 0, rating: 4.6, ratingCount: 137, published: "2026-11-05", popularity: 52, trending: 65,
    subtitle: "Guide a small team from an open question to one shared decision.",
    description: "Plan and facilitate a short workshop. Practice gathering independent ideas, grouping themes and agreeing on who will take the next step.",
    objectives: ["Plan an agenda", "Invite quieter voices", "Document a decision"],
    audience: "First-time facilitators and team leads.", requirement: "Paper and sticky notes or a shared digital board.",
    outline: [
      ["Before the session", "Choosing one question", "Planning the agenda"],
      ["In the room", "Silent brainstorming", "Grouping ideas", "Recording decisions"],
    ],
  }),
  course({
    slug: "creative-portrait-lighting", cover: "portrait", title: "Creative Portrait Lighting", instructor: alex,
    category: "Photography", subcategory: "Portraits", level: "Advanced", language: "French",
    priceCents: 5900, rating: 4.9, ratingCount: 253, published: "2026-10-28", popularity: 72, trending: 77,
    subtitle: "Shape a studio portrait with two lights and a pair of color gels.",
    description: "Follow a portrait session from the first test frame to the final edit. Control spill and contrast while preserving natural skin texture under saturated light.",
    objectives: ["Balance two light sources", "Control color spill", "Retouch a split-lit portrait"],
    audience: "Portrait photographers experienced with manual flash.", requirement: "A camera, two lights and colored gels.",
    outline: [
      ["Studio setup", "Reading the key light", "Placing a rim light", "Matching exposure"],
      ["Color and pose", "Choosing a gel pair", "Flagging spill", "Directing a profile"],
      ["Finishing touches", "Selecting a frame", "Skin tones under color", "Exporting for print"],
    ],
  }),
];
