# FAI Website — Task Tracker

---
Phase 6: RBAC & Data Integrity (Priority: High)
Task 6.1: Enforce Name Requirement (Database Constraint)

Instruction for AI: "Update the public.profiles table schema to ensure every user has a name. Add a NOT NULL constraint to the full_name column in Postgres. Update the Supabase auth trigger function so that if a user signs up without providing a name in their auth metadata, the database either rejects the registration or throws an explicit error, ensuring no blank names can ever exist in the system."

Task 6.2: Implement Role-Based Access

Instruction for AI: "Add a role column of type text to the public.profiles table. Set the default value for all new users to 'member'. Add a check constraint so the role can only be 'member', 'leader', or 'admin'.". Remove the feature for allowing every user to log their own PBs, only community leader can update a user's PB. We need to also have a UI for them. Admins can see everything. We will manually control it through supabase for now. 

Task 6.3: Secure the Leaderboard (RLS)

Instruction for AI: "Update the Row Level Security (RLS) policies on the public.community_records table. Keep the policy that allows all users to SELECT (read) the leaderboards. Create a strict new policy that restricts INSERT, UPDATE, and DELETE actions exclusively to users whose auth.uid() corresponds to a row in public.profiles where the role is specifically set to 'leader' or 'admin'."

Phase 7 - implement CMS for blog setup

PRD Section: Role-Based Access Control (RBAC) & Permissions
Objective: Implement a 3-tier authorization system (member, leader, admin) to protect community data and control content generation. Role assignment is handled manually via the Supabase backend; the application must enforce access based on the role column in the public.profiles table.

1. Role: Unauthenticated Visitor (Public)
The default state for anyone browsing the site without logging in.

Data Access (Read-Only): Can view the Home page, About, Team, AIDA National Records, and published Blog Posts (public.posts where is_published = true).

Tools: Can use stateless client-side tools like the Apnea Table Generator.

Restrictions: Cannot view user profiles, cannot access the Buddy Finder, cannot view the community leaderboard, and cannot access any /admin or /community routes.

2. Role: Member
The default authenticated role assigned automatically upon sign-up.

Profile Management (Read/Write): Can view and update their own row in public.profiles (e.g., updating certification_level, location, avatar_url, and toggling looking_for_buddy).

Community Access (Read): Can access the "Find a Buddy" portal to view other members who have opted in. Can view the public.community_records leaderboard.

Restrictions: Cannot insert or update community records. Cannot access the blog CMS. Cannot modify other users' profiles.

3. Role: Leader
Trusted community figures (instructors, judges, event organizers) responsible for verifying and updating local records.

Inheritance: Has all permissions of a Member.

Leaderboard Management (Write): Has INSERT, UPDATE, and DELETE privileges on the public.community_records table. This allows them to log verified Personal Bests (PBs) or workshop results for any user in the database.

Restrictions: Cannot access the blog CMS. Cannot change user roles.

4. Role: Admin
Core FAI team members responsible for public relations and site management.

Inheritance: Has all permissions of a Leader.

Content Management (Write): Has strict INSERT, UPDATE, and DELETE access to the public.posts table. Can access the protected /admin/write route to draft, edit, and publish blog posts to control the SEO narrative.

AI Implementation Directives for RLS:
Agent Note: When writing Supabase RLS policies for public.community_records, verify the user's role by joining or referencing the auth.uid() against the public.profiles table.

Agent Note: Ensure frontend protected routes check the user's role via the AuthContext before rendering restricted UI elements (e.g., hiding the "Submit Record" button from regular Members, hiding the "Write Post" button from Leaders).

PRD Section: FAI Content Management System (CMS)
Objective: Build a secure, distraction-free CMS within the Next.js application that allows users with the admin role to draft, edit, and publish SEO-optimized articles. The CMS must handle Markdown content and strictly manage SEO metadata.

1. Database Target & Schema
The CMS interfaces exclusively with the public.posts table in Supabase.

Schema Requirements:

id (uuid, primary key)

author_id (uuid, foreign key to public.profiles.id)

title (text)

slug (text, unique constraint)

content (text, stores Markdown string)

meta_description (text, max 160 characters for SEO)

is_published (boolean, defaults to false)

created_at (timestamp)

updated_at (timestamp)

2. Access Control & Routing
Protected Route: The CMS is located at app/admin/cms/page.tsx.

Middleware/Context Check: The page must verify via AuthContext and the public.profiles table that the active user's role is strictly admin.

Fallback: If a member or leader attempts to access this route, redirect them to the /dashboard or home page.

3. View 1: The CMS Dashboard (Post List)
Data Fetching: Query all posts from public.posts ordered by created_at descending.

UI Structure: A Tailwind-styled table displaying:

Post Title

Status Badge (Green for "Published", Gray for "Draft")

Date Created / Updated

Action Buttons: "Edit" and "Delete"

Top Action: A prominent "Create New Post" button that routes to the Editor view.

4. View 2: The Markdown Editor (Create/Edit)
Route: app/admin/cms/write/[id]/page.tsx (using 'new' for a blank draft).

Input Fields:

Title: Large header input.

Slug: Auto-generates a URL-friendly slug based on the Title (e.g., "Deep Dive Safety" becomes deep-dive-safety), but allows manual override. Warn if the slug is not unique.

Meta Description: Text area strictly for the SEO description. Include a live character counter (e.g., "120/160 characters") to ensure optimal Google snippet length.

Content Editor: A split-pane or tabbed Markdown editor. The left side accepts raw Markdown (with Tailwind typography styles applied), and the right side (or "Preview" tab) renders the Markdown into HTML exactly how it will appear on the live blog.

State Management: Include an "Autosave" feature or a clear indicator for unsaved changes.

Action Panel:

"Save as Draft" (Sets is_published to false).

"Publish" (Sets is_published to true).

"Delete" (Prompts for confirmation before dropping the row).

5. Image Handling Strategy (Optional but Recommended)
Instruction for AI: If the Markdown parser allows for images, set up a Supabase Storage bucket called post-images. Create an upload button in the editor that takes an image file, uploads it to the bucket, and automatically inserts the public markdown image link (![alt](url)) into the content text area.

6. Styling Guidelines
Use the existing dark/oceanic Tailwind theme.

The writing area should be distraction-free (hide the main site navigation bar when inside the editor if possible).

Ensure the rendered preview uses @tailwindcss/typography (prose prose-invert) to accurately reflect the spacing, headers, and list styles of the final blog post.