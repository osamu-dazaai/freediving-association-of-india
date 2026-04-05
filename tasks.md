Phase 1: Next.js & Tailwind Initialization
Setting up the React environment and configuring the styling framework.

Task 1.1: Project Initialization

Instruction for AI: "Initialize a new Next.js project using the App Router (npx create-next-app@latest). Ensure Tailwind CSS is selected during the setup. Clean up the default boilerplate from app/page.tsx and app/globals.css."

Task 1.2: Tailwind Configuration & Theme Design

Instruction for AI: "Configure the tailwind.config.ts file to extend the theme with the FAI color palette (e.g., dark oceanic blues, pure black backgrounds, and contrasting white/gray text). Extract the specific sans-serif font family from the original prototype and add it to the Tailwind theme."

Task 1.3: Layout & Navigation Component

Instruction for AI: "Create a global Layout.tsx wrapper. Build a responsive, sticky Navbar component using Tailwind flexbox and backdrop-blur utilities. Include links for 'FAI', 'About', 'Team', 'Records', 'Events', and 'Join'. Ensure anchor links map to page sections correctly."

Phase 2: Component Breakdown (HTML to React + Tailwind)
Translating static HTML into modular React components styled with Tailwind utility classes.

Task 2.1: The Hero Component

Instruction for AI: "Create a Hero.tsx component. Replicate the top section with the '0m' depth tracker, the main title 'Freediving Association of India', and the 'Dive In' call to action using Tailwind for typography and spacing. Implement a React scroll listener to update the depth counter dynamically as the user scrolls."

Task 2.2: Mission & Vision Components

Instruction for AI: "Create MissionStats.tsx and TeamGrid.tsx. Build a responsive grid for the team section using Tailwind's grid-cols-1 md:grid-cols-2 lg:grid-cols-3 utilities. Store team member data in a separate array and map over it to render individual cards."

Task 2.3: Dynamic Records Table

Instruction for AI: "Create a RecordsTable.tsx component. Convert the AIDA National Records into a React component. Use Tailwind to style the table with alternating row colors and clear borders. Store the records in a JSON structure to map over the rows dynamically."

Phase 3: Supabase Authentication Integration
Wiring up the backend logic and securing user sessions.

Task 3.1: Supabase Client & Auth Context

Instruction for AI: "Install the @supabase/supabase-js library. Create a centralized lib/supabaseClient.ts to initialize the connection using environment variables. Implement an AuthContext.tsx provider to manage and broadcast the active user session globally."

Task 3.2: Login & Signup Forms (Tailwind UI)

Instruction for AI: "Build Login.tsx and SignUp.tsx components. Style the forms strictly with Tailwind, ensuring they match the dark theme with properly focused ring states on inputs. Connect the form submissions to Supabase's email/password authentication functions."

Task 3.3: Conditional Navigation

Instruction for AI: "Update the Navbar component to consume AuthContext. If a valid user session exists, dynamically replace the 'Join' button with a 'Dashboard' or 'Profile' link and a 'Logout' toggle."

Phase 4: SEO-Optimized Blog (CMS) Architecture
Building the server-rendered, Google-friendly blog system.

Task 4.1: The Blog Index Page

Instruction for AI: "Create a server component at app/blog/page.tsx. Write a Supabase query to fetch all posts from the public.posts table where is_published is true. Map the results into a Tailwind-styled grid of article cards showing the title, date, and a brief snippet."

Task 4.2: Dynamic Post Routing & Meta Tags

Instruction for AI: "Create a dynamic route at app/blog/[slug]/page.tsx. Run a server-side fetch to Supabase using the URL parameter. Use the Next.js generateMetadata API to dynamically inject the <title> and Open Graph description tags based on the database response for superior SEO."

Task 4.3: Secure CMS Form

Instruction for AI: "Create a protected client component at app/admin/write/page.tsx. Build a Tailwind-styled form with fields for Title, Slug, Meta Description, and a textarea for Markdown Content. Connect this to an insert function targeting the public.posts table, restricted by RLS to authorized users only."

Phase 5 - 

Task 5.3: Instructor & School Directory

Instruction for AI: "Create a new database table in Supabase called public.instructors with fields for name, agency (AIDA, Molchanovs, etc.), location, and contact info. Create a page at app/directory/page.tsx that fetches this data and renders it using a Tailwind grid. Add a simple client-side search bar or dropdown filter so users can filter instructors by location or agency."

Task 5.4: "Find a Buddy" Portal (Protected Route)

Instruction for AI: "Update the public.profiles table to include location and looking_for_buddy (boolean) fields. Create a protected route at app/community/buddies/page.tsx that only authenticated users can access. Fetch and display a list of other users who have looking_for_buddy set to true, masking exact contact details but allowing a 'connect' request feature."

Task 5.5: Recreational Leaderboard (Gamification)

Instruction for AI: "Create a public.community_records table with fields for user ID, discipline (STA, DYN, DNF), and depth/time. Build a CommunityLeaderboard.tsx component that fetches the top 10 results for each discipline and displays them in a Tailwind-styled table. Allow authenticated users to submit a new personal best via a form, which updates the database.